import { useEffect, useState } from 'react'

const CROSSING_DISTANCE_M = 0.002 // ~200m in degrees

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1000 // metres
}

export default function Notifications({ ambulance, signals, lastEvent }) {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    if (!lastEvent || !ambulance) return
    if (lastEvent.type !== 'LOCATION_UPDATE' && lastEvent.type !== 'MANUAL_OVERRIDE') return

    // Find signals that just turned GREEN and are within 200m
    const nearby = signals.filter(s => {
      if (s.status !== 'GREEN') return false
      const dist = haversineKm(ambulance.latitude, ambulance.longitude, s.latitude, s.longitude)
      return dist < 200
    })

    if (nearby.length === 0) return

    const toast = {
      id: Date.now(),
      signal: nearby[0],
      dist: Math.round(haversineKm(ambulance.latitude, ambulance.longitude, nearby[0].latitude, nearby[0].longitude)),
    }

    setToasts(prev => [toast, ...prev].slice(0, 3))

    const timer = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id))
    }, 4000)

    return () => clearTimeout(timer)
  }, [lastEvent])

  if (toasts.length === 0) return null

  return (
    <div className="notifications-container">
      {toasts.map(toast => (
        <div key={toast.id} className="notification-toast">
          <span className="notif-icon">🟢</span>
          <div className="notif-text">
            <div className="notif-title">Signal Cleared!</div>
            <div className="notif-desc">
              {toast.signal.locationName} → GREEN · {toast.dist}m away
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
