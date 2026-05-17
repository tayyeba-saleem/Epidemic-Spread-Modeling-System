import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function SimulationChart({ data, modelType }) {
  if (!data || !data.time) {
    return <div style={{color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%'}}>Loading simulation...</div>;
  }

  const isSEIR = modelType === 'SEIR';

  const chartData = {
    labels: data.time.map(t => Math.round(t)),
    datasets: [
      {
        label: 'Susceptible',
        data: data.S,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        borderWidth: 2,
      },
      ...(isSEIR ? [{
        label: 'Exposed',
        data: data.E,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        borderWidth: 2,
      }] : []),
      {
        label: 'Infectious',
        data: data.I,
        borderColor: '#ff2a5f',
        backgroundColor: 'rgba(255, 42, 95, 0.25)',
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        borderWidth: 4, // Thicker to highlight
      },
      {
        label: 'Recovered',
        data: data.R,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 0,
        borderWidth: 2,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#f8fafc',
          usePointStyle: true,
          boxWidth: 8
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#94a3b8',
          maxTicksLimit: 10
        },
        title: {
          display: true,
          text: 'Days',
          color: '#94a3b8'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#94a3b8',
        },
        title: {
          display: true,
          text: 'Population',
          color: '#94a3b8'
        },
        beginAtZero: true
      }
    },
    animation: {
      duration: 500, // Make it snappy for sliders
    }
  };

  return <Line data={chartData} options={options} />;
}
