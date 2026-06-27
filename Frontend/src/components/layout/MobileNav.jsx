import { NavLink } from 'react-router-dom'
import { LayoutGrid, Users, Trash2 } from 'lucide-react'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/senders', label: 'Senders', icon: Users },
  { to: '/cleanup', label: 'Cleanup', icon: Trash2 },
]

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 flex border-t border-ink/10 bg-paper/95 backdrop-blur">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
              isActive ? 'text-stamp-blue' : 'text-ink/50'
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
