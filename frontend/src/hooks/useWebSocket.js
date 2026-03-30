import { useEffect, useRef, useState, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { signalApi, ambulanceApi } from '../services/api'

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws'

export function useWebSocket() {
  const [signals, setSignals]       = useState([])
  const [ambulance, setAmbulance]   = useState(null)
  const [connected, setConnected]   = useState(false)
  const [lastEvent, setLastEvent]   = useState(null)
  const clientRef                   = useRef(null)

  // Load initial state from REST
  const loadInitialData = useCallback(async () => {
    try {
      const [sigs, ambs] = await Promise.all([
        signalApi.getAll(),
        ambulanceApi.getAll(),
      ])
      setSignals(sigs)
      if (ambs.length > 0) setAmbulance(ambs[0])
    } catch (err) {
      console.error('[WS] Failed to load initial data:', err)
    }
  }, [])

  useEffect(() => {
    loadInitialData()

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true)
        console.log('[WS] Connected to STOMP broker')

        client.subscribe('/topic/updates', (message) => {
          try {
            const update = JSON.parse(message.body)
            if (update.signals) setSignals(update.signals)
            if (update.ambulance) setAmbulance(update.ambulance)
            setLastEvent({
              type: update.eventType,
              changedSignalId: update.changedSignalId,
              timestamp: Date.now(),
            })
          } catch (e) {
            console.error('[WS] Parse error:', e)
          }
        })
      },
      onDisconnect: () => {
        setConnected(false)
        console.log('[WS] Disconnected')
      },
      onStompError: (frame) => {
        console.error('[WS] STOMP error:', frame)
        setConnected(false)
      },
    })

    client.activate()
    clientRef.current = client

    return () => {
      client.deactivate()
    }
  }, [loadInitialData])

  const refresh = useCallback(loadInitialData, [loadInitialData])

  return { signals, ambulance, connected, lastEvent, refresh }
}
