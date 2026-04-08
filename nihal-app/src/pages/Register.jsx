import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ username: '', email: '', password: '', confirm: '' });
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!form.username.trim() || !form.password) {
      return setError('Username and password are required.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (form.password !== form.confirm) {
      return setError('Passwords do not match.');
    }

    setLoading(true);
    try {
      await api.post('/register', {
        username: form.username.trim().toLowerCase(),
        email:    form.email.trim(),
        password: form.password,
      });
      setSuccess('Account created! Redirecting to login…');
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page cyber-bg">
      <div className="scan-line" />

      <div className="login-card" style={{ maxWidth: 440 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 58, height: 58, margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(109,62,216,0.05))',
            border: '2px solid rgba(139,92,246,0.4)', borderRadius: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(139,92,246,0.15)',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6"
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
              <line x1="12" y1="11" x2="12" y2="16" />
              <line x1="10" y1="13" x2="14" y2="13" />
            </svg>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 800, letterSpacing: 3, marginTop: 14 }}
              className="neon-text-purple">
            CREATE ACCESS
          </h1>
          <p style={{ fontSize: 11, letterSpacing: 2, color: 'var(--text-muted)', marginTop: 4 }}>
            REGISTER NEW ACCOUNT
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Username */}
          <Field label="Username" id="reg-username">
            <input id="reg-username" type="text" name="username" value={form.username}
              onChange={handleChange} placeholder="Choose a username"
              className="cyber-input" autoComplete="username" required />
          </Field>

          {/* Email */}
          <Field label="Email (optional)" id="reg-email">
            <input id="reg-email" type="email" name="email" value={form.email}
              onChange={handleChange} placeholder="your@email.com"
              className="cyber-input" autoComplete="email" />
          </Field>

          {/* Password */}
          <Field label="Password" id="reg-password">
            <input id="reg-password" type="password" name="password" value={form.password}
              onChange={handleChange} placeholder="Min 6 characters"
              className="cyber-input" autoComplete="new-password" required />
          </Field>

          {/* Confirm */}
          <Field label="Confirm Password" id="reg-confirm" last>
            <input id="reg-confirm" type="password" name="confirm" value={form.confirm}
              onChange={handleChange} placeholder="Repeat password"
              className="cyber-input" autoComplete="new-password" required />
          </Field>

          {/* Error */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
              background: 'rgba(255,65,54,0.08)', border: '1px solid rgba(255,65,54,0.25)',
              borderRadius: 8, marginBottom: 20, fontSize: 13, color: 'var(--cyber-red)',
            }}>⚠ {error}</div>
          )}

          {/* Success */}
          {success && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
              background: 'rgba(0,255,65,0.08)', border: '1px solid rgba(0,255,65,0.25)',
              borderRadius: 8, marginBottom: 20, fontSize: 13, color: 'var(--neon-green)',
            }}>✓ {success}</div>
          )}

          <button id="register-submit" type="submit" disabled={loading}
                  className="btn-cyber btn-purple" style={{ width: '100%', marginBottom: 20 }}>
            {loading ? <><div className="spinner" style={{ borderTopColor: '#fff' }} /> REGISTERING…</>
                     : '⚡ CREATE ACCOUNT'}
          </button>
        </form>

        <div className="cyber-divider" />

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          Already have access?{' '}
          <Link to="/login" style={{ color: 'var(--neon-green)', textDecoration: 'none', fontWeight: 600 }}>
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, id, children, last }) {
  return (
    <div style={{ marginBottom: last ? 24 : 16 }}>
      <label htmlFor={id} style={{
        display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: 1.2,
        color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase',
      }}>{label}</label>
      {children}
    </div>
  );
}
