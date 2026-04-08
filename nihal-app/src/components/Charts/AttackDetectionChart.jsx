/**
 * AttackDetectionChart — Bar chart showing detected attack type distribution.
 */
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const COLORS = [
  'rgba(255,65,54,0.8)',
  'rgba(255,179,71,0.8)',
  'rgba(139,92,246,0.8)',
  'rgba(0,212,255,0.8)',
  'rgba(0,255,65,0.8)',
];
const BORDERS = [
  '#ff4136', '#ffb347', '#8b5cf6', '#00d4ff', '#00ff41',
];

const OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(10,13,20,0.95)',
      borderColor: 'rgba(139,92,246,0.3)',
      borderWidth: 1,
      titleColor: '#8b5cf6',
      bodyColor: '#94a3b8',
      padding: 12,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => `  Count: ${ctx.parsed.y}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#475569', font: { size: 10 }, maxRotation: 25 },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
      ticks: { color: '#475569', font: { size: 11 }, precision: 0 },
      beginAtZero: true,
    },
  },
};

const FALLBACK = [
  { _id: 'Brute Force',     count: 0 },
  { _id: 'Bot Attack',      count: 0 },
  { _id: 'Data Exfiltration', count: 0 },
  { _id: 'Suspicious Login', count: 0 },
];

export default function AttackDetectionChart({ data }) {
  const source = (data && data.length > 0) ? data : FALLBACK;

  const labels = source.map((d) => d._id || 'Unknown');
  const values = source.map((d) => d.count || 0);

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Attack Count',
        data: values,
        backgroundColor: labels.map((_, i) => COLORS[i % COLORS.length]),
        borderColor:     labels.map((_, i) => BORDERS[i % BORDERS.length]),
        borderWidth: 1.5,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  return <Bar data={chartData} options={OPTIONS} />;
}
