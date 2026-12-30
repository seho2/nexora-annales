import axios from 'axios'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://nexora-annales-api.vercel.app/api'

const api = axios.create({ baseURL: API_URL, timeout: 20000 })

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete api.defaults.headers.common.Authorization
}

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
}

export const examAPI = {
  getAll: (params) => api.get('/exams', { params }),
  getMeta: () => api.get('/exams/meta'),
  getById: (id) => api.get(`/exams/${id}`),
}

export const quizAPI = {
  submit: (data) => api.post('/quizzes/submit', data),
}

export const statsAPI = {
  getMine: () => api.get('/stats/me'),
}

export default api
