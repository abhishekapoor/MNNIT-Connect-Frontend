import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  GraduationCap,
  Users,
  Shield,
  FileText,
  Calendar,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/context/AuthContext'

const ADMIN_NAV_ITEMS = [
  { to: '/admin/students', label: 'Students', Icon: Users },
  { to: '/admin/clubs', label: 'Clubs', Icon: Shield },
  { to: '/admin/resources', label: 'Study Resources', Icon: FileText },
  { to: '/admin/timetable', label: 'Timetable', Icon: Calendar },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const adminName = user?.name || 'Super Admin'
  const adminEmail = user?.email || ''
  const initials = adminName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={() => setSidebarOpen((prev) => !prev)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 bg-background border rounded-lg shadow-sm hover:bg-accent"
        aria-label="Toggle admin navigation"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation (Matches Student Layout) */}
      <aside
        className={`fixed md:sticky top-0 left-0 w-64 h-screen bg-background border-r flex flex-col justify-between transition-transform duration-300 z-50 md:z-auto shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-4 flex justify-center border-b">
            <Link to="/admin/students" className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-primary" />
              <span className="text-xl font-semibold">MNNIT-Connect</span>
            </Link>
          </div>

          {/* Admin Profile Pill */}
          <div className="p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full border-2 border-primary bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{adminName}</p>
                {adminEmail && (
                  <p className="text-xs text-muted-foreground truncate">{adminEmail}</p>
                )}
                <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0">
                  {user?.role || 'ADMIN'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Admin Modules Navigation */}
          <nav className="p-4 space-y-1.5" aria-label="Admin modules">
            <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Admin Modules
            </p>
            {ADMIN_NAV_ITEMS.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div className="p-4 border-t">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg w-full text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="p-4 pt-16 md:pt-8 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
