"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRouter, useSegments } from "expo-router"
import api from "@/service/api"

interface User {
  id: string
  name: string
  email: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const segments = useSegments()

  useEffect(() => {
    loadUser()
  }, [])

  useEffect(() => {
    const inAuthGroup = segments[0] === "(auth)"

    if (!loading) {
      if (!user && !inAuthGroup) {
        router.replace("/(auth)/login")
      } else if (user && inAuthGroup) {
        router.replace("/(tabs)")
      }
    }
  }, [user, loading, segments])

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem("token")
      if (token) {
        const response = await api.get("/auth/me")
        const data = response.data as { user: User }
        setUser(data.user)
      }
    } catch (error) {
      await AsyncStorage.removeItem("token")
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    const response = await api.post<{ token: string; user: User }>("/auth/login", { email, password })
    const { token, user } = response.data
    await AsyncStorage.setItem("token", token)
    setUser(user)
  }

  const register = async (name: string, email: string, password: string) => {
    const response = await api.post<{ token: string; user: User }>("/auth/register", { name, email, password })
    const { token, user } = response.data
    await AsyncStorage.setItem("token", token)
    setUser(user)
  }

  const logout = async () => {
    await AsyncStorage.removeItem("token")
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
