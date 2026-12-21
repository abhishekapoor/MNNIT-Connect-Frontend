import { createContext, useState, useContext, useEffect } from 'react'
import api from '@/services/api'

const AuthContext = createContext(null)

const readStoredUser = () => {
  const storedUser = localStorage.getItem('user')
  const token = localStorage.getItem('token')
  if (!storedUser || !token) {
    if (storedUser && !token) {
      localStorage.removeItem('user')
    }
    return null
  }
  try {
    const parsed = JSON.parse(storedUser)
    return { ...parsed, token: parsed.token || token }
  } catch (err) {
    console.error('Error parsing stored user:', err)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [adminData, setAdminData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setAdminData(null)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
    window.addEventListener('auth:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized)
  }, [])

  // Login function - calls backend
  const login = async (email, password) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      }, {
        withCredentials: true,
      })

      const { token, user } = response.data
      
      const userData = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        token: token,
        clubId: user.clubId || null,
      }

      // Store token in localStorage for API requests
      localStorage.setItem('token', token)
      setUser(userData)
      setAdminData(response.data)
      localStorage.setItem('user', JSON.stringify(userData))
      return userData
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Login failed'
      setError(errorMsg)
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Fetch admin/user details from backend
  const fetchAdminDetails = async (token) => {
    try {
      const response = await api.get('/auth/profile', {
        headers: { Authorization: `Bearer ${token}` },
      })
      setAdminData(response.data)
      return response.data
    } catch (err) {
      console.error('Error fetching admin details:', err)
      throw err
    }
  }

  // Fetch club data for club admin
  const fetchClubData = async (clubId, token) => {
    try {
      const response = await api.get(`/club/${clubId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      return response.data
    } catch (err) {
      console.error('Error fetching club data:', err)
      throw err
    }
  }

  // Logout function
  const logout = async () => {
    try {
      await api.post('/auth/logout', {}, {
        withCredentials: true,
      })
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setUser(null)
      setAdminData(null)
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      const response = await api.put('/auth/profile', updates, {
        withCredentials: true,
      })
      setAdminData(response.data)
      const updatedUserFromServer = response.data.user || {}
      setUser(prev => {
        const nextUser = {
          ...prev,
          name: updatedUserFromServer.name || response.data.name || prev?.name,
          regNo: updatedUserFromServer.regNo ?? prev?.regNo,
          course: updatedUserFromServer.course ?? prev?.course,
          branch: updatedUserFromServer.branch ?? prev?.branch,
          phoneNumber: updatedUserFromServer.phoneNumber ?? prev?.phoneNumber,
          bio: updatedUserFromServer.bio ?? prev?.bio,
          profileImage: updatedUserFromServer.profileImage ?? prev?.profileImage,
        }
        localStorage.setItem('user', JSON.stringify(nextUser))
        return nextUser
      })
      return response.data
    } catch (err) {
      console.error('Error updating profile:', err)
      throw err
    }
  }

  const value = {
    user,
    adminData,
    loading,
    error,
    login,
    logout,
    fetchAdminDetails,
    fetchClubData,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isClubAdmin: user?.role === 'CLUB_ADMIN',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export { AuthContext }

