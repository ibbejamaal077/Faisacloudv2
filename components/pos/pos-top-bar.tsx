import React from "react"
import type { User } from "@/lib/auth"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Store, CheckCircle, LogOut, MoreVertical } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"

interface PosTopBarProps {
  leftContent: React.ReactNode;
  rightContent?: React.ReactNode;
  user?: User | null;
}

export function PosTopBar({ leftContent, rightContent, user }: PosTopBarProps) {
  const { logout } = useAuth()

  // Helper function to get user initials
  const getInitials = (name?: string) => {
    if (!name) return "U"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  // Helper function to get role color
  const getRoleColor = (role?: string) => {
    switch (role) {
      case "admin":
        return "bg-red-500"
      case "manager":
        return "bg-blue-500"
      case "cashier":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="flex items-center justify-between px-6 py-4 border-b bg-white rounded-lg shadow-sm mx-6 mt-6">
      <div className="flex items-center gap-3 overflow-x-auto">
        {leftContent}
      </div>
      <div className="flex items-center gap-4">
        {rightContent}
        {user && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2 text-gray-700 hover:bg-sidebar-accent"
              >
                <div className={`w-8 h-8 rounded-full ${getRoleColor(user.role)} flex items-center justify-center text-white font-bold text-sm`}>
                  {getInitials(user.name)}
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium">{user.name}</div>
                  <div className="text-xs text-gray-500 capitalize">{user.role}</div>
                </div>
                <MoreVertical className="h-4 w-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent side="bottom" align="end" className="w-64 p-2">
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-sidebar-accent cursor-pointer">
                  <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center text-black text-sm">
                    U
                  </div>
                  <div className="flex flex-col items-start">
                    <p className="text-sm font-medium">Untitled UI</p>
                    <p className="text-xs text-gray-500">hello@untitledui.com</p>
                  </div>
                  <CheckCircle className="ml-auto h-4 w-4 text-green-500" />
                </div>
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-sidebar-accent cursor-pointer">
                  <div className="h-8 w-8 rounded-full bg-green-300 flex items-center justify-center text-black text-sm">
                    S
                  </div>
                  <div className="flex flex-col items-start">
                    <p className="text-sm font-medium">Sisyphus Ventures</p>
                    <p className="text-xs text-gray-500">admin@sisyphus.com</p>
                  </div>
                </div>
                <Button variant="ghost" className="w-full justify-start gap-3 hover:bg-sidebar-accent">
                  <Store className="h-4 w-4" />
                  <span>Create new store</span>
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    console.log("Topbar: Logout button clicked")
                    logout()
                  }}
                  className="w-full justify-start gap-3 text-gray-700 hover:bg-sidebar-accent"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>
    </div>
  )
}