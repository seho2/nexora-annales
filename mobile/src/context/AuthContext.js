import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { authAPI, setAuthToken } from '../services/api'

const AuthContext = createContext(null)
const TOKEN_KEY = 'nexora_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restore = async () => {
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY)
        if (token) {
          setAuthToken(token)
          const res = await authAPI.me()
          setUser(res.data.user)
        }
      } catch {
        await AsyncStorage.removeItem(TOKEN_KEY)
        setAuthToken(null)
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    restore()
  }, [])

  const login = useCallback(async (token, userData) => {
    await AsyncStorage.setItem(TOKEN_KEY, token)
    setAuthToken(token)
    setUser(userData)
  }, [])

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY)
    setAuthToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider')
  return ctx
}
