const AUTH_STORAGE_KEY = 'admin_auth'

export const getStoredAuth = () => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error('Error parsing stored auth:', error)
    return null
  }
}

export const setStoredAuth = (authData) => {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData))
  } catch (error) {
    console.error('Error storing auth:', error)
  }
}

export const removeStoredAuth = () => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch (error) {
    console.error('Error removing stored auth:', error)
  }
}

export const hasPermission = (user, permission) => {
  if (!user || !user.permissions) return false
  if (user.role === 'super_admin') return true
  return user.permissions.includes(permission)
}

export const hasRole = (user, role) => {
  if (!user) return false
  if (role === 'super_admin') return user.role === 'super_admin'
  return ['admin', 'super_admin'].includes(user.role)
}