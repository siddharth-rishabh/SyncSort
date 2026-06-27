import Sidebar from './Sidebar.jsx'
import Topbar from './Topbar.jsx'
import MobileNav from './MobileNav.jsx'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex bg-paper text-ink font-body">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 px-5 md:px-8 py-6 md:py-8 pb-20 md:pb-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
      <MobileNav />
    </div>
  )
}
