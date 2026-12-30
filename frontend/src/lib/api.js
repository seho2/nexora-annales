import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

const api = axios.create({ baseURL: API_URL })

if (typeof window !== 'undefined') {
  const token = window.localStorage.getItem('nexora_token')
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`
}

export function setAuthToken(token) {
  if (typeof window === 'undefined') return
  if (token) {
    window.localStorage.setItem('nexora_token', token)
    api.defaults.headers.common.Authorization = `Bearer ${token}`
  } else {
    window.localStorage.removeItem('nexora_token')
    delete api.defaults.headers.common.Authorization
  }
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
  create: (data) => api.post('/exams', data),
  update: (id, data) => api.put(`/exams/${id}`, data),
  delete: (id) => api.delete(`/exams/${id}`),
}

export const quizAPI = {
  getByExam: (examId) => api.get('/quizzes', { params: { examId } }),
  getFullByExam: (examId) => api.get('/quizzes/full', { params: { examId } }),
  create: (data) => api.post('/quizzes', data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  delete: (id) => api.delete(`/quizzes/${id}`),
  submit: (data) => api.post('/quizzes/submit', data),
}

export const chapterAPI = {
  getAll: (params) => api.get('/chapters', { params }),
  create: (data) => api.post('/chapters', data),
}

export const statsAPI = {
  getMine: () => api.get('/stats/me'),
  getTeacher: () => api.get('/stats/teacher'),
  getUser: (userId) => api.get(`/stats/user/${userId}`),
}

export const userAPI = {
  getAll: () => api.get('/users'),
  me: () => api.get('/users/me'),
  updateProgress: (data) => api.patch('/users/progress', data),
}

export default api
