/**
 * AttackPanel — Cyber-attack simulation buttons.
 * Calls POST /simulate-attack with the attack_type and triggers a real-time
 * Socket.IO alert visible in the AlertToast overlay.
 */
import { useState } from 'react';
import api from '../api/client';

const ATTACKS = [
  {
    id:    'brute_force',
    icon:  '🔨',
    label: 'Brute Force',
    desc:  'Simulate repeated failed login attempts',
    color: 'var(--cyber-red)',
    dimBg: 'rgba(255,65,54,0.06)',
    border:'rgba(255,65,54,0.25)',
    hoverBg:'rgba(255,65,54,0.12)',
  },
  {
    id:    'bot_attack',
    icon:  '🤖',
    label: 'Bot Attack',
    desc:  'Simulate automated high-frequency requests',
    color: 'var(--cyber-orange)',
    dimBg: 'rgba(255,179,71,0.06)',
    border:'rgba(255,179,71,0.25)',
    hoverBg:'rgba(255,179,71,0.12)',
  },
  {
    id:    'data_exfiltration',
    icon:  '📤',
    label: 'Data Exfiltration',
    desc:  'Simulate large-volume unauthorized data transfer',
    color: 'var(--neon-purple)',
    dimBg: 'rgba(139,92,246,0.06)',
    border:'rgba(139,92,246,0.25)',
    hoverBg:'rgba(139,92,246,0.12)',
  },
  {
    id:    'suspicious_login',
    icon:  '🌍',
    label: 'Suspicious Login',
    desc:  'Simulate login from unknown geographic location',
    color: 'var(--cyber-blue)',
    dimBg: 'rgba(0,212,255,0.06)',
    border:'rgba(0,212,255,0.25)',
    hoverBg:'rgba(0,212,255,0.12)',
  },
];

export default function AttackPanel({ onAttackComplete }) {
  const [loading, setLoading]     = useState(null); // attack id being simulated
  const [lastResult, setLastResult] = useState(null);
  const [error, setError]         = useState('');

  const simulate = async (attackId) => {
    setLoading(attackId);
    setError('');
    setLastResult(null);
    try {
      const { data } = await api.post('/simulate-attack', { attack_type: attackId });
      setLastResult(data);
      if (onAttackComplete) onAttackComplete();
    } catch (err) {
      setError(err.response?.data?.error || 'Simulation failed. Ensure the server is running.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="glass-card" style={{ padding: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div className="section-title" style={{ marginBottom: 4 }}>⚡ Attack Simulation Module</div>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>
            Safely simulate cyber-attacks for demonstration and testing. Alerts are broadcast in real time via Socket.IO.
          </p>
        </div>
        <div style={{
          padding: '4px 12px', borderRadius: 20,
          background: 'rgba(255,179,71,0.08)', border: '1px solid rgba(255,179,71,0.2)',
          fontSize: 10, fontWeight: 700, letterSpacing: 1.2, color: 'var(--cyber-orange)',
        }}>
          DEMO MODE
        </div>
      </div>

      {/* Attack buttons grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {ATTACKS.map((atk) => (
          <button
            key={atk.id}
            id={`attack-btn-${atk.id}`}
            onClick={() => simulate(atk.id)}
            disabled={loading !== null}
            className="attack-btn"
            style={{
              color: atk.color,
              background: loading === atk.id ? atk.dimBg : 'rgba(255,255,255,0.02)',
              borderColor: atk.border,
              opacity: loading !== null && loading !== atk.id ? 0.5 : 1,
              cursor: loading !== null ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.background = atk.hoverBg; }}
            onMouseLeave={e => { e.currentTarget.style.background = loading === atk.id ? atk.dimBg : 'rgba(255,255,255,0.02)'; }}
          >
            {loading === atk.id ? (
              <div style={{
                width: 24, height: 24, border: `2px solid ${atk.color}33`,
                borderTop: `2px solid ${atk.color}`,
                borderRadius: '50%', animation: 'border-spin 0.8s linear infinite',
              }} />
            ) : (
              <span style={{ fontSize: 28 }}>{atk.icon}</span>
            )}
            <span className="attack-btn-label">{loading === atk.id ? 'RUNNING…' : atk.label}</span>
            <span className="attack-btn-desc" style={{ color: 'var(--text-muted)' }}>{atk.desc}</span>
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginTop: 16, padding: '10px 16px', borderRadius: 8,
          background: 'rgba(255,65,54,0.06)', border: '1px solid rgba(255,65,54,0.2)',
          color: 'var(--cyber-red)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          ⚠ {error}
        </div>
      )}

      {/* Result */}
      {lastResult && (
        <div style={{
          marginTop: 16, padding: '14px 16px', borderRadius: 8,
          background: 'rgba(0,255,65,0.04)', border: '1px solid rgba(0,255,65,0.15)',
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <span style={{ fontSize: 22 }}>✅</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--neon-green)' }}>
              Simulation Complete — {lastResult.attack_type}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              ML Result: <strong style={{ color: lastResult.anomaly_result?.label === 'Suspicious' ? 'var(--cyber-red)' : 'var(--neon-green)' }}>
                {lastResult.anomaly_result?.label}
              </strong>
              &nbsp;·&nbsp; Anomaly Score:{' '}
              <span className="font-mono">{lastResult.anomaly_result?.anomaly_score}</span>
              &nbsp;·&nbsp; Alert broadcast via Socket.IO ✓
            </div>
          </div>
          <button
            onClick={() => setLastResult(null)}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16 }}
          >✕</button>
        </div>
      )}
    </div>
  );
}
