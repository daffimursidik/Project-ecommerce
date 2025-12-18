import React, { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
  })

  useEffect(() => {
    if (token) api.setAuthToken(token)
  }, [token])

  const login = async (username, password) => {
    try {
      const res = await api.post('/auth/login', { username, password })
      const token = res.data?.token
      if (token) {
        setToken(token)
        api.setAuthToken(token)
        localStorage.setItem('token', token)
        // store minimal user info
        const userObj = { username }
        setUser(userObj)
        localStorage.setItem('user', JSON.stringify(userObj))
        return { success: true }
      }
    } catch (err) {
      // API login failed, check local users
      const localUsers = JSON.parse(localStorage.getItem('localUsers') || '[]')
      const localUser = localUsers.find(u => u.username === username && u.password === password)
      if (localUser) {
        // Simulate login for local user
        const token = 'local-' + localUser.id
        setToken(token)
        api.setAuthToken(token) // Optional, since API might not need it
        localStorage.setItem('token', token)
        const userObj = { username: localUser.username, id: localUser.id }
        setUser(userObj)
        localStorage.setItem('user', JSON.stringify(userObj))
        return { success: true }
      }
    }
    return { success: false }
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    api.setAuthToken(null)
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

export default AuthContext
