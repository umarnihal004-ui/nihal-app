import { useEffect, useRef, useState } from 'react';

const COLOR_MAP = {
  green:  { text: 'var(--neon-green)',   dim: 'rgba(0,255,65,0.08)',    border: 'rgba(0,255,65,0.15)',    iconBg: 'rgba(0,255,65,0.1)'  },
  blue:   { text: 'var(--cyber-blue)',   dim: 'rgba(0,212,255,0.06)',   border: 'rgba(0,212,255,0.15)',   iconBg: 'rgba(0,212,255,0.1)' },
  orange: { text: 'var(--cyber-orange)', dim: 'rgba(255,179,71,0.06)',  border: 'rgba(255,179,71,0.15)',  iconBg: 'rgba(255,179,71,0.1)'},
  red:    { text: 'var(--cyber-red)',    dim: 'rgba(255,65,54,0.06)',   border: 'rgba(255,65,54,0.15)',   iconBg: 'rgba(255,65,54,0.1)' },
};

/**
 * StatCard — animated count-up card with neon glow border.
 * Props: label, value (number), icon (emoji), color, delay (animation stagger index)
 */
export default function StatCard({ label, value, icon, color = 'green', delay = 0 }) {
  const c           = COLOR_MAP[color] || COLOR_MAP.green;
  const [count, setCount] = useState(0);
  const prevRef     = useRef(0);

  /* ── Count-up animation whenever value changes ─────────────── */
  useEffect(() => {
    const target = Number(value) || 0;
    const start  = prevRef.current;
    if (start === target) return;

    const diff     = target - start;
    const duration = Math.min(Math.abs(diff) * 30, 800);
    const steps    = 30;
    const step     = diff / steps;
    let   current  = start;
    let   s        = 0;

    const interval = setInterval(() => {
      s++;
      current += step;
      setCount(Math.round(current));
      if (s >= steps) {
        setCount(target);
        prevRef.current = target;
        clearInterval(interval);
      }
    }, duration / steps);

    return () => clearInterval(interval);
  }, [value]);

  return (
    <div
      className="stat-card glass-card"
      style={{
        background:   c.dim,
        borderColor:  c.border,
        animationDelay: `${delay * 0.1}s`,
        cursor: 'default',
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform  = 'translateY(-3px)';
        e.currentTarget.style.boxShadow  = `0 8px 30px ${c.dim.replace('0.08', '0.2').replace('0.06', '0.15')}`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ flex: 1 }}>
        <div className="stat-value font-mono" style={{ color: c.text }}>
          {count.toLocaleString()}
        </div>
        <div className="stat-label">{label}</div>
        <div className="stat-subtext">
          {color === 'green'  && 'Registered accounts'}
          {color === 'blue'   && 'Last 60 minutes'}
          {color === 'orange' && 'Failed login attempts'}
          {color === 'red'    && 'Anomalies flagged'}
        </div>
      </div>
      <div className="stat-icon" style={{ background: c.iconBg, border: `1px solid ${c.border}`, fontSize: 22 }}>
        {icon}
      </div>
    </div>
  );
}
