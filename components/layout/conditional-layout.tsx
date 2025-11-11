"use client"

import type React from "react"
import { usePathname } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Loader2 } from "lucide-react"

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  const { isLoading } = useAuth()

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  // Show main app layout with sidebar on all routes except root
  if (pathname !== "/") {
    return (
      <div className="flex h-screen bg-background overflow-hidden">
        <div className="flex-shrink-0">
          <Sidebar />
        </div>
        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    )
  }

  // Root path (e.g., landing/login) without sidebar
  return <>{children}</>
}
