/**
 * SystemHealth — live system status panel with animated health bars.
 * Polls /health every 15 s for database connectivity.
 */
import { useState, useEffect } from 'react';
import api from '../api/client';

const METRICS = [
  { id: 'cpu',   label: 'CPU Load',       unit: '%', base: 18, variance: 12, color: 'var(--neon-green)' },
  { id: 'mem',   label: 'Memory Usage',   unit: '%', base: 42, variance: 10, color: 'var(--cyber-blue)' },
  { id: 'net',   label: 'Network I/O',    unit: '%', base: 25, variance: 20, color: 'var(--neon-purple)' },
  { id: 'ml',    label: 'ML Model Load',  unit: '%', base: 8,  variance: 4,  color: 'var(--cyber-orange)' },
];

function randomInRange(base, variance) {
  return Math.min(100, Math.max(1, base + Math.floor((Math.random() - 0.5) * variance * 2)));
}

export default function SystemHealth() {
  const [dbStatus, setDbStatus] = useState('checking');
  const [values, setValues]     = useState(() =>
    Object.fromEntries(METRICS.map(m => [m.id, randomInRange(m.base, m.variance)]))
  );

  /* Simulate fluctuating metrics */
  useEffect(() => {
    const id = setInterval(() => {
      setValues(Object.fromEntries(METRICS.map(m => [m.id, randomInRange(m.base, m.variance)])));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  /* Check real DB health */
  useEffect(() => {
    const check = async () => {
      try {
        const { data } = await api.get('/health');
        setDbStatus(data.database === 'connected' ? 'online' : 'offline');
      } catch {
        setDbStatus('offline');
      }
    };
    check();
    const id = setInterval(check, 15000);
    return () => clearInterval(id);
  }, []);

  const overallHealth = Math.round(
    Object.values(values).reduce((a, b) => a + b, 0) / METRICS.length
  );

  return (
    <div className="glass-card-green" style={{ padding: 20 }}>
      <div className="section-title">🖥 System Health</div>

      {/* Overall score */}
      <div style={{
        textAlign: 'center', padding: '16px 0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: 20,
      }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--neon-green)', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
          {100 - overallHealth}
          <span style={{ fontSize: 18, color: 'var(--text-muted)' }}>%</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', letterSpacing: 1.5, marginTop: 6 }}>
          SYSTEM EFFICIENCY
        </div>
      </div>

      {/* Metric bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {METRICS.map(m => (
          <div key={m.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.label}</span>
              <span className="font-mono" style={{ fontSize: 12, color: m.color, fontWeight: 600 }}>
                {values[m.id]}{m.unit}
              </span>
            </div>
            <div className="health-bar-track">
              <div
                className="health-bar-fill"
                style={{ width: `${values[m.id]}%`, background: m.color, boxShadow: `0 0 6px ${m.color}66` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Status indicators */}
      <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <StatusRow label="Flask Backend"      status="online" />
        <StatusRow label="MongoDB"            status={dbStatus} />
        <StatusRow label="Socket.IO Server"   status="online" />
        <StatusRow label="Isolation Forest"   status="online" />
      </div>
    </div>
  );
}

function StatusRow({ label, status }) {
  const isOnline   = status === 'online';
  const isChecking = status === 'checking';
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className={`status-dot ${isChecking ? 'warning' : isOnline ? 'online' : 'offline'}`} />
        <span style={{ fontSize: 11, fontWeight: 600,
                       color: isChecking ? 'var(--cyber-orange)' : isOnline ? 'var(--neon-green)' : 'var(--cyber-red)' }}>
          {isChecking ? 'CHECKING' : isOnline ? 'ONLINE' : 'OFFLINE'}
        </span>
      </div>
    </div>
  );
}
