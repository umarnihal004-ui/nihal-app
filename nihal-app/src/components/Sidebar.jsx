import { useNavigate, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard',        path: '/dashboard' },
  { id: 'logs',      icon: '📋', label: 'Activity Logs',    path: '/dashboard' },
  { id: 'alerts',    icon: '🚨', label: 'Security Alerts',  path: '/dashboard' },
  { id: 'simulate',  icon: '⚡', label: 'Simulate Attack',  path: '/dashboard' },
];

export default function Sidebar({ active, onNavigate, connected }) {
  const navigate  = useNavigate();
  const username  = localStorage.getItem('username') || 'Operator';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <aside className="sidebar">

      {/* ── Brand ──────────────────────────────────────────── */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(0,255,65,0.2), rgba(0,200,50,0.05))',
            border: '1.5px solid rgba(0,255,65,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 15px rgba(0,255,65,0.1)',
            flexShrink: 0,
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                 stroke="#00ff41" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="M9 12l2 2 4-4" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5, color: 'var(--neon-green)' }}>
              CYBERGUARD
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1.5, marginTop: 1 }}>
              AI MISUSE DETECTION
            </div>
          </div>
        </div>

        {/* Socket.IO status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, marginTop: 14,
          padding: '5px 10px', borderRadius: 6,
          background: connected ? 'rgba(0,255,65,0.06)' : 'rgba(255,65,54,0.06)',
          border: `1px solid ${connected ? 'rgba(0,255,65,0.15)' : 'rgba(255,65,54,0.15)'}`,
        }}>
          <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
          <span style={{ fontSize: 10, letterSpacing: 1.2, fontWeight: 600,
                         color: connected ? 'var(--neon-green)' : 'var(--cyber-red)' }}>
            {connected ? 'LIVE MONITORING' : 'RECONNECTING…'}
          </span>
        </div>
      </div>

      {/* ── Navigation ─────────────────────────────────────── */}
      <nav className="sidebar-nav">
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 2,
                      fontWeight: 700, padding: '0 14px', marginBottom: 8 }}>
          NAVIGATION
        </div>

        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            onClick={() => onNavigate(item.id)}
            className={`nav-item ${active === item.id ? 'active' : ''}`}
            style={{ width: '100%', background: 'none', border: '1px solid transparent', cursor: 'pointer', textAlign: 'left' }}
          >
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            <span style={{ fontSize: 13 }}>{item.label}</span>
            {active === item.id && (
              <span style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%',
                             background: 'var(--neon-green)', boxShadow: '0 0 6px var(--neon-green)' }} />
            )}
          </button>
        ))}

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', margin: '16px 0' }} />

        {/* Quick stats in sidebar */}
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 2, fontWeight: 700, padding: '0 14px', marginBottom: 8 }}>
          SYSTEM
        </div>
        <SidebarStat icon="🖥" label="AI Model" value="Isolation Forest" />
        <SidebarStat icon="🗄" label="Database" value="MongoDB" />
        <SidebarStat icon="⚡" label="Backend" value="Flask + SocketIO" />
      </nav>

      {/* ── User footer ────────────────────────────────────── */}
      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(109,62,216,0.2))',
            border: '1px solid rgba(139,92,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, flexShrink: 0,
          }}>👤</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {username}
            </div>
            <div style={{ fontSize: 10, color: 'var(--neon-purple)', letterSpacing: 0.5 }}>Security Analyst</div>
          </div>
        </div>
        <button
          id="sidebar-logout"
          onClick={handleLogout}
          style={{
            width: '100%', padding: '8px 12px', borderRadius: 8,
            border: '1px solid rgba(255,65,54,0.25)', background: 'rgba(255,65,54,0.05)',
            color: 'var(--cyber-red)', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center',
            transition: 'all 0.2s', fontFamily: 'inherit',
          }}
          onMouseOver={e => e.currentTarget.style.background = 'rgba(255,65,54,0.12)'}
          onMouseOut={e => e.currentTarget.style.background = 'rgba(255,65,54,0.05)'}
        >
          ⏻ Logout
        </button>
      </div>
    </aside>
  );
}

function SidebarStat({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 14px',
                  borderRadius: 6, marginBottom: 2 }}>
      <span style={{ fontSize: 13 }}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 9, color: 'var(--text-muted)', letterSpacing: 0.5 }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {value}
        </div>
      </div>
    </div>
  );
}
