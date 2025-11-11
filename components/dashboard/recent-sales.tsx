import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { Sale } from "@/lib/sales"

interface RecentSalesProps {
  sales: Sale[]
}

// A simple helper to format time since the sale
function formatDistanceToNow(dateString: string | Date): string {
  const date = new Date(dateString)
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)

  if (seconds < 5) return "just now"

  let interval = seconds / 31536000 // years
  if (interval > 1) {
    const count = Math.floor(interval)
    return `${count} year${count > 1 ? "s" : ""} ago`
  }
  interval = seconds / 2592000 // months
  if (interval > 1) {
    const count = Math.floor(interval)
    return `${count} month${count > 1 ? "s" : ""} ago`
  }
  interval = seconds / 86400 // days
  if (interval > 1) {
    const count = Math.floor(interval)
    return `${count} day${count > 1 ? "s" : ""} ago`
  }
  interval = seconds / 3600 // hours
  if (interval > 1) {
    const count = Math.floor(interval)
    return `${count} hour${count > 1 ? "s" : ""} ago`
  }
  interval = seconds / 60 // minutes
  if (interval > 1) {
    const count = Math.floor(interval)
    return `${count} minute${count > 1 ? "s" : ""} ago`
  }
  const count = Math.floor(seconds)
  return `${count} second${count > 1 ? "s" : ""} ago`
}

export function RecentSales({ sales }: RecentSalesProps) {
  const getInitials = (name?: string) => {
    if (!name) return "WC" // Walk-in Customer
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Sales</CardTitle>
        <CardDescription>{sales.length > 0 ? "Latest transactions from your store" : "No sales recorded yet."}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sales.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No sales to display.</p>
          ) : (
            sales.map((sale) => (
              <div key={sale.id} className="flex items-center gap-4">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{getInitials(sale.customerName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">{sale.customerName || "Walk-in Customer"}</p>
                  <p className="text-sm text-muted-foreground">{formatDistanceToNow(sale.createdAt)}</p>
                </div>
                <div className="font-medium">
                  {sale.total.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
