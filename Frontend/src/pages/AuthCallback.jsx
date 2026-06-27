import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import LoadingState from '../components/common/LoadingState.jsx'
import ErrorState from '../components/common/ErrorState.jsx'

// Lands here after Google -> backend redirect. Expects the backend to
// forward to FRONTEND_URL/auth/callback?token=...&name=...&email=...&picture=...
// See the backend review notes (issue B1) — the callback currently
// responds with raw JSON instead of redirecting here, so this page
// will not receive a token until that's fixed.
export default function AuthCallback() {
  const [searchParams] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState(null)
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true

    const token = searchParams.get('token')
    const errorParam = searchParams.get('error')

    if (errorParam) {
      setError('Google sign-in was cancelled or failed. Please try again.')
      return
    }

    if (!token) {
      setError('No token was returned from sign-in. Please try again.')
      return
    }

    const user = {
      name: searchParams.get('name') || '',
      email: searchParams.get('email') || '',
      picture: searchParams.get('picture') || '',
    }

    login(token, user)
    navigate('/dashboard', { replace: true })
  }, [searchParams, login, navigate])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-4">
        <ErrorState message={error} onRetry={() => navigate('/login', { replace: true })} />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <LoadingState label="Signing you in" />
    </div>
  )
}
