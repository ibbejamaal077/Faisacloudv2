"use client"

import { useEffect, useState } from "react"
import { MetricCard } from "@/components/dashboard/metric-card"
import dynamic from "next/dynamic"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useAuth } from "@/hooks/use-auth"
import { DollarSign, ShoppingCart, Package, TrendingUp, Home } from "lucide-react"
import type { Product } from "@/lib/inventory"
import type { Sale } from "@/lib/sales"

// Lazy load heavier components for better performance
const SalesChart = dynamic(() => import("@/components/dashboard/sales-chart").then(mod => ({ default: mod.SalesChart })), {
  loading: () => <div className="h-[300px] bg-gray-100 animate-pulse rounded-lg"></div>
})

const InventoryAlerts = dynamic(() => import("@/components/dashboard/inventory-alerts").then(mod => ({ default: mod.InventoryAlerts })), {
  loading: () => <div className="h-[200px] bg-gray-100 animate-pulse rounded-lg"></div>
})

const RecentSales = dynamic(() => import("@/components/dashboard/recent-sales").then(mod => ({ default: mod.RecentSales })), {
  loading: () => <div className="h-[300px] bg-gray-100 animate-pulse rounded-lg"></div>
})

export default function DashboardPage() {
  const { user } = useAuth()
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([])
  const [recentSales, setRecentSales] = useState<Sale[]>([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [salesToday, setSalesToday] = useState(0)
  const [productsInStock, setProductsInStock] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Load data from API routes instead of direct imports
        const [inventoryRes, salesRes, metricsRes] = await Promise.all([
          fetch("/api/inventory/products"),
          fetch("/api/sales"),
          fetch("/api/dashboard/metrics")
        ])

        if (inventoryRes.ok && salesRes.ok && metricsRes.ok) {
          const [inventoryData, salesData, metricsData] = await Promise.all([
            inventoryRes.json(),
            salesRes.json(),
            metricsRes.json()
          ])

          // Process inventory data
          const lowStock = inventoryData.filter((p: Product) => p.quantity <= p.minStockLevel).slice(0, 5)
          const inStock = inventoryData.reduce((acc: number, product: Product) => acc + product.quantity, 0)

          // Process sales data
          const recent = salesData
            .sort((a: Sale, b: Sale) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10)

          setLowStockProducts(lowStock)
          setRecentSales(recent)
          setTotalRevenue(metricsData.totalRevenue || 0)
          setSalesToday(metricsData.salesToday || 0)
          setProductsInStock(inStock)
        }
      } catch (error) {
        console.error("Error loading dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <PosTopBar
          leftContent={
            <>
              <Home className="h-5 w-5 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold">Dashboard</h1>
                <p className="text-sm text-muted-foreground">Welcome back! Here's what's happening in your store.</p>
              </div>
            </>
          }
          user={user}
        />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <Home className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Dashboard</h1>
              <p className="text-sm text-muted-foreground">Welcome back! Here's what's happening in your store.</p>
            </div>
          </>
        }
        user={user}
      />
      <div className="flex-1 p-6 space-y-6">

      {/* Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={`$${totalRevenue.toFixed(2)}`}
          change="+20.1% from last month"
          changeType="positive"
          icon={DollarSign}
        />
        <MetricCard
          title="Sales Today"
          value={salesToday.toString()}
          change="+15% from yesterday"
          changeType="positive"
          icon={ShoppingCart}
        />
        <MetricCard
          title="Products in Stock"
          value={productsInStock.toString()}
          change={`${lowStockProducts.length} items low stock`}
          changeType="negative"
          icon={Package}
        />
        <MetricCard
          title="Growth Rate"
          value="+12.5%"
          change="+2.1% from last month"
          changeType="positive"
          icon={TrendingUp}
        />
      </div>

      {/* Charts and Data */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-1">
          <SalesChart />
        </div>
        <div className="lg:col-span-1">
          <InventoryAlerts products={lowStockProducts} />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentSales sales={recentSales} />
        <div className="space-y-4">{/* Placeholder for additional widgets */}</div>
      </div>
      </div>
    </div>
  )
}
