import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import ControlPanel from './components/ControlPanel';
import SimulationChart from './components/SimulationChart';
import ParticleVisualizer from './components/ParticleVisualizer';

function App() {
  const [modelType, setModelType] = useState('SIR');
  const [isLockdown, setIsLockdown] = useState(false);
  const [params, setParams] = useState({
    N: 10000,
    I0: 10,
    E0: 0,
    R0: 0,
    beta: 0.4,
    gamma: 0.1,
    sigma: 0.2,
    days: 160,
    vaccination_rate: 0.0,
    is_reactive: false,
    reactive_k: 0.02
  });

  const [simData, setSimData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSimulation = async () => {
      setLoading(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        const endpoint = modelType === 'SIR' ? `${API_BASE_URL}/api/simulate/sir` : `${API_BASE_URL}/api/simulate/seir`;
        
        const payload = {
          ...params,
          lockdown_effect: isLockdown ? 0.5 : 0.0
        };

        const response = await axios.post(endpoint, payload);
        setSimData(response.data);
      } catch (error) {
        console.error("Failed to fetch simulation", error);
      } finally {
        setLoading(false);
      }
    };

    // Use a small debounce to prevent spamming backend on slider move
    const timeoutId = setTimeout(() => {
      fetchSimulation();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [params, modelType, isLockdown]);

  const getCurrentStats = () => {
    if (!simData || !simData.time) return { peakI: 0, finalR: 0, initialS: 0, peakE: 0 };
    
    // We want to show the peak or final stats, but maybe the peak infection is more interesting?
    // Let's just show the final day for now, or peak infections.
    const peakI = Math.max(...simData.I);
    const finalR = simData.R[simData.R.length - 1];
    const initialS = simData.S[0];
    const peakE = simData.E ? Math.max(...simData.E) : 0;
    
    return {
      peakI: Math.round(peakI),
      finalR: Math.round(finalR),
      initialS: Math.round(initialS),
      peakE: Math.round(peakE)
    };
  };

  const stats = getCurrentStats();

  return (
    <div className="dashboard">
      <motion.div 
        className="glass-panel"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <ControlPanel 
          params={params} 
          setParams={setParams} 
          isLockdown={isLockdown}
          setIsLockdown={setIsLockdown}
          modelType={modelType}
          setModelType={setModelType}
        />
      </motion.div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <motion.div 
          className="glass-panel chart-container"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          style={{ flex: 1 }}
        >
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Initial Susceptible</span>
              <span className="stat-value susceptible">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={stats.initialS}>
                  {stats.initialS.toLocaleString()}
                </motion.span>
              </span>
            </div>
            {modelType === 'SEIR' && (
              <div className="stat-card">
                <span className="stat-label">Peak Exposed</span>
                <span className="stat-value exposed">
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={stats.peakE}>
                    {stats.peakE.toLocaleString()}
                  </motion.span>
                </span>
              </div>
            )}
            <div className="stat-card" style={modelType === 'SIR' ? {gridColumn: 'span 2'} : {}}>
              <span className="stat-label">Peak Infections</span>
              <span className="stat-value infectious">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={stats.peakI}>
                  {stats.peakI.toLocaleString()}
                </motion.span>
              </span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Total Recovered</span>
              <span className="stat-value recovered">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={stats.finalR}>
                  {stats.finalR.toLocaleString()}
                </motion.span>
              </span>
            </div>
          </div>
          <div className="chart-wrapper">
            <SimulationChart data={simData} modelType={modelType} />
          </div>
        </motion.div>
        
        <motion.div 
          className="glass-panel"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
          style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <h3 style={{ margin: 0, color: 'var(--accent-blue)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🔬 Research Context: Reactive Quarantine Strategies</span>
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
            This simulator implements advanced mathematical epidemiology models to visualize how infectious diseases spread through a population over time. It allows for testing different public health scenarios using differential equations.
          </p>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
            Unlike standard SIR/SEIR models with static intervention parameters, enabling <strong>Reactive Quarantine</strong> models contact tracing and lockdowns as state-dependent parameters. The effective transmission rate dynamically decreases as infections rise, reflecting real-world public health responses.
          </p>
        </motion.div>

        <motion.div 
          className="glass-panel"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5, ease: "easeOut" }}
          style={{ height: '300px', padding: '16px' }}
        >
          <ParticleVisualizer params={params} isLockdown={isLockdown || params.is_reactive} modelType={modelType} />
        </motion.div>
      </div>
    </div>
  );
}


export default App;
