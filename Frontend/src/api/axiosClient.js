import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
})

// Attach the JWT to every request automatically
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('syncsort_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// If the backend says the session is no longer valid, clear it and
// send the person back to login instead of leaving them on a broken page.
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('syncsort_token')
      localStorage.removeItem('syncsort_user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default axiosClient
