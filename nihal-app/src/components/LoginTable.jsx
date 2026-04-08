/**
 * LoginTable — scrollable table of recent login events with status badges.
 */
export default function LoginTable({ logs }) {
  if (!logs || logs.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📋</div>
        <div>No login activity recorded yet.</div>
        <div style={{ marginTop: 6, color: 'var(--text-muted)' }}>Logs will appear after first login.</div>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="cyber-table">
        <thead>
          <tr>
            <th>User</th>
            <th>IP Address</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={log._id || i} className="animate-fade-in" style={{ animationDelay: `${i * 0.04}s` }}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: 6,
                    background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: 'var(--neon-purple)', flexShrink: 0,
                  }}>
                    {(log.username || 'U')[0].toUpperCase()}
                  </div>
                  <span className="font-mono" style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                    {log.username || '—'}
                  </span>
                </div>
              </td>
              <td>
                <span className="font-mono" style={{ fontSize: 12, color: 'var(--cyber-blue)' }}>
                  {log.ip_address || '—'}
                </span>
              </td>
              <td>
                <span className={`badge ${log.status === 'success' ? 'badge-success' : 'badge-danger'}`}>
                  <span style={{ fontSize: 8 }}>●</span>
                  {log.status === 'success' ? 'SUCCESS' : 'FAILED'}
                </span>
              </td>
              <td>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  {log.timestamp ? new Date(log.timestamp).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                  }) : '—'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
