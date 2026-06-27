import { LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'

export default function Topbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const initials = (user?.name || user?.email || '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="flex items-center justify-between border-b border-ink/10 bg-paper/80 backdrop-blur px-5 md:px-8 py-4 sticky top-0 z-30">
      <div className="md:hidden flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-sm border-2 border-ink/70 -rotate-3">
          <span className="font-display text-xs font-bold">S</span>
        </div>
        <p className="font-display font-semibold">SyncSort</p>
      </div>
      <div className="hidden md:block" />

      <div className="flex items-center gap-3">
        {user?.picture ? (
          <img src={user.picture} alt="" className="h-8 w-8 rounded-full border border-ink/10 object-cover" />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stamp-blue/10 font-mono text-xs font-semibold text-stamp-blue">
            {initials}
          </div>
        )}
        <div className="hidden sm:block leading-tight">
          <p className="text-sm font-medium text-ink">{user?.name || 'Account'}</p>
          <p className="text-xs text-ink/45">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          title="Log out"
          className="ml-1 flex h-9 w-9 items-center justify-center rounded-md text-ink/50 hover:bg-ink/5 hover:text-stamp-red transition-colors"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  )
}
