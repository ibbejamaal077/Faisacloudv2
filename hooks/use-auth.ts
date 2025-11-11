"use client"

import { useState, useEffect } from "react"
import type { User } from "@/lib/auth"

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
  })

  useEffect(() => {
    const token = localStorage.getItem("pos_token")
    console.log("useAuth: Checking token:", token ? "Token exists" : "No token")

    if (token) {
      // Verify token with server
      fetch("/api/auth/verify", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          console.log("useAuth: Verify response status:", res.status)
          return res.json()
        })
        .then((data) => {
          console.log("useAuth: Verify response data:", data)
          if (data.user) {
            console.log("useAuth: User authenticated:", data.user.name, data.user.role)
            setAuthState({ user: data.user, token, isLoading: false })
          } else {
            console.log("useAuth: No user data, removing token")
            localStorage.removeItem("pos_token")
            setAuthState({ user: null, token: null, isLoading: false })
          }
        })
        .catch((error) => {
          console.error("useAuth: Error verifying token:", error)
          localStorage.removeItem("pos_token")
          setAuthState({ user: null, token: null, isLoading: false })
        })
    } else {
      console.log("useAuth: No token found")
      setAuthState({ user: null, token: null, isLoading: false })
    }
  }, [])

  const logout = async () => {
    try {
      const token = authState.token

      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        })

        localStorage.removeItem("pos_token")
      }

      setAuthState({ user: null, token: null, isLoading: false })
    } catch (error) {
      // Still clear the local state even if API call fails
      localStorage.removeItem("pos_token")
      setAuthState({ user: null, token: null, isLoading: false })
    }
  }

  return {
    ...authState,
    logout,
    isAuthenticated: !!authState.user,
  }
}
