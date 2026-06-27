import { NavLink } from 'react-router-dom'
import { LayoutGrid, Users, Trash2, Mail, AlertCircle } from 'lucide-react'

const links = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutGrid,
  },

  {
    to: '/review',
    label: 'Review Queue',
    icon: AlertCircle,
  },

  {
    to: '/senders',
    label: 'Sender analysis',
    icon: Users,
  },

  {
    to: '/cleanup',
    label: 'Cleanup candidates',
    icon: Trash2,
  },
]

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-ink text-paper">
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-sm ">
          <img src='/logo2.png' alt='logo' />
        </div>
        <div>
          <p className="font-display text-lg font-semibold leading-none">SyncSort</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-paper/45">inbox control</p>
        </div>
      </div>

      <nav className="mt-2 flex-1 px-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-paper/10 text-paper' : 'text-paper/60 hover:bg-paper/5 hover:text-paper/90'
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-5 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/30">
        sorted, not deleted blindly
      </div>
    </aside>
  )
}
