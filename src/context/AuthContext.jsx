import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

const API_URL =
  import.meta.env.VITE_API_URL ||
  `https://${window.location.hostname}:${import.meta.env.VITE_API_PORT}/api`

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('loggedUser')
    const token = localStorage.getItem('token')
    
    if (!saved || !token) {
      localStorage.removeItem('loggedUser')
      localStorage.removeItem('token')
      return null
  }

    return JSON.parse(saved)
  })

  const login = async (username, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Invalid username or password')
  }

  if (data.token && data.user) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('loggedUser', JSON.stringify(data.user))
    setUser(data.user)
  }

  return data
}

const verifyLoginCode = async (username, code) => {
  const response = await fetch(`${API_URL}/auth/verify-login-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, code }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Invalid or expired login code')
  }

  if (data.token && data.user) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('loggedUser', JSON.stringify(data.user))
    setUser(data.user)
  }

  return data
}

const verifyAuthenticatorLogin = async (username, code, mfaToken) => {
  const response = await fetch(`${API_URL}/auth/verify-authenticator-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, code, mfaToken }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Invalid authenticator code')
  }

  localStorage.setItem('token', data.token)
  localStorage.setItem('loggedUser', JSON.stringify(data.user))
  setUser(data.user)

  return data.user
}

  const register = async (username, email, password) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || 'Register failed')
  }

  return await response.json()
}

const forgotPassword = async (identifier) => {
  const isEmail = identifier.includes('@')

  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      isEmail
        ? { email: identifier }
        : { username: identifier }
    ),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Failed to generate reset code')
  }

  return data
}

const resetPassword = async (identifier, code, newPassword) => {
  const isEmail = identifier.includes('@')

  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(
      isEmail
        ? { email: identifier, code, newPassword }
        : { username: identifier, code, newPassword }
    ),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Failed to reset password')
  }

  return data
}

  const logout = async () => {
  const token = localStorage.getItem('token')

  try {
    if (token) {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    }
  } catch (err) {
    console.error('Logout failed:', err.message)
  }

  localStorage.removeItem('loggedUser')
  localStorage.removeItem('token')
  setUser(null)
}

  useEffect(() => {
  if (!user) return

  let timeoutId

  const resetTimer = () => {
    clearTimeout(timeoutId)

    timeoutId = setTimeout(async() => {
      await logout()
      window.location.href = '/login'
    }, 1 * 60 * 10000) // 1 minute for demo
  }

  window.addEventListener('mousemove', resetTimer)
  window.addEventListener('keydown', resetTimer)
  window.addEventListener('click', resetTimer)
  window.addEventListener('scroll', resetTimer)

  resetTimer()

  return () => {
    clearTimeout(timeoutId)
    window.removeEventListener('mousemove', resetTimer)
    window.removeEventListener('keydown', resetTimer)
    window.removeEventListener('click', resetTimer)
    window.removeEventListener('scroll', resetTimer)
  }
}, [user])

  const hasPermission = (permission) => {
    return user?.permissions?.includes(permission)
  }

  return (
    <AuthContext.Provider value={{ user, login, verifyLoginCode, verifyAuthenticatorLogin,register, logout, forgotPassword,resetPassword, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

