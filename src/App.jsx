import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardLayout from './pages/app/DashboardLayout'
import Dashboard from './pages/app/Dashboard'
import Clubs from './pages/app/Clubs'
import Events from './pages/app/Events'
import Resources from './pages/app/Resources'
import Timetable from './pages/app/Timetable'
import LostAndFound from './pages/app/LostAndFound'
import Profile from './pages/app/Profile'
import AdminLayout from './pages/admin/AdminLayout'
import ClubAdminDashboard from './pages/admin/ClubAdminDashboard'
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard'
import { Toaster } from '@/components/ui/toaster'
import { AuthProvider } from './context/AuthContext'

function getHomePathForRole(role) {
  if (role === 'ADMIN') return '/admin/super'
  if (role === 'CLUB_ADMIN') return '/admin/club'
  return '/app/dashboard'
}

// Protected Route Component
function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={getHomePathForRole(user?.role)} replace />
  }

  return children
}

function AdminIndexRedirect() {
  const { user } = useAuth()
  return <Navigate to={getHomePathForRole(user?.role)} replace />
}

function App() {
  return (
    <>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Student Dashboard Routes */}
            <Route path="/app" element={
              <ProtectedRoute requiredRole="STUDENT">
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="clubs" element={<Clubs />} />
              <Route path="clubs/:id" element={<Clubs />} />
              <Route path="events" element={<Events />} />
              <Route path="resources" element={<Resources />} />
              <Route path="timetable" element={<Timetable />} />
              <Route path="lost-and-found" element={<LostAndFound />} />
              <Route path="profile" element={<Profile />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminIndexRedirect />} />
              <Route path="club" element={
                <ProtectedRoute requiredRole="CLUB_ADMIN">
                  <ClubAdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="SuperAdminDashboard" element={
                <ProtectedRoute requiredRole="ADMIN">
                  <SuperAdminDashboard />
                </ProtectedRoute>
              } />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </AuthProvider>
    </>
  )
}

export default App
