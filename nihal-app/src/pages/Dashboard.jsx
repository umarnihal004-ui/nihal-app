import { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import LoginTable from '../components/LoginTable';
import AttackPanel from '../components/AttackPanel';
import AlertToast from '../components/AlertToast';
import SystemHealth from '../components/SystemHealth';
import LoginAttemptsChart from '../components/Charts/LoginAttemptsChart';
import AttackDetectionChart from '../components/Charts/AttackDetectionChart';
import BehaviorTrendChart from '../components/Charts/BehaviorTrendChart';
import useSocket from '../hooks/useSocket';
import api from '../api/client';

const POLL_INTERVAL = 30_000;

export default function Dashboard() {
  const [stats, setStats]         = useState({ total_users: 0, active_sessions: 0, suspicious_activities: 0, detected_attacks: 0 });
  const [logs, setLogs]           = useState([]);
  const [attackDist, setAttackDist] = useState([]);
  const [loginTrend, setLoginTrend] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [clock, setClock]         = useState('');
  const { alerts, connected, clearAlert, clearAll } = useSocket();

  /* ── Live clock ────────────────────────────────────────────── */
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  /* ── Fetch dashboard data ───────────────────────────────────── */
  const fetchData = useCallback(async () => {
    try {
      const [dashRes, alertsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/alerts?limit=5'),
      ]);
      const d = dashRes.data;
      setStats(d.stats);
      setLogs(d.recent_logs || []);
      setAttackDist(d.attack_distribution || []);
      setLoginTrend(d.login_trend || []);
      setRecentAlerts(alertsRes.data.alerts || []);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('[dashboard] fetch error', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchData]);

  /* ── Merge Socket.IO alerts into stat counter in real time ───── */
  useEffect(() => {
    if (alerts.length > 0) {
      setStats((prev) => ({ ...prev, detected_attacks: prev.detected_attacks + 0 }));
    }
  }, [alerts]);

  const username = localStorage.getItem('username') || 'Operator';

  return (
    <div className="dashboard-layout cyber-bg" style={{ minHeight: '100vh' }}>
      <div className="scan-line" />

      {/* Sidebar */}
      <Sidebar active={activeSection} onNavigate={setActiveSection} connected={connected} />

      {/* Main area */}
      <div className="main-content" style={{ paddingTop: 0 }}>

        {/* ── Topbar ──────────────────────────────────────────── */}
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', letterSpacing: 0.5 }}>
              {activeSection === 'dashboard' && '📊 Real-Time Monitoring Dashboard'}
              {activeSection === 'logs'      && '📋 Login Activity Logs'}
              {activeSection === 'alerts'    && '🚨 Security Alerts'}
              {activeSection === 'simulate'  && '⚡ Attack Simulation Module'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {lastUpdate && (
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                Updated {lastUpdate}
              </span>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`status-dot ${connected ? 'online' : 'offline'}`} />
              <span style={{ fontSize: 12, color: connected ? 'var(--neon-green)' : 'var(--cyber-red)' }}>
                {connected ? 'LIVE' : 'OFFLINE'}
              </span>
            </div>
            <div className="font-mono" style={{ fontSize: 14, color: 'var(--neon-green)', fontWeight: 600 }}>
              {clock}
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
              background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8,
            }}>
              <span style={{ fontSize: 16 }}>👤</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                {username}
              </span>
            </div>
            <button
              id="logout-btn"
              onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
              style={{ padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(255,65,54,0.3)',
                       background: 'transparent', color: 'var(--cyber-red)', fontSize: 12, cursor: 'pointer',
                       transition: 'all 0.2s' }}
              onMouseOver={e => e.target.style.background = 'rgba(255,65,54,0.08)'}
              onMouseOut={e => e.target.style.background = 'transparent'}
            >
              ⏻ Logout
            </button>
          </div>
        </div>

        {/* ── Loading state ───────────────────────────────────── */}
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400, flexDirection: 'column', gap: 16 }}>
            <div style={{ width: 40, height: 40, border: '3px solid rgba(0,255,65,0.2)', borderTop: '3px solid var(--neon-green)', borderRadius: '50%', animation: 'border-spin 0.8s linear infinite' }} />
            <span style={{ color: 'var(--text-muted)', letterSpacing: 2, fontSize: 12 }}>LOADING SYSTEM DATA…</span>
          </div>
        ) : (
          <>
            {/* ── Stat Cards ─────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
              <StatCard label="Total Users"          value={stats.total_users}           icon="👥" color="green"  delay={0} />
              <StatCard label="Active Sessions"       value={stats.active_sessions}        icon="🟢" color="blue"   delay={1} />
              <StatCard label="Suspicious Activities" value={stats.suspicious_activities}  icon="⚠" color="orange" delay={2} />
              <StatCard label="Detected Attacks"      value={stats.detected_attacks + alerts.length} icon="🚨" color="red" delay={3} />
            </div>

            {/* ── Charts Row ─────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div className="glass-card-green chart-container">
                <div className="section-title">📈 Login Attempts — 7-Day Trend</div>
                <div className="chart-wrapper">
                  <LoginAttemptsChart data={loginTrend} />
                </div>
              </div>
              <div className="glass-card-purple chart-container">
                <div className="section-title">🎯 Attack Type Distribution</div>
                <div className="chart-wrapper">
                  <AttackDetectionChart data={attackDist} />
                </div>
              </div>
            </div>

            {/* ── Bottom Row ─────────────────────────────────── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px 280px', gap: 16, marginBottom: 24 }}>
              {/* Login table */}
              <div className="glass-card" style={{ padding: 20 }}>
                <div className="section-title">🔐 Recent Login Activity</div>
                <LoginTable logs={logs} />
              </div>

              {/* System health */}
              <SystemHealth />

              {/* Behavior doughnut */}
              <div className="glass-card-blue chart-container">
                <div className="section-title">🧠 Behavior Trend</div>
                <BehaviorTrendChart logs={logs} />
              </div>
            </div>

            {/* ── Attack Simulation ──────────────────────────── */}
            <AttackPanel onAttackComplete={fetchData} />

            {/* ── Recent Alerts Feed ─────────────────────────── */}
            {recentAlerts.length > 0 && (
              <div className="glass-card-red" style={{ padding: 20, marginTop: 16 }}>
                <div className="section-title">🚨 Recent Security Alerts</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recentAlerts.map((a, i) => (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'center', gap: 14, padding: '10px 14px',
                      background: 'rgba(255,65,54,0.04)', borderRadius: 8,
                      borderLeft: '3px solid rgba(255,65,54,0.4)',
                    }}>
                      <span style={{ fontSize: 18 }}>⚠</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>{a.message}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                          {a.username} · {a.ip_address} · {a.timestamp ? new Date(a.timestamp).toLocaleString() : ''}
                        </div>
                      </div>
                      <span className={`badge ${a.severity === 'CRITICAL' ? 'badge-danger' : 'badge-warning'}`}>
                        {a.severity}
                      </span>
                      {a.simulated && <span className="badge badge-info">SIM</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Real-time Toast Alerts ───────────────────────────── */}
      <AlertToast alerts={alerts} onDismiss={clearAlert} onClearAll={clearAll} />
    </div>
  );
}
