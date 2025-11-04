import { createContext, useContext, useReducer, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../services/api'
import { getStoredAuth, setStoredAuth, removeStoredAuth } from '../utils/auth'

const AuthContext = createContext()

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
}

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null
      }
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null
      }
    case 'AUTH_ERROR':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload
      }
    case 'AUTH_LOGOUT':
      return {
        ...initialState,
        isLoading: false
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      }
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const navigate = useNavigate()

  // Initialize auth state from storage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedAuth = getStoredAuth()
        
        if (storedAuth?.token) {
          // Set token in API headers
          api.defaults.headers.common['Authorization'] = `Bearer ${storedAuth.token}`
          
          // Verify token with server
          const response = await api.get('/auth/profile')
          
          dispatch({
            type: 'AUTH_SUCCESS',
            payload: {
              user: response.data.data.admin,
              token: storedAuth.token
            }
          })
        } else {
          dispatch({ type: 'SET_LOADING', payload: false })
        }
      } catch (error) {
        console.error('Auth initialization error:', error)
        removeStoredAuth()
        dispatch({ type: 'AUTH_ERROR', payload: 'Session expired' })
      }
    }

    initAuth()
  }, [])

  const login = async (credentials) => {
    try {
      dispatch({ type: 'AUTH_START' })
      
      const response = await api.post('/auth/login', credentials)
      const { admin, token } = response.data.data
      
      // Store auth data
      setStoredAuth({ user: admin, token })
      
      // Set token in API headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user: admin, token }
      })
      
      toast.success('Login successful!')
      navigate('/dashboard')
      
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed'
      dispatch({ type: 'AUTH_ERROR', payload: message })
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear auth data
      removeStoredAuth()
      delete api.defaults.headers.common['Authorization']
      
      dispatch({ type: 'AUTH_LOGOUT' })
      toast.success('Logged out successfully')
      navigate('/login')
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData)
      const updatedUser = response.data.data.admin
      
      dispatch({ type: 'UPDATE_USER', payload: updatedUser })
      
      // Update stored auth data
      const storedAuth = getStoredAuth()
      if (storedAuth) {
        setStoredAuth({ ...storedAuth, user: updatedUser })
      }
      
      toast.success('Profile updated successfully!')
      return { success: true, user: updatedUser }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const changePassword = async (passwordData) => {
    try {
      await api.put('/auth/change-password', passwordData)
      toast.success('Password changed successfully!')
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password'
      toast.error(message)
      return { success: false, error: message }
    }
  }

  const refreshToken = async () => {
    try {
      const response = await api.post('/auth/refresh-token')
      const { admin, token } = response.data.data
      
      // Update stored auth data
      setStoredAuth({ user: admin, token })
      
      // Update API headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user: admin, token }
      })
      
      return { success: true }
    } catch (error) {
      console.error('Token refresh error:', error)
      logout()
      return { success: false }
    }
  }

  const value = {
    ...state,
    login,
    logout,
    updateProfile,
    changePassword,
    refreshToken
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
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}