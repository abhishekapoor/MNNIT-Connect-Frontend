import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth, AuthProvider } from './context/AuthContext'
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
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard'
import ResetPasswordPage from '@/pages/auth/ResetPassword'
import { Toaster } from '@/components/ui/toaster'

function getHomePathForRole(role) {
  if (role === 'ADMIN') return '/admin/super'
  return '/app/dashboard'
}

// Protected Route Component
function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground">
        Loading session...
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={getHomePathForRole(user?.role)} replace />
  }

  return children
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          {/* Student Dashboard Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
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
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="students" replace />} />
            <Route path="super" element={<Navigate to="/admin/students" replace />} />
            <Route path="students" element={<SuperAdminDashboard activeModule="users" />} />
            <Route path="clubs" element={<SuperAdminDashboard activeModule="clubs" />} />
            <Route path="resources" element={<SuperAdminDashboard activeModule="resources" />} />
            <Route path="timetable" element={<SuperAdminDashboard activeModule="timetable" />} />

          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </AuthProvider>
  )
}

export default App
