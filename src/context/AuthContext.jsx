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

    if (!response.ok) {
      throw new Error('Invalid username or password')
    }

    const data = await response.json()
    localStorage.setItem('token', data.token)
    localStorage.setItem('loggedUser', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const register = async (username, password) => {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(errorData.message || 'Register failed')
  }

  return await response.json()
}

  const logout = () => {
    localStorage.removeItem('loggedUser')
    localStorage.removeItem('token')
    setUser(null)
  }

  useEffect(() => {
  if (!user) return

  let timeoutId

  const resetTimer = () => {
    clearTimeout(timeoutId)

    timeoutId = setTimeout(() => {
      logout()
      window.location.href = '/login'
    }, 1 * 60 * 1000) // 1 minute for demo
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
    <AuthContext.Provider value={{ user, login, register, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}