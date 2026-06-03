"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { University } from "./db"

interface User {
  id: string
  email: string
  name: string
  role: "admin" | "student" | "staff"
  universityId: string | null
  isActive: boolean
  createdAt: string
  permissions: string[]
}

interface AuthContextType {
  user: User | null
  university: University | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshProfile: () => Promise<void>
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [university, setUniversity] = useState<University | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshProfile = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return

      const response = await fetch("/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        const profileData = await response.json()
        const userWithPermissions = {
          ...profileData,
          permissions: profileData.permissions || [],
        }
        setUser(userWithPermissions)
        localStorage.setItem("user", JSON.stringify(userWithPermissions))
      }
    } catch (error) {
      console.error("Failed to refresh profile:", error)
    }
  }

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("user")
    const storedUniversity = localStorage.getItem("university")

    if (storedUser) {
      const userData = JSON.parse(storedUser)
      setUser(userData)
      // Refresh profile to get latest permissions
      refreshProfile()
    }
    if (storedUniversity) {
      setUniversity(JSON.parse(storedUniversity))
    }

    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || "Login failed")
    }

    const data = await response.json()
    const userWithPermissions = {
      ...data.user,
      permissions: data.user.permissions || [],
    }

    setUser(userWithPermissions)
    setUniversity(data.university)

    // Store token for API requests
    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(userWithPermissions))
    if (data.university) {
      localStorage.setItem("university", JSON.stringify(data.university))
    }
  }

  const logout = () => {
    setUser(null)
    setUniversity(null)
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    localStorage.removeItem("university")
  }

  return <AuthContext.Provider value={{ user, university, login, logout, refreshProfile, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
