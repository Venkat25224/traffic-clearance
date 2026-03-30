import { useState, useEffect, useRef } from 'react'
import Map, { Marker, Popup, NavigationControl } from 'react-map-gl'
import SignalMarker from './SignalMarker'
import AmbulanceMarker from './AmbulanceMarker'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN

export default function MapView({ signals, ambulance }) {
  const [selectedSignal, setSelectedSignal] = useState(null)
  const [showAmbulancePopup, setShowAmbulancePopup] = useState(false)

  // Smooth ambulance interpolation
  const [displayPos, setDisplayPos] = useState(null)
  const posRef = useRef(null)
  const animFrameRef = useRef(null)

  useEffect(() => {
    if (!ambulance) return
    const target = { lat: ambulance.latitude, lng: ambulance.longitude }

    if (!posRef.current) {
      posRef.current = target
      setDisplayPos(target)
      return
    }

    const lerp = (a, b, t) => a + (b - a) * t

    const animate = () => {
      posRef.current = {
        lat: lerp(posRef.current.lat, target.lat, 0.08),
        lng: lerp(posRef.current.lng, target.lng, 0.08),
      }
      setDisplayPos({ ...posRef.current })

      const distLat = Math.abs(posRef.current.lat - target.lat)
      const distLng = Math.abs(posRef.current.lng - target.lng)
      if (distLat > 0.00001 || distLng > 0.00001) {
        animFrameRef.current = requestAnimationFrame(animate)
      }
    }

    cancelAnimationFrame(animFrameRef.current)
    animFrameRef.current = requestAnimationFrame(animate)

    return () => cancelAnimationFrame(animFrameRef.current)
  }, [ambulance?.latitude, ambulance?.longitude])

  const initialView = {
    longitude: 77.5946,
    latitude: 12.9716,
    zoom: 12,
  }

  return (
    <Map
      mapboxAccessToken={MAPBOX_TOKEN}
      initialViewState={initialView}
      style={{ width: '100%', height: '100%' }}
      mapStyle="mapbox://styles/mapbox/dark-v11"
      attributionControl={false}
    >
      <NavigationControl position="bottom-right" />

      {/* Traffic Signal Markers */}
      {signals.map(signal => (
        <Marker
          key={signal.id}
          longitude={signal.longitude}
          latitude={signal.latitude}
          anchor="center"
          onClick={e => { e.originalEvent.stopPropagation(); setSelectedSignal(signal); setShowAmbulancePopup(false) }}
        >
          <SignalMarker status={signal.status} />
        </Marker>
      ))}

      {/* Signal Popup */}
      {selectedSignal && (
        <Popup
          longitude={selectedSignal.longitude}
          latitude={selectedSignal.latitude}
          anchor="bottom"
          onClose={() => setSelectedSignal(null)}
          offset={20}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
              🚦 {selectedSignal.locationName}
            </div>
            <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 4 }}>
              {selectedSignal.latitude.toFixed(4)}, {selectedSignal.longitude.toFixed(4)}
            </div>
            <span className={`signal-status-badge ${selectedSignal.status}`}>
              {selectedSignal.status}
            </span>
            {selectedSignal.manualOverride && (
              <span style={{ marginLeft: 6, fontSize: 10, color: '#fb923c' }}>⚙ Override</span>
            )}
          </div>
        </Popup>
      )}

      {/* Ambulance Marker */}
      {displayPos && (
        <Marker
          longitude={displayPos.lng}
          latitude={displayPos.lat}
          anchor="center"
          onClick={() => { setShowAmbulancePopup(true); setSelectedSignal(null) }}
        >
          <AmbulanceMarker />
        </Marker>
      )}

      {/* Ambulance Popup */}
      {showAmbulancePopup && displayPos && ambulance && (
        <Popup
          longitude={displayPos.lng}
          latitude={displayPos.lat}
          anchor="bottom"
          onClose={() => setShowAmbulancePopup(false)}
          offset={28}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
              🚑 {ambulance.vehicleNumber || 'Ambulance'}
            </div>
            <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 4 }}>
              {ambulance.latitude.toFixed(5)}, {ambulance.longitude.toFixed(5)}
            </div>
            <span style={{
              padding: '3px 8px', borderRadius: 6, fontSize: 10,
              fontWeight: 700, background: 'rgba(79,172,254,0.15)',
              color: '#4facfe', border: '1px solid rgba(79,172,254,0.3)'
            }}>{ambulance.status}</span>
          </div>
        </Popup>
      )}
    </Map>
  )
}
