import { useLocation, Link, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Calendar,
  Library,
  Clock,
  Search,
  GraduationCap,
  Bell,
  Settings,
  LogOut,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PlaceHolderImages } from '@/lib/placeholder-images'
import { useState, useEffect } from 'react'
import api from '@/services/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/hooks/use-toast'

const navItems = [
  { href: '/app/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/app/clubs', icon: Users, label: 'Clubs' },
  { href: '/app/events', icon: Calendar, label: 'Events' },
  { href: '/app/resources', icon: Library, label: 'Resources' },
  { href: '/app/timetable', icon: Clock, label: 'Timetable' },
  { href: '/app/lost-and-found', icon: Search, label: 'Lost and Found' },
]

export default function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout, updateProfile } = useAuth()
  const { toast } = useToast()
  const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [upcomingAlerts, setUpcomingAlerts] = useState([])
  const [savingProfile, setSavingProfile] = useState(false)
  const [userProfile, setUserProfile] = useState({
    name: user?.name || 'Student User',
    email: user?.email || '',
    registrationNumber: user?.regNo || '',
    role: user?.role || 'STUDENT',
    image: user?.profileImage || null
  })
  const [editMode, setEditMode] = useState(false)
  const [editData, setEditData] = useState({ ...userProfile })

  // Fetch user profile and upcoming alerts from backend
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await api.get('/auth/profile')
        const { user: profileUser } = response.data
        const profileData = {
          name: profileUser.name || '',
          email: profileUser.email || '',
          registrationNumber: profileUser.regNo || '',
          role: profileUser.role || 'STUDENT',
          image: profileUser.profileImage || null
        }
        setUserProfile(profileData)
        setEditData(profileData)
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }

    const fetchUpcomingAlerts = async () => {
      try {
        const res = await api.get('/event/upcoming')
        setUpcomingAlerts((res.data.events || []).slice(0, 5))
      } catch (error) {
        console.error('Error fetching notifications:', error)
      }
    }

    fetchUserProfile()
    fetchUpcomingAlerts()
  }, [])

  // Keep drawer header synced when AuthContext user updates (e.g., from Profile page)
  useEffect(() => {
    if (!user) return
    setUserProfile(prev => ({
      ...prev,
      name: user.name || prev.name,
      email: user.email || prev.email,
      registrationNumber: user.regNo || prev.registrationNumber,
      role: user.role || prev.role,
      image: user.profileImage ?? prev.image
    }))
  }, [user])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setEditData(prev => ({
          ...prev,
          image: reader.result
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true)
      await updateProfile({
        name: editData.name,
        regNo: editData.registrationNumber,
        profileImage: editData.image
      })
      setUserProfile(editData)
      setEditMode(false)
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' })
    } catch (err) {
      toast({
        title: 'Update failed',
        description: err.response?.data?.message || 'Could not save profile changes',
        variant: 'destructive'
      })
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:relative w-64 h-screen bg-background border-r transition-transform duration-300 z-50 md:z-auto ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-4 flex justify-center border-b">
          <Link to="/app/dashboard" className="flex items-center gap-2" title="MNNIT-Connect">
            <GraduationCap className="w-8 h-8 text-primary" />
            <span className="text-xl font-semibold">MNNIT-Connect</span>
          </Link>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t space-y-2">
          <Link
            to="/app/profile"
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-4 py-2 rounded-lg w-full transition-colors ${
              location.pathname === '/app/profile'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Profile & Settings</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 rounded-lg w-full text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="ml-auto flex items-center gap-4 relative">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full relative"
                onClick={() => {
                  setNotificationsOpen(prev => !prev)
                  setProfileOpen(false)
                }}
              >
                <Bell className="h-5 w-5" />
                {upcomingAlerts.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
                )}
                <span className="sr-only">Notifications</span>
              </Button>
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg border bg-background p-4 shadow-lg z-50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-sm">Upcoming Campus Events</h3>
                    <button onClick={() => setNotificationsOpen(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {upcomingAlerts.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No upcoming events right now.</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {upcomingAlerts.map(ev => (
                        <Link
                          key={ev._id}
                          to="/app/events"
                          onClick={() => setNotificationsOpen(false)}
                          className="block rounded-md p-2 hover:bg-muted transition-colors"
                        >
                          <p className="text-sm font-medium">{ev.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(ev.eventDate).toLocaleDateString()} • {ev.venue}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setProfileOpen(!profileOpen)
                setNotificationsOpen(false)
              }}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <Avatar className="h-9 w-9">
                {userProfile.image ? (
                  <AvatarImage
                    src={userProfile.image}
                    alt={userProfile.name}
                  />
                ) : userAvatar ? (
                  <AvatarImage
                    src={userAvatar.imageUrl}
                    alt={userAvatar.description}
                  />
                ) : null}
                <AvatarFallback>{userProfile.name.charAt(0)}</AvatarFallback>
              </Avatar>
            </button>
          </div>
        </header>

        {/* User Profile Sidebar */}
        {profileOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setProfileOpen(false)} />
        )}
        <div className={`fixed md:absolute right-0 top-14 md:top-14 w-80 max-h-screen bg-background border-l shadow-lg transition-transform ${
          profileOpen ? 'translate-x-0' : 'translate-x-full'
        } z-40 md:z-30 overflow-y-auto`}>
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Profile</h2>
              <button
                onClick={() => setProfileOpen(false)}
                className="p-2 hover:bg-muted rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editMode ? (
              <div className="space-y-4">
                <div className="text-center">
                  <Avatar className="h-24 w-24 mx-auto mb-4">
                    {editData.image ? (
                      <AvatarImage src={editData.image} alt={editData.name} />
                    ) : null}
                    <AvatarFallback>{editData.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <label className="text-sm text-primary cursor-pointer hover:underline">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    Change Image
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <input
                    type="email"
                    value={editData.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-muted text-muted-foreground cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Registration Number</label>
                  <input
                    type="text"
                    value={editData.registrationNumber}
                    onChange={(e) => setEditData(prev => ({ ...prev, registrationNumber: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Role</label>
                  <input
                    type="text"
                    value={editData.role}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-muted text-muted-foreground cursor-not-allowed"
                  />
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleSaveProfile} disabled={savingProfile} className="flex-1">
                    {savingProfile ? 'Saving...' : 'Save'}
                  </Button>
                  <Button onClick={() => {
                    setEditMode(false)
                    setEditData({ ...userProfile })
                  }} variant="outline" className="flex-1">Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <Avatar className="h-24 w-24 mx-auto mb-4">
                    {userProfile.image ? (
                      <AvatarImage src={userProfile.image} alt={userProfile.name} />
                    ) : userAvatar ? (
                      <AvatarImage src={userAvatar.imageUrl} alt={userAvatar.description} />
                    ) : null}
                    <AvatarFallback>{userProfile.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>

                <div className="space-y-3 border-t pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Name</p>
                    <p className="font-semibold">{userProfile.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm">{userProfile.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Registration Number</p>
                    <p className="text-sm">{userProfile.registrationNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Role</p>
                    <p className="text-sm">{userProfile.role}</p>
                  </div>
                </div>

                <Button onClick={() => setEditMode(true)} variant="outline" className="w-full">
                  Edit Profile
                </Button>

                <Button onClick={handleLogout} variant="destructive" className="w-full flex items-center gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:px-6 sm:py-4">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
