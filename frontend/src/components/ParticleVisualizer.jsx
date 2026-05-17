import React, { useEffect, useRef } from 'react';

// S = 0, E = 1, I = 2, R = 3
const COLORS = {
  0: '#3b82f6', // Susceptible - Blue
  1: '#f59e0b', // Exposed - Yellow
  2: '#ef4444', // Infectious - Red
  3: '#10b981'  // Recovered - Green
};

export default function ParticleVisualizer({ params, isLockdown, modelType }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Set canvas size
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const numParticles = 250; // Visual count, not actual math N
    const particleRadius = 4;
    let particles = [];

    // Initialize particles
    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.width,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        state: 0, // 0: S, 1: E, 2: I, 3: R
        timer: 0
      });
    }

    // Infect a few initially
    for (let i = 0; i < Math.max(1, Math.floor(numParticles * 0.05)); i++) {
      particles[i].state = 2; // I
    }

    // Vaccinate some initially
    const toVaccinate = Math.floor(numParticles * params.vaccination_rate);
    for(let i=0; i<toVaccinate; i++) {
        if(particles[particles.length - 1 - i].state === 0) {
            particles[particles.length - 1 - i].state = 3; // Vaccinated -> R
        }
    }

    const render = () => {
      // Clear canvas with trail effect
      ctx.fillStyle = 'rgba(11, 15, 25, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const speedMult = isLockdown ? 0.2 : 1.0;
      
      // Effective rates for visual simulation
      // We scale them down so it looks good at 60fps
      const transmitProb = params.beta * (isLockdown ? 0.5 : 1.0) * 0.05; 
      const recoveryProb = params.gamma * 0.01;
      const incubationProb = (params.sigma || 0.1) * 0.02;

      // Update positions
      particles.forEach(p => {
        p.x += p.vx * speedMult;
        p.y += p.vy * speedMult;

        // Bounce off walls
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        // Keep in bounds
        p.x = Math.max(0, Math.min(canvas.width, p.x));
        p.y = Math.max(0, Math.min(canvas.height, p.y));

        // State transitions
        if (p.state === 1 && modelType === 'SEIR') { // Exposed to Infectious
          if (Math.random() < incubationProb) {
            p.state = 2;
          }
        } else if (p.state === 2) { // Infectious to Recovered
          if (Math.random() < recoveryProb) {
            p.state = 3;
          }
        }
      });

      // Spatial partitioning for collisions (O(n^2) is fine for 200 particles)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distSq = dx*dx + dy*dy;
          const minDist = particleRadius * 2 + 2;

          if (distSq < minDist*minDist) {
            // Simple bounce
            const angle = Math.atan2(dy, dx);
            const targetX = p1.x + Math.cos(angle) * minDist;
            const targetY = p1.y + Math.sin(angle) * minDist;
            const ax = (targetX - p2.x) * 0.05;
            const ay = (targetY - p2.y) * 0.05;
            p1.vx -= ax;
            p1.vy -= ay;
            p2.vx += ax;
            p2.vy += ay;

            // Infection logic
            if (p1.state === 2 && p2.state === 0 && Math.random() < transmitProb) {
              p2.state = modelType === 'SEIR' ? 1 : 2;
            } else if (p2.state === 2 && p1.state === 0 && Math.random() < transmitProb) {
              p1.state = modelType === 'SEIR' ? 1 : 2;
            }
          }
        }
      }

      // Draw particles
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, particleRadius, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[p.state];
        ctx.fill();
        
        // Add glow to infectious
        if (p.state === 2 || p.state === 1) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = COLORS[p.state];
            ctx.fill();
            ctx.shadowBlur = 0;
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [params, isLockdown, modelType]); // Restart simulation when params significantly change

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '300px', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', top: 10, left: 10, color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>
        Live Simulation Agent View
      </div>
    </div>
  );
}
