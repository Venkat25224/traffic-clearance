import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Interceptor for logging errors
api.interceptors.response.use(
  res => res,
  err => {
    console.error('[API Error]', err.response?.data || err.message)
    return Promise.reject(err)
  }
)

export const signalApi = {
  getAll: ()               => api.get('/signals').then(r => r.data),
  create: (signal)         => api.post('/signals', signal).then(r => r.data),
  update: (id, payload)    => api.put(`/signals/${id}`, payload).then(r => r.data),
  clearOverride: (id)      => api.delete(`/signals/${id}/override`).then(r => r.data),
}

export const ambulanceApi = {
  getAll: ()               => api.get('/ambulance').then(r => r.data),
  getById: (id)            => api.get(`/ambulance/${id}`).then(r => r.data),
  updateLocation: (id, lat, lng) =>
    api.post(`/ambulance/${id}/update-location`, { latitude: lat, longitude: lng }).then(r => r.data),
}
