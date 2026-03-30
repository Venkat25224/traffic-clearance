import { MapPin, Circle } from 'lucide-react'

export default function Sidebar({ signals, ambulance }) {
  const counts = {
    GREEN:  signals.filter(s => s.status === 'GREEN').length,
    YELLOW: signals.filter(s => s.status === 'YELLOW').length,
    RED:    signals.filter(s => s.status === 'RED').length,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Ambulance Card */}
      {ambulance && (
        <div className="ambulance-info">
          <h3><span>🚑</span> Ambulance Status</h3>
          <div className="info-row">
            <span className="info-label">Vehicle</span>
            <span className="info-value">{ambulance.vehicleNumber || 'KA-01-F-1234'}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Latitude</span>
            <span className="info-value">{ambulance.latitude?.toFixed(5)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Longitude</span>
            <span className="info-value">{ambulance.longitude?.toFixed(5)}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Status</span>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6,
              background: 'rgba(0,245,160,0.12)', color: '#00f5a0',
            }}>{ambulance.status}</span>
          </div>
        </div>
      )}

      {/* Signal Stats Row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {[
          { label: 'GREEN',  count: counts.GREEN,  color: '#00f5a0' },
          { label: 'YELLOW', count: counts.YELLOW, color: '#ffd60a' },
          { label: 'RED',    count: counts.RED,    color: '#ff4757' },
        ].map(({ label, count, color }) => (
          <div key={label} style={{
            flex: 1, textAlign: 'center', padding: '10px 6px', borderRadius: 10,
            background: 'var(--bg-card)', border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: 20, fontWeight: 800, color, lineHeight: 1 }}>{count}</div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 3, letterSpacing: '0.5px', textTransform: 'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="section-heading">Signal Status List</div>

      {/* Signal List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {signals.length === 0 ? (
          <div className="empty-state">No signals loaded yet</div>
        ) : (
          signals.map(signal => (
            <div key={signal.id} className="signal-card">
              <div className={`signal-dot ${signal.status}`} />
              <div className="signal-info">
                <div className="signal-name">{signal.locationName}</div>
                <div className="signal-coords">
                  {signal.latitude?.toFixed(4)}, {signal.longitude?.toFixed(4)}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <span className={`signal-status-badge ${signal.status}`}>{signal.status}</span>
                {signal.manualOverride && (
                  <span style={{ fontSize: 9, color: '#fb923c' }}>⚙ Override</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
