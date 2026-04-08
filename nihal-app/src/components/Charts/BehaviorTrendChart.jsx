/**
 * BehaviorTrendChart — Doughnut chart showing the ratio of
 * successful vs. failed login attempts from recent log data.
 */
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '68%',
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#94a3b8',
        font: { size: 11 },
        padding: 16,
        boxWidth: 10,
        boxHeight: 10,
        usePointStyle: true,
      },
    },
    tooltip: {
      backgroundColor: 'rgba(10,13,20,0.95)',
      borderColor: 'rgba(0,212,255,0.3)',
      borderWidth: 1,
      titleColor: '#00d4ff',
      bodyColor: '#94a3b8',
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ${ctx.parsed} (${Math.round(ctx.parsed / (ctx.dataset.data.reduce((a,b)=>a+b,0)||1)*100)}%)`,
      },
    },
  },
};

export default function BehaviorTrendChart({ logs }) {
  const success = (logs || []).filter((l) => l.status === 'success').length;
  const failed  = (logs || []).filter((l) => l.status === 'failed').length;
  const total   = success + failed;

  if (total === 0) {
    return (
      <div className="empty-state" style={{ padding: '30px 10px' }}>
        <div className="empty-state-icon">🧠</div>
        <div>No behavior data yet</div>
      </div>
    );
  }

  const chartData = {
    labels: ['Successful Logins', 'Failed Logins'],
    datasets: [
      {
        data: [success, failed],
        backgroundColor: ['rgba(0,255,65,0.75)', 'rgba(255,65,54,0.75)'],
        borderColor:     ['#00ff41',             '#ff4136'],
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Center label */}
      <div style={{
        position: 'absolute', top: '38%', left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center', pointerEvents: 'none',
      }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
          {total}
        </div>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1.5 }}>TOTAL</div>
      </div>
      <div style={{ height: 200 }}>
        <Doughnut data={chartData} options={OPTIONS} />
      </div>
    </div>
  );
}
