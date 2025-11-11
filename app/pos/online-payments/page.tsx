"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MetricCard } from "@/components/dashboard/metric-card"
import { useToast } from "@/hooks/use-toast"
import { Globe, CreditCard, Smartphone, Wifi, CheckCircle, Clock, XCircle, Calendar, DollarSign, TrendingUp, ShoppingCart } from "lucide-react"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"

const onlinePayments = [
  {
    id: "PAY-001",
    customer: "John Smith",
    amount: 125.5,
    method: "Credit Card",
    status: "completed",
    date: "2024-01-15 14:30",
    transactionId: "txn_1234567890",
  },
  {
    id: "PAY-002",
    customer: "Sarah Johnson",
    amount: 89.99,
    method: "PayPal",
    status: "pending",
    date: "2024-01-15 14:25",
    transactionId: "txn_0987654321",
  },
  {
    id: "PAY-003",
    customer: "Mike Wilson",
    amount: 245.0,
    method: "Apple Pay",
    status: "failed",
    date: "2024-01-15 14:20",
    transactionId: "txn_1122334455",
  },
]

export default function OnlinePaymentsPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days ago
    endDate: new Date().toISOString().split("T")[0], // today
  })
  const { toast } = useToast()

  // Placeholder for actual data fetching
  useEffect(() => {
    // In a real application, you would fetch online payment data based on dateRange
    console.log("Fetching online payments for date range:", dateRange)
  }, [dateRange])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "secondary"
      case "pending":
        return "default"
      case "failed":
        return "destructive"
      default:
        return "default"
    }
  }

  const setQuickDateRange = (days: number) => {
    const endDate = new Date()
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    setDateRange({
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
    })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <button className="p-2" aria-label="Menu">☰</button>
            <div>
              <h1 className="text-xl font-bold">Online Payments</h1>
              <p className="text-sm text-muted-foreground">Monitor and manage online payment transactions</p>
            </div>
          </>
        }
        user={user}
        rightContent={
          <Button className="bg-blue-600 text-white" onClick={() => { /* navigate to register page */ }}>View Register</Button>
        }
      />
      <div className="flex-1 p-6 space-y-6">

      {/* Date Range Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Date Range
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Label htmlFor="startDate">From:</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                className="w-auto"
              />
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="endDate">To:</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                className="w-auto"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange(7)}>
                Last 7 days
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange(30)}>
                Last 30 days
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickDateRange(90)}>
                Last 90 days
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Online Sales" value="$1,247.50" icon={ShoppingCart} />
        <MetricCard title="Total Transactions" value="23" icon={CreditCard} />
        <MetricCard title="Mobile Payment Share" value="68%" icon={Smartphone} />
        <MetricCard title="Payment Gateway Status" value="Connected" icon={Wifi} changeType="positive" />
      </div>

      {/* Online Payments Tabs */}
      <Tabs defaultValue="recent" className="space-y-6">
        <TabsList>
          <TabsTrigger value="recent">Recent Payments</TabsTrigger>
          {/* Add more tabs here if needed, e.g., "Analytics", "Settings" */}
        </TabsList>

        <TabsContent value="recent" className="space-y-6">
          <h3 className="text-lg font-semibold">Latest Online Payment Transactions</h3>
          <Card>
            <CardHeader>
              <CardTitle>Recent Online Payments</CardTitle>
              <CardDescription>Latest online payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {onlinePayments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      {getStatusIcon(payment.status)}
                      <div>
                        <h3 className="font-semibold">{payment.customer}</h3>
                        <p className="text-sm text-muted-foreground">{payment.method}</p>
                        <p className="text-xs text-muted-foreground">{payment.transactionId}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">${payment.amount.toFixed(2)}</span>
                        <Badge variant={getStatusColor(payment.status)}>{payment.status}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{payment.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
