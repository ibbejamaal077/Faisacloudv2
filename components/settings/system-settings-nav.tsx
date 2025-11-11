"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Settings,
  Hash,
  DollarSign,
  CreditCard,
  User,
  Package,
  Users,
  Utensils,
  Printer,
  Database,
  Code,
} from "lucide-react"

const systemNavigation = [
  { name: "General", href: "/settings?tab=system&subtab=general", icon: Settings },
  { name: "Numbering", href: "/settings?tab=system&subtab=numbering", icon: Hash },
  { name: "Sales", href: "/settings?tab=system&subtab=sales", icon: DollarSign },
  { name: "Payments", href: "/settings?tab=system&subtab=payments", icon: CreditCard },
  { name: "My Ewity", href: "/settings?tab=system&subtab=my-ewity", icon: User },
  { name: "Product", href: "/settings?tab=system&subtab=product", icon: Package },
  { name: "Customer", href: "/settings?tab=system&subtab=customer", icon: Users },
  { name: "Transfer", href: "/settings?tab=system&subtab=transfer", icon: Package },
  { name: "Purchases", href: "/settings?tab=system&subtab=purchases", icon: Package },
  { name: "Restaurant", href: "/settings?tab=system&subtab=restaurant", icon: Utensils },
  { name: "Inventory", href: "/settings?tab=system&subtab=inventory", icon: Package },
  { name: "Discounts", href: "/settings?tab=system&subtab=discounts", icon: DollarSign },
  { name: "Service Fees", href: "/settings?tab=system&subtab=service-fees", icon: DollarSign },
  { name: "Printing", href: "/settings?tab=system&subtab=printing", icon: Printer },
  { name: "Local Data", href: "/settings?tab=system&subtab=local-data", icon: Database },
  { name: "Developers", href: "/settings?tab=system&subtab=developers", icon: Code },
]

interface SystemSettingsNavProps {
  activeSubtab: string | null
  onSubtabChange: (subtab: string) => void
}

export function SystemSettingsNav({ activeSubtab, onSubtabChange }: SystemSettingsNavProps) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col space-y-1 p-4 border-r bg-muted/40">
      {systemNavigation.map((item) => (
        <Link
          key={item.name}
          href={item.href}
          onClick={() => onSubtabChange(item.href.split("=")[2])}
        >
          <Button
            variant={activeSubtab === item.href.split("=")[2] ? "secondary" : "ghost"}
            className="w-full justify-start gap-2"
          >
            <item.icon className="h-4 w-4" />
            <span>{item.name}</span>
          </Button>
        </Link>
      ))}
    </div>
  )
}