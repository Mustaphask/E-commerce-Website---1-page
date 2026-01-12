'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { apiFetch } from '@/lib/api'
import type { User, AuthResponse } from '@/types'

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  register: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loadUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load token from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('auth_token')
      if (storedToken) {
        setToken(storedToken)
      }
    }
  }, [])

  // Load user when token is available
  useEffect(() => {
    if (token) {
      loadUser().finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [token])

  const register = async (name: string, email: string, password: string, mobile: string) => {
    try {
      // Validate required fields
      if (!name || !mobile || !password) {
        throw new Error('Name, mobile, and password are required')
      }

      const data = await apiFetch<AuthResponse>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ 
          name: name.trim(), 
          email: email?.trim() || undefined, 
          password: password,
          mobile: mobile.trim(), // Mobile is required
        }),
      })
      
      if (data.token && data.user) {
        setToken(data.token)
        setUser(data.user)
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', data.token)
        }
      } else {
        throw new Error('Invalid response from server')
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Registration failed')
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const data = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      
      if (data.token && data.user) {
        setToken(data.token)
        setUser(data.user)
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', data.token)
        }
      } else {
        throw new Error('Invalid response from server')
      }
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Login failed')
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token')
    }
  }

  const loadUser = async () => {
    if (!token) {
      setUser(null)
      return
    }

    try {
      const response = await apiFetch<{ user: User }>('/auth/me', {
        method: 'GET',
        requireAuth: true,
      })
      // Extract user from response object
      if (response && response.user) {
        setUser(response.user)
      } else {
        throw new Error('Invalid user data received')
      }
    } catch (error) {
      // If loading user fails, clear token (might be invalid)
      console.error('Failed to load user:', error)
      setToken(null)
      setUser(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token')
      }
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        register,
        login,
        logout,
        loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
