import { useState, useRef, useEffect } from 'react'
import MapView from './components/MapView'
import Sidebar from './components/Sidebar'
import AdminPanel from './components/AdminPanel'
import Notifications from './components/Notifications'
import { useWebSocket } from './hooks/useWebSocket'
import { ambulanceApi } from './services/api'

// Simulation route: ambulance moves along these waypoints around Bangalore
const SIMULATION_ROUTE = [
  { lat: 12.9763, lng: 77.5929 }, // Cubbon Park (start)
  { lat: 12.9740, lng: 77.5946 }, // MG Road
  { lat: 12.9741, lng: 77.6001 }, // Near Brigade Rd
  { lat: 12.9741, lng: 77.6101 }, // Brigade Road Junction
  { lat: 12.9720, lng: 77.6101 }, // Moving south
  { lat: 12.9700, lng: 77.6000 }, // Mid point
  { lat: 12.9698, lng: 77.5800 }, // West
  { lat: 12.9763, lng: 77.5929 }, // Back to start
]

export default function App() {
  const { signals, ambulance, connected, lastEvent, refresh } = useWebSocket()
  const [activeTab, setActiveTab] = useState('monitor') // 'monitor' | 'admin'
  const [simulating, setSimulating] = useState(false)
  const simRef = useRef(null)
  const waypointRef = useRef(0)

  const runSimulation = () => {
    if (!ambulance) return
    const ambulanceId = ambulance.id || 1

    const tick = async () => {
      const waypoint = SIMULATION_ROUTE[waypointRef.current % SIMULATION_ROUTE.length]
      try {
        await ambulanceApi.updateLocation(ambulanceId, waypoint.lat, waypoint.lng)
      } catch (e) {
        console.error('[Sim] Error:', e)
      }
      waypointRef.current += 1
    }

    tick() // immediate first tick
    simRef.current = setInterval(tick, 2500)
    setSimulating(true)
  }

  const stopSimulation = () => {
    clearInterval(simRef.current)
    setSimulating(false)
  }

  useEffect(() => () => clearInterval(simRef.current), [])

  const greenCount  = signals.filter(s => s.status === 'GREEN').length
  const yellowCount = signals.filter(s => s.status === 'YELLOW').length
  const redCount    = signals.filter(s => s.status === 'RED').length

  return (
    <div className="app-layout">
      {/* ─── Map Section ─── */}
      <div className="map-section">
        <MapView signals={signals} ambulance={ambulance} />

        {/* Map Top Bar */}
        <div className="map-top-bar">
          <div className="map-title-badge">
            <span style={{ fontSize: 20 }}>🚑</span>
            <div>
              <div className="map-title">Smart Traffic Clearance</div>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Ambulance Priority System</div>
            </div>
          </div>

          <div className="map-stats-bar">
            <div className="map-stat green-stat">
              <div className="stat-value">{greenCount}</div>
              <div className="stat-label">Green</div>
            </div>
            <div className="map-stat yellow-stat">
              <div className="stat-value">{yellowCount}</div>
              <div className="stat-label">Yellow</div>
            </div>
            <div className="map-stat red-stat">
              <div className="stat-value">{redCount}</div>
              <div className="stat-label">Red</div>
            </div>
          </div>
        </div>

        {/* Notifications overlay */}
        <Notifications ambulance={ambulance} signals={signals} lastEvent={lastEvent} />
      </div>

      {/* ─── Sidebar Section ─── */}
      <div className="sidebar-section">
        {/* Header */}
        <div className="sidebar-header">
          <h1>🚦 Traffic Control Dashboard</h1>
          <div className="subtitle">Bangalore Metropolitan Area</div>
          <div className={`status-badge ${connected ? 'live' : 'disconnected'}`}>
            {connected ? 'Live WebSocket' : 'Disconnected'}
          </div>
        </div>

        {/* Tabs */}
        <div className="sidebar-tabs">
          <button
            className={`tab-btn ${activeTab === 'monitor' ? 'active' : ''}`}
            onClick={() => setActiveTab('monitor')}
          >
            📊 Monitor
          </button>
          <button
            className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            ⚙️ Admin
          </button>
        </div>

        {/* Tab Content */}
        <div className="sidebar-content">
          {activeTab === 'monitor'
            ? <Sidebar signals={signals} ambulance={ambulance} />
            : <AdminPanel signals={signals} onUpdate={refresh} />
          }
        </div>

        {/* Simulate Button */}
        <div className="simulate-section">
          <button
            className={`simulate-btn ${simulating ? 'stop' : ''}`}
            onClick={simulating ? stopSimulation : runSimulation}
          >
            {simulating ? '⏹ Stop Simulation' : '▶ Simulate Ambulance Route'}
          </button>
        </div>
      </div>
    </div>
  )
}
