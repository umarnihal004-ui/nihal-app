import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ username: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.username.trim() || !form.password) {
      setError('Username and password are required.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/login', form);
      localStorage.setItem('token',    data.token);
      localStorage.setItem('username', data.username);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page cyber-bg">
      {/* Animated scan line */}
      <div className="scan-line" />

      {/* Corner decorations */}
      <CornerDeco pos="top-4 left-4" />
      <CornerDeco pos="top-4 right-4" flip />
      <CornerDeco pos="bottom-4 left-4" flipV />
      <CornerDeco pos="bottom-4 right-4" flip flipV />

      <div className="login-card" style={{ position: 'relative', zIndex: 2 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <ShieldIcon />
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: 3, marginTop: 14 }}
              className="neon-text-green">
            CYBERGUARD AI
          </h1>
          <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--text-muted)', marginTop: 4 }}>
            SECURITY ACCESS PORTAL
          </p>
        </div>

        {/* System status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
          marginBottom: 28, padding: '8px 14px', borderRadius: 20,
          background: 'rgba(0,255,65,0.06)', border: '1px solid rgba(0,255,65,0.15)',
          width: 'fit-content', margin: '0 auto 28px',
        }}>
          <span className="status-dot online" />
          <span style={{ fontSize: 11, color: 'var(--neon-green)', letterSpacing: 1.5, fontWeight: 600 }}>
            SYSTEM SECURE
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: 1.2,
                            color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
              Username
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                             fontSize: 16, opacity: 0.5 }}>👤</span>
              <input
                id="login-username"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter username"
                className="cyber-input"
                style={{ paddingLeft: 42 }}
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: 1.2,
                            color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                             fontSize: 16, opacity: 0.5 }}>🔒</span>
              <input
                id="login-password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="cyber-input"
                style={{ paddingLeft: 42 }}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
              background: 'rgba(255,65,54,0.08)', border: '1px solid rgba(255,65,54,0.25)',
              borderRadius: 8, marginBottom: 20, fontSize: 13, color: 'var(--cyber-red)',
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Submit */}
          <button
            id="login-submit"
            type="submit"
            disabled={loading}
            className="btn-cyber btn-green"
            style={{ width: '100%', marginBottom: 20 }}
          >
            {loading ? <><div className="spinner" /> AUTHENTICATING…</> : '🛡 AUTHENTICATE'}
          </button>
        </form>

        <div className="cyber-divider" />

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          No account?{' '}
          <Link to="/register"
                style={{ color: 'var(--neon-purple)', textDecoration: 'none', fontWeight: 600 }}>
            Register access →
          </Link>
        </p>

        {/* Footer tag */}
        <p style={{ textAlign: 'center', fontSize: 10, color: 'var(--text-muted)',
                    letterSpacing: 1.5, marginTop: 24, fontFamily: 'monospace' }}>
          AI MISUSE DETECTION SYSTEM v1.0
        </p>
      </div>
    </div>
  );
}

/* ── Helper Sub-components ────────────────────────────────────── */
function ShieldIcon() {
  return (
    <div style={{
      width: 64, height: 64, margin: '0 auto',
      background: 'linear-gradient(135deg, rgba(0,255,65,0.15), rgba(0,200,50,0.05))',
      border: '2px solid rgba(0,255,65,0.4)', borderRadius: 16,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 0 30px rgba(0,255,65,0.15)',
    }}>
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#00ff41"
           strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    </div>
  );
}

function CornerDeco({ pos, flip, flipV }) {
  return (
    <div style={{
      position: 'absolute', [pos.includes('top') ? 'top' : 'bottom']: 16,
      [pos.includes('right') ? 'right' : 'left']: 16,
      width: 30, height: 30,
      borderTop: flip ? 'none' : flipV ? 'none' : '2px solid rgba(0,255,65,0.3)',
      borderBottom: flipV ? '2px solid rgba(0,255,65,0.3)' : 'none',
      borderLeft: flip ? 'none' : '2px solid rgba(0,255,65,0.3)',
      borderRight: flip ? '2px solid rgba(0,255,65,0.3)' : 'none',
      pointerEvents: 'none',
    }} />
  );
}
