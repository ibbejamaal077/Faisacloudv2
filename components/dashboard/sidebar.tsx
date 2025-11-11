"use client"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FileText,
  Clock,
  Globe,
  Receipt,
  Activity,
  LifeBuoy,
  Store,
  CheckCircle,
  MoreVertical,
} from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    name: "Point of Sale",
    href: "/pos",
    icon: ShoppingCart,
    subItems: [
      { name: "Sell", href: "/pos", icon: ShoppingCart },
      { name: "Register", href: "/pos/register", icon: CreditCard },
      { name: "Register Sessions", href: "/pos/sessions", icon: Clock },
      { name: "Quotations", href: "/pos/quotations", icon: FileText },
      { name: "Online Payments", href: "/pos/online-payments", icon: Globe },
      { name: "Bill History", href: "/pos/bill-history", icon: Receipt },
    ],
  },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Customers", href: "/customers", icon: Users },
  {
    name: "Admin",
    href: "/admin",
    icon: Users,
    subItems: [
      { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { name: "Subscriptions", href: "/admin/subscriptions", icon: Activity },
      { name: "Users", href: "/admin/users", icon: Users },
    ],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    subItems: [
      { name: "General", href: "/settings", icon: Settings },
      { name: "Store", href: "/settings/store", icon: Store },
      { name: "Business Hours", href: "/settings/business-hours", icon: Clock },
      { name: "Tax", href: "/settings/tax", icon: CreditCard },
      { name: "Users", href: "/settings/users", icon: Users },
      { name: "Subscription", href: "/settings/subscription", icon: Activity },
    ],
  },
]

// Mock subscription data for testing purposes
const mockSubscription = {
  plan_features_included: {
    max_sales: 50,
    max_products: 100,
    reports_access: ["basic"],
  },
  status: "ACTIVE",
};

export function Sidebar() {
  const [expandedItems, setExpandedItems] = useState<string[]>(["Point of Sale"])
  const [isCollapsed, setIsCollapsed] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()

  // Filter navigation based on user role
  const filteredNavigation = navigation.filter(item => {
    if (item.name === "Admin" && user?.role !== "admin") {
      return false; // Hide Admin section for non-admin users
    }
    return true;
  });

  const toggleExpanded = (itemName: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemName) ? prev.filter((name) => name !== itemName) : [...prev, itemName],
    )
  }

  const isItemActive = (item: any) => {
    if (item.subItems) {
      return item.subItems.some((subItem: any) => pathname === subItem.href)
    }
    return pathname === item.href
  }

  return (
    <TooltipProvider>
      <div
        className={cn(
          "flex flex-col bg-sidebar border-r border-sidebar-border h-full relative z-10 transition-all duration-300",
          isCollapsed ? "w-20 min-w-20" : "w-64 min-w-64",
        )}
      >
        {/* Header */}
        <div
          className={cn(
            "flex items-center p-4 bg-sidebar",
            isCollapsed ? "justify-center" : "justify-between",
          )}
        >
          {!isCollapsed && (
            <h1 className="text-xl font-bold text-sidebar-foreground">FaisaCloud</h1>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 bg-sidebar">
          {filteredNavigation.map((item) => {
            const isActive = isItemActive(item)
            const isExpanded = expandedItems.includes(item.name)

            if (item.name === "Settings") {
              return (
                <Popover key={item.name}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className={cn(
                        "w-full justify-start gap-3",
                        isCollapsed ? "px-2" : "",
                        isActive
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {!isCollapsed && (
                        <span className="flex-1 text-left">{item.name}</span>
                      )}
                      {!isCollapsed && (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent side="right" align="start" className="w-48 p-2">
                    {item.subItems?.map((subItem) => {
                      // Example of feature gating for "Reports"
                      if (subItem.name === "Reports" && mockSubscription.status === "ACTIVE" && mockSubscription.plan_features_included.reports_access?.includes("basic")) {
                        return null; // Hide Reports for free tier
                      }
                      return (
                        <Link key={subItem.name} href={subItem.href}>
                          <Button
                            variant={pathname === subItem.href ? "default" : "ghost"}
                            size="sm"
                            className="w-full justify-start gap-3 text-sm"
                          >
                            <subItem.icon className="h-3 w-3" />
                            <span>{subItem.name}</span>
                          </Button>
                        </Link>
                      );
                    })}
                  </PopoverContent>
                </Popover>
              )
            }

            return (
              <div key={item.name}>
                {item.subItems ? (
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        onClick={() => toggleExpanded(item.name)}
                        className={cn(
                          "w-full justify-start gap-3",
                          isCollapsed ? "px-2" : "",
                          isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {!isCollapsed && (
                          <span className="flex-1 text-left">{item.name}</span>
                        )}
                        {!isCollapsed &&
                          (isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          ))}
                      </Button>
                    </TooltipTrigger>
                    {isCollapsed && <TooltipContent side="right">{item.name}</TooltipContent>}
                  </Tooltip>
                ) : (
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                      <Link href={item.href}>
                        <Button
                          variant={isActive ? "default" : "ghost"}
                          className={cn(
                            "w-full justify-start gap-3",
                            isCollapsed ? "px-2" : "",
                            isActive
                              ? "bg-sidebar-primary text-sidebar-primary-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                          )}
                        >
                          <item.icon className="h-4 w-4" />
                          {!isCollapsed && <span>{item.name}</span>}
                        </Button>
                      </Link>
                    </TooltipTrigger>
                    {isCollapsed && <TooltipContent side="right">{item.name}</TooltipContent>}
                  </Tooltip>
                )}

                {item.subItems && isExpanded && !isCollapsed && (
                  <div className="ml-4 mt-2 space-y-1">
                    {item.subItems.map((subItem) => {
                      const isSubActive = pathname === subItem.href
                      return (
                        <Link key={subItem.name} href={subItem.href}>
                          <Button
                            variant={isSubActive ? "default" : "ghost"}
                            size="sm"
                            className={cn(
                              "w-full justify-start gap-3 text-sm",
                              isSubActive
                                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                            )}
                          >
                            <subItem.icon className="h-3 w-3" />
                            <span>{subItem.name}</span>
                          </Button>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 space-y-2 border-t border-sidebar-border bg-sidebar">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent",
              isCollapsed ? "px-2" : "",
            )}
          >
            <LifeBuoy className="h-4 w-4" />
            {!isCollapsed && <span>Help & support</span>}
          </Button>
        </div>
      </div>
    </TooltipProvider>
  )
}
