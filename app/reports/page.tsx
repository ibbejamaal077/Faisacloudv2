"use client"
 
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MetricCard } from "@/components/dashboard/metric-card"
import { SalesOverviewChart } from "@/components/reports/sales-overview-chart"
import { TopProductsTable } from "@/components/reports/top-products-table"
import { ProfitLossCard } from "@/components/reports/profit-loss-card"
import { SalesHistoryTable } from "@/components/reports/sales-history-table"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Download, Calendar, TrendingUp, DollarSign, ShoppingCart, Target, BarChart3 } from "lucide-react"
import type { SalesReport, ProfitLossReport } from "@/lib/reports"
import type { Sale } from "@/lib/sales"
import { exportToCSV } from "@/lib/reports"
import { SalesReportTemplate } from "@/components/reports/sales-report-template"
import type { UserSubscription } from '@/lib/subscription-types';
 
export default function ReportsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [salesReport, setSalesReport] = useState<SalesReport | null>(null)
  const [profitLossReport, setProfitLossReport] = useState<ProfitLossReport | null>(null)
  const [salesHistory, setSalesHistory] = useState<Sale[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // 30 days ago
    endDate: new Date().toISOString().split("T")[0], // today
  })
  const [chartType, setChartType] = useState<"line" | "bar">("line")
  const [store, setStore] = useState<any>(null)
  const { toast } = useToast()
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);
  const [canAccessAdvancedReports, setCanAccessAdvancedReports] = useState(false);
 
  useEffect(() => {
    loadReports()
    loadStoreSettings()
  }, [dateRange, userSubscription])
 
  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      if (user) {
        try {
          const res = await fetch('/api/subscription/status');
          if (res.ok) {
            const data = await res.json();
            setUserSubscription(data.userSubscription);
            setCanAccessAdvancedReports(data.canAccessAdvancedReports);
          } else {
            console.error('Failed to fetch subscription status:', res.statusText);
          }
        } catch (error) {
          console.error('Failed to fetch subscription status:', error);
        }
      }
    };
    fetchSubscriptionStatus();
  }, [user]);
 
  const loadStoreSettings = async () => {
    try {
      const res = await fetch("/api/settings")
      if (res.ok) {
        const data = await res.json()
        setStore(data.store)
      }
    } catch (error) {
      console.error("Failed to load store settings:", error)
    }
  }
 
  const loadReports = async () => {
    setIsLoading(true)
    try {
      const [salesResponse, profitLossResponse, salesHistoryResponse] = await Promise.all([
        fetch(`/api/reports/sales?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`),
        fetch(`/api/reports/profit-loss?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`),
        fetch("/api/sales"),
      ])
 
      if (salesResponse.ok) {
        const salesData = await salesResponse.json()
        setSalesReport(salesData)
      }
 
      if (profitLossResponse.ok) {
        const profitLossData = await profitLossResponse.json()
        setProfitLossReport(profitLossData)
      }
 
      if (salesHistoryResponse.ok) {
        const salesHistoryData = await salesHistoryResponse.json()
        setSalesHistory(salesHistoryData)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load reports",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }
 
  const handleExportSales = () => {
    if (salesHistory.length === 0) {
      toast({
        title: "No Data",
        description: "No sales data to export",
        variant: "destructive",
      })
      return
    }
 
    const exportData = salesHistory.map((sale) => ({
      receiptNumber: sale.receiptNumber,
      date: new Date(sale.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }),
      time: new Date(sale.createdAt).toLocaleTimeString(),
      customer: sale.customerName || "Walk-in",
      items: sale.items.length,
      subtotal: sale.subtotal,
      tax: sale.taxAmount,
      total: sale.total,
      paymentMethod: sale.paymentMethod,
      cashier: sale.cashierName,
    }))
 
    exportToCSV(exportData, `sales-report-${dateRange.startDate}-to-${dateRange.endDate}`)
    toast({
      title: "Export Complete",
      description: "Sales report has been downloaded",
    })
  }
 
  const handleExportTopProducts = () => {
    if (!salesReport || salesReport.topSellingProducts.length === 0) {
      toast({
        title: "No Data",
        description: "No product data to export",
        variant: "destructive",
      })
      return
    }
 
    exportToCSV(salesReport.topSellingProducts, `top-products-${dateRange.startDate}-to-${dateRange.endDate}`)
    toast({
      title: "Export Complete",
      description: "Top products report has been downloaded",
    })
  }
 
  const setQuickDateRange = (days: number) => {
    const endDate = new Date()
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    setDateRange({
      startDate: startDate.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
    })
  }
 
  const handleExportSalesToPDF = () => {
    if (!salesReport || salesHistory.length === 0) {
      toast({
        title: "No Data",
        description: "No sales data to export to PDF",
        variant: "destructive",
      })
      return
    }
 
    const w = window.open("", "_blank")
    if (!w) {
      alert("Popup blocked. Please allow popups to download/print the report.")
      return
    }
    const html = SalesReportTemplate({ salesReport, salesHistory, dateRange, store });
    w.document.open()
    w.document.write(html)
    w.document.close()
 
    toast({
      title: "Export Complete",
      description: "Sales report has been downloaded as PDF",
    })
  }
 
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    )
  }
 
  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <BarChart3 className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Reports & Analytics</h1>
              <p className="text-sm text-muted-foreground">Comprehensive business insights and performance metrics</p>
            </div>
          </>
        }
        user={user}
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
          <div className="flex items-center justify-between gap-4 flex-wrap">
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
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="gap-2">
                  <Download className="h-4 w-4" />
                  Export Sales
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportSales}>
                  Export to Excel (CSV)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportSalesToPDF}>
                  Export to PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>
 
      {/* Key Metrics */}
      {salesReport && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard title="Total Sales" value={salesReport.totalSales} icon={ShoppingCart} />
          <MetricCard title="Total Revenue" value={`$${salesReport.totalRevenue.toFixed(2)}`} icon={DollarSign} />
          <MetricCard
            title="Total Profit"
            value={`$${salesReport.totalProfit.toFixed(2)}`}
            changeType={salesReport.totalProfit >= 0 ? "positive" : "negative"}
            icon={TrendingUp}
          />
          <MetricCard title="Avg Order Value" value={`$${salesReport.averageOrderValue.toFixed(2)}`} icon={Target} />
        </div>
      )}
 
      {/* Reports Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="products">Top Products</TabsTrigger>
          <TabsTrigger value="profit-loss" disabled={!canAccessAdvancedReports}>Profit & Loss</TabsTrigger>
          <TabsTrigger value="history">Sales History</TabsTrigger>
        </TabsList>
 
        <TabsContent value="overview" className="space-y-6">
          {salesReport && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Sales Trends</h3>
                <Select value={chartType} onValueChange={(value: "line" | "bar") => setChartType(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="line">Line Chart</SelectItem>
                    <SelectItem value="bar">Bar Chart</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <SalesOverviewChart data={salesReport.dailySales} type={chartType} />
            </>
          )}
        </TabsContent>
 
        <TabsContent value="products" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Product Performance</h3>
            <Button onClick={handleExportTopProducts} variant="outline" className="gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Export Products
            </Button>
          </div>
          {salesReport && <TopProductsTable products={salesReport.topSellingProducts} />}
        </TabsContent>
 
        <TabsContent value="profit-loss" className="space-y-6">
          {canAccessAdvancedReports ? (
            <>
              <h3 className="text-lg font-semibold">Financial Performance</h3>
              {profitLossReport && <ProfitLossCard report={profitLossReport} />}
            </>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Advanced Reporting</h3>
              <p>Upgrade your subscription to access Profit & Loss reports.</p>
              <Button onClick={() => router.push('/settings/subscription')} className="mt-4">
                Upgrade Now
              </Button>
            </div>
          )}
        </TabsContent>
 
        <TabsContent value="history" className="space-y-6">
          <h3 className="text-lg font-semibold">Transaction History</h3>
          <SalesHistoryTable sales={salesHistory} />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  )
}
