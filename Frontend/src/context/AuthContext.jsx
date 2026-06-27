import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('syncsort_token'))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('syncsort_user')
    try {
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const login = useCallback((newToken, newUser) => {
    localStorage.setItem('syncsort_token', newToken)
    if (newUser) {
      localStorage.setItem('syncsort_user', JSON.stringify(newUser))
    }
    setToken(newToken)
    setUser(newUser || null)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('syncsort_token')
    localStorage.removeItem('syncsort_user')
    setToken(null)
    setUser(null)
  }, [])

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
