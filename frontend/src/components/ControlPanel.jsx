import React from 'react';
import { Shield, ShieldAlert, Activity, UserPlus, Timer, Lock } from 'lucide-react';

export default function ControlPanel({ params, setParams, isLockdown, setIsLockdown, modelType, setModelType }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : parseFloat(value)
    }));
  };

  const toggleLockdown = () => {
    setIsLockdown(!isLockdown);
  };

  return (
    <div className="controls">
      <h2 className="title">Epidemic Simulator</h2>
      
      <div className="control-group">
        <label>Model Type</label>
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${modelType === 'SIR' ? 'active' : ''}`}
            onClick={() => setModelType('SIR')}
          >
            SIR
          </button>
          <button 
            className={`toggle-btn ${modelType === 'SEIR' ? 'active' : ''}`}
            onClick={() => setModelType('SEIR')}
          >
            SEIR
          </button>
        </div>
      </div>

      <div className="control-group" style={{marginTop: '16px'}}>
        <label>
          <span><Activity size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>Transmission Rate (β)</span>
          <span>{params.beta.toFixed(2)}</span>
        </label>
        <div className="slider-container">
          <input 
            type="range" 
            name="beta" 
            min="0.1" 
            max="1.5" 
            step="0.05" 
            value={params.beta} 
            onChange={handleChange} 
          />
        </div>
      </div>

      <div className="control-group">
        <label>
          <span><Shield size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>Recovery Rate (γ)</span>
          <span>{params.gamma.toFixed(2)}</span>
        </label>
        <div className="slider-container">
          <input 
            type="range" 
            name="gamma" 
            min="0.01" 
            max="0.5" 
            step="0.01" 
            value={params.gamma} 
            onChange={handleChange} 
          />
        </div>
      </div>

      {modelType === 'SEIR' && (
        <div className="control-group">
          <label>
            <span><Timer size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>Incubation Rate (σ)</span>
            <span>{params.sigma.toFixed(2)}</span>
          </label>
          <div className="slider-container">
            <input 
              type="range" 
              name="sigma" 
              min="0.05" 
              max="1.0" 
              step="0.05" 
              value={params.sigma} 
              onChange={handleChange} 
            />
          </div>
        </div>
      )}

      <div className="control-group" style={{marginTop: '16px'}}>
        <label>
          <span><ShieldAlert size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>Vaccination Rate</span>
          <span>{(params.vaccination_rate * 100).toFixed(0)}%</span>
        </label>
        <div className="slider-container">
          <input 
            type="range" 
            name="vaccination_rate" 
            min="0" 
            max="0.9" 
            step="0.05" 
            value={params.vaccination_rate} 
            onChange={handleChange} 
          />
        </div>
      </div>

      <div className="control-group" style={{marginTop: '16px'}}>
        <label>
          <span><UserPlus size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>Initial Infected</span>
          <span>{params.I0}</span>
        </label>
        <div className="slider-container">
          <input 
            type="range" 
            name="I0" 
            min="1" 
            max="100" 
            step="1" 
            value={params.I0} 
            onChange={handleChange} 
          />
        </div>
      </div>

      <div className="control-group" style={{marginTop: '24px', padding: '16px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.3)'}}>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
          <span style={{ color: 'var(--accent-blue)', fontWeight: '600' }}>
            <Activity size={16} style={{display:'inline', verticalAlign:'text-bottom', marginRight:'6px'}}/>
            Reactive Quarantine
          </span>
          <div className={`switch ${params.is_reactive ? 'active' : ''}`}>
            <input 
              type="checkbox" 
              name="is_reactive" 
              checked={params.is_reactive} 
              onChange={handleChange} 
              style={{opacity: 0, position: 'absolute', cursor: 'pointer', width: '100%', height: '100%'}}
            />
            <div className="switch-knob"></div>
          </div>
        </label>
        
        {params.is_reactive && (
          <div style={{marginTop: '12px'}}>
            <label style={{fontSize: '12px'}}>
              <span>Reactivity (Contact Tracing / Lockdown Intensity)</span>
              <span>{params.reactive_k.toFixed(3)}</span>
            </label>
            <div className="slider-container" style={{marginTop: '4px'}}>
              <input 
                type="range" 
                name="reactive_k" 
                min="0.001" 
                max="0.1" 
                step="0.001" 
                value={params.reactive_k} 
                onChange={handleChange} 
                style={{accentColor: 'var(--accent-blue)'}}
              />
            </div>
            <div style={{fontSize: '10px', color: 'var(--text-secondary)', marginTop: '8px'}}>
              Dynamically reduces β as infections rise: <br/> β_eff = β / (1 + k × I)
            </div>
          </div>
        )}
      </div>

      <div style={{marginTop: '16px'}}>
        <button 
          className={`button ${isLockdown ? 'active' : ''}`} 
          style={{width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'}}
          onClick={toggleLockdown}
          disabled={params.is_reactive}
          title={params.is_reactive ? "Static lockdown disabled when Reactive Quarantine is active" : ""}
        >
          <Lock size={18} />
          {isLockdown ? 'Static Lockdown Active' : 'Initiate Static Lockdown'}
        </button>
      </div>
      
      <div style={{marginTop: 'auto', fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center'}}>
        Adjust sliders to simulate disease spread over {params.days} days.
      </div>
    </div>
  );
}
