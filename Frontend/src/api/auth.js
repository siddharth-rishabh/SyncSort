import { API_BASE_URL } from './axiosClient'

// Full browser redirect (not an XHR call) — Google needs to own the consent screen.
export const startGoogleLogin = () => {
  window.location.href = `${API_BASE_URL}/auth/google`
}
