from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from models.simulator import run_sir, run_seir

app = FastAPI(title="Disease Spread Simulator API")

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SIRParams(BaseModel):
    N: int = 1000
    I0: int = 1
    R0: int = 0
    beta: float = 0.3
    gamma: float = 0.1
    days: int = 160
    vaccination_rate: float = 0.0
    lockdown_effect: float = 0.0 # 0.0 means no lockdown, 0.5 means 50% reduction in beta
    is_reactive: bool = False
    reactive_k: float = 0.0 # Reactivity parameter

class SEIRParams(BaseModel):
    N: int = 1000
    E0: int = 1
    I0: int = 0
    R0: int = 0
    beta: float = 0.3
    gamma: float = 0.1
    sigma: float = 0.1 # Incubation rate
    days: int = 160
    vaccination_rate: float = 0.0
    lockdown_effect: float = 0.0
    is_reactive: bool = False
    reactive_k: float = 0.0

@app.post("/api/simulate/sir")
def simulate_sir(params: SIRParams):
    effective_beta = params.beta * (1.0 - params.lockdown_effect)
    result = run_sir(
        N=params.N,
        I0=params.I0,
        R0=params.R0,
        beta=effective_beta,
        gamma=params.gamma,
        days=params.days,
        vaccination_rate=params.vaccination_rate,
        is_reactive=params.is_reactive,
        reactive_k=params.reactive_k
    )
    return result

@app.post("/api/simulate/seir")
def simulate_seir(params: SEIRParams):
    effective_beta = params.beta * (1.0 - params.lockdown_effect)
    result = run_seir(
        N=params.N,
        E0=params.E0,
        I0=params.I0,
        R0=params.R0,
        beta=effective_beta,
        gamma=params.gamma,
        sigma=params.sigma,
        days=params.days,
        vaccination_rate=params.vaccination_rate,
        is_reactive=params.is_reactive,
        reactive_k=params.reactive_k
    )
    return result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
