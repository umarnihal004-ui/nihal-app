/**
 * AlertToast — fixed overlay that shows real-time Socket.IO alert popups.
 * Each toast slides in from the right, auto-dismisses after 8 s,
 * and can be manually dismissed by clicking.
 */
import { useEffect, useState } from 'react';

const SEVERITY_COLORS = {
  CRITICAL: { border: 'var(--cyber-red)',    bg: 'rgba(255,65,54,0.06)',  icon: '🔴' },
  HIGH:     { border: 'var(--cyber-red)',    bg: 'rgba(255,65,54,0.04)',  icon: '🟠' },
  MEDIUM:   { border: 'var(--cyber-orange)', bg: 'rgba(255,179,71,0.04)', icon: '🟡' },
  LOW:      { border: 'var(--cyber-blue)',   bg: 'rgba(0,212,255,0.04)',  icon: '🔵' },
};

function Toast({ alert, onDismiss }) {
  const [exiting, setExiting] = useState(false);
  const c = SEVERITY_COLORS[alert.severity] || SEVERITY_COLORS.HIGH;

  const dismiss = () => {
    setExiting(true);
    setTimeout(() => onDismiss(alert._uid), 320);
  };

  /* Auto-dismiss after 8 s */
  useEffect(() => {
    const id = setTimeout(dismiss, 8000);
    return () => clearTimeout(id);
  }, []);

  return (
    <div
      className={`alert-toast${exiting ? ' exiting' : ''}`}
      style={{ borderLeftColor: c.border, background: `rgba(13,17,27,0.97)` }}
      onClick={dismiss}
      title="Click to dismiss"
    >
      <span className="alert-icon">{c.icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="alert-title">{alert.attack_type || alert.type}</div>
        <div className="alert-msg">{alert.message}</div>
        <div className="alert-meta">
          👤 {alert.username} &nbsp;·&nbsp; 🌐 {alert.ip_address}
          {alert.simulated && <span className="badge badge-info" style={{ marginLeft: 8 }}>SIMULATED</span>}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
        <span className={`badge ${alert.severity === 'CRITICAL' || alert.severity === 'HIGH' ? 'badge-danger' : 'badge-warning'}`}>
          {alert.severity}
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
          {new Date(alert.timestamp).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}

export default function AlertToast({ alerts, onDismiss, onClearAll }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="alert-container">
      {/* Clear all button when multiple alerts */}
      {alerts.length > 1 && (
        <button
          onClick={onClearAll}
          style={{
            alignSelf: 'flex-end', padding: '4px 12px', borderRadius: 6,
            border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(13,17,27,0.9)',
            color: 'var(--text-muted)', fontSize: 11, cursor: 'pointer', fontFamily: 'inherit',
            backdropFilter: 'blur(10px)', pointerEvents: 'all',
          }}
        >
          Clear all ({alerts.length})
        </button>
      )}
      {alerts.slice(0, 5).map((a) => (
        <Toast key={a._uid} alert={a} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
