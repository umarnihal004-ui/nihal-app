/**
 * LoginAttemptsChart — Line chart showing daily login counts over 7 days.
 * Uses Chart.js with a dark cyberpunk theme.
 */
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(10,13,20,0.95)',
      borderColor: 'rgba(0,255,65,0.3)',
      borderWidth: 1,
      titleColor: '#00ff41',
      bodyColor: '#94a3b8',
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => `  Logins: ${ctx.parsed.y}`,
      },
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
      ticks: { color: '#475569', font: { size: 11 } },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
      ticks: { color: '#475569', font: { size: 11 }, precision: 0 },
      beginAtZero: true,
    },
  },
};

export default function LoginAttemptsChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        <div>No trend data available yet.</div>
      </div>
    );
  }

  const labels = data.map((d) => d.date);
  const values = data.map((d) => d.count);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Login Attempts',
        data: values,
        borderColor: '#00ff41',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 220);
          gradient.addColorStop(0, 'rgba(0,255,65,0.25)');
          gradient.addColorStop(1, 'rgba(0,255,65,0.0)');
          return gradient;
        },
        borderWidth: 2,
        pointBackgroundColor: '#00ff41',
        pointBorderColor: '#050508',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return <Line data={chartData} options={OPTIONS} />;
}
