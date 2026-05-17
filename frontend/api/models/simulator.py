import numpy as np
from scipy.integrate import odeint

def sir_model(y, t, N, beta, gamma, is_reactive=False, reactive_k=0.0):
    S, I, R = y
    
    current_beta = beta
    if is_reactive:
        # Dynamic transmission rate mimicking reactive contact tracing & lockdown
        current_beta = beta / (1.0 + reactive_k * I)
        
    dSdt = -current_beta * S * I / N
    dIdt = current_beta * S * I / N - gamma * I
    dRdt = gamma * I
    return dSdt, dIdt, dRdt

def seir_model(y, t, N, beta, gamma, sigma, is_reactive=False, reactive_k=0.0):
    S, E, I, R = y
    
    current_beta = beta
    if is_reactive:
        current_beta = beta / (1.0 + reactive_k * I)
        
    dSdt = -current_beta * S * I / N
    dEdt = current_beta * S * I / N - sigma * E
    dIdt = sigma * E - gamma * I
    dRdt = gamma * I
    return dSdt, dEdt, dIdt, dRdt

def run_sir(N, I0, R0, beta, gamma, days, vaccination_rate=0.0, is_reactive=False, reactive_k=0.0):
    t = np.linspace(0, days, days)
    S0 = N - I0 - R0
    # Apply initial vaccination (moves S to R)
    vaccinated = S0 * vaccination_rate
    S0 -= vaccinated
    R0 += vaccinated
    
    y0 = S0, I0, R0
    ret = odeint(sir_model, y0, t, args=(N, beta, gamma, is_reactive, reactive_k))
    S, I, R = ret.T
    return {
        "time": t.tolist(),
        "S": S.tolist(),
        "I": I.tolist(),
        "R": R.tolist()
    }

def run_seir(N, E0, I0, R0, beta, gamma, sigma, days, vaccination_rate=0.0, is_reactive=False, reactive_k=0.0):
    t = np.linspace(0, days, days)
    S0 = N - E0 - I0 - R0
    # Apply initial vaccination (moves S to R)
    vaccinated = S0 * vaccination_rate
    S0 -= vaccinated
    R0 += vaccinated

    y0 = S0, E0, I0, R0
    ret = odeint(seir_model, y0, t, args=(N, beta, gamma, sigma, is_reactive, reactive_k))
    S, E, I, R = ret.T
    return {
        "time": t.tolist(),
        "S": S.tolist(),
        "E": E.tolist(),
        "I": I.tolist(),
        "R": R.tolist()
    }
