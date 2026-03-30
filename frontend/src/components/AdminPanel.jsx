import { useState } from 'react'
import { signalApi } from '../services/api'

const STATUS_OPTIONS = ['GREEN', 'YELLOW', 'RED']

export default function AdminPanel({ signals, onUpdate }) {
  const [loadingId, setLoadingId] = useState(null)

  const handleOverride = async (signal, status) => {
    setLoadingId(`${signal.id}-${status}`)
    try {
      await signalApi.update(signal.id, { status, manualOverride: true })
      onUpdate?.()
    } catch (err) {
      console.error('Override failed:', err)
    } finally {
      setLoadingId(null)
    }
  }

  const handleClearOverride = async (signal) => {
    setLoadingId(`${signal.id}-clear`)
    try {
      await signalApi.clearOverride(signal.id)
      onUpdate?.()
    } catch (err) {
      console.error('Clear override failed:', err)
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div>
      <div style={{
        padding: '10px 0 8px',
        marginBottom: 8,
        fontSize: 11,
        color: 'var(--text-secondary)',
        lineHeight: 1.5,
      }}>
        Manually override any traffic signal. Overridden signals are immune to automatic proximity changes.
      </div>

      {signals.length === 0 ? (
        <div className="empty-state">No signals available</div>
      ) : (
        signals.map(signal => (
          <div key={signal.id} className="admin-signal-card">
            <div className="admin-signal-title">
              <div className={`signal-dot ${signal.status}`} style={{ width: 10, height: 10 }} />
              {signal.locationName}
              {signal.manualOverride && <span className="override-tag">OVERRIDE</span>}
            </div>

            <div className="signal-override-btns">
              {STATUS_OPTIONS.map(status => (
                <button
                  key={status}
                  className={`override-btn ${status.toLowerCase()}`}
                  disabled={loadingId !== null}
                  onClick={() => handleOverride(signal, status)}
                  style={{ opacity: signal.status === status ? 1 : 0.7 }}
                >
                  {loadingId === `${signal.id}-${status}` ? '...' : status}
                </button>
              ))}
              {signal.manualOverride && (
                <button
                  className="override-btn reset"
                  disabled={loadingId !== null}
                  onClick={() => handleClearOverride(signal)}
                  title="Release manual override"
                >
                  {loadingId === `${signal.id}-clear` ? '...' : '✕ Auto'}
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
