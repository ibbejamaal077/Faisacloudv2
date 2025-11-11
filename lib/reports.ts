import { getAllProducts } from "./inventory"
import type { Sale } from "./sales"

export interface SalesReport {
  totalSales: number
  totalRevenue: number
  totalProfit: number
  averageOrderValue: number
  topSellingProducts: ProductSalesData[]
  salesByCashier: CashierSalesData[]
  dailySales: DailySalesData[]
}

export interface ProductSalesData {
  productId: string
  productName: string
  quantitySold: number
  revenue: number
  profit: number
}

export interface CashierSalesData {
  cashierId: string
  cashierName: string
  totalSales: number
  totalRevenue: number
}

export interface DailySalesData {
  date: string
  sales: number
  revenue: number
  profit: number
}

export interface ProfitLossReport {
  revenue: number
  costOfGoodsSold: number
  grossProfit: number
  grossProfitMargin: number
  expenses: number
  netProfit: number
  netProfitMargin: number
}

export function generateSalesReport(sales: Sale[]): SalesReport {
  const products = getAllProducts()

  // Calculate totals
  const totalSales = sales.length
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0)

  // Calculate profit (revenue - cost of goods sold)
  let totalProfit = 0
  const productSalesMap = new Map<string, ProductSalesData>()
  const cashierSalesMap = new Map<string, CashierSalesData>()

  sales.forEach((sale) => {
    sale.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (product) {
        const itemProfit = (item.price - product.costPrice) * item.quantity
        totalProfit += itemProfit

        // Track product sales
        const existing = productSalesMap.get(item.productId)
        if (existing) {
          existing.quantitySold += item.quantity
          existing.revenue += item.total
          existing.profit += itemProfit
        } else {
          productSalesMap.set(item.productId, {
            productId: item.productId,
            productName: item.name,
            quantitySold: item.quantity,
            revenue: item.total,
            profit: itemProfit,
          })
        }
      }
    })

    // Track cashier sales
    const existing = cashierSalesMap.get(sale.cashierId)
    if (existing) {
      existing.totalSales += 1
      existing.totalRevenue += sale.total
    } else {
      cashierSalesMap.set(sale.cashierId, {
        cashierId: sale.cashierId,
        cashierName: sale.cashierName,
        totalSales: 1,
        totalRevenue: sale.total,
      })
    }
  })

  const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0

  // Get top selling products
  const topSellingProducts = Array.from(productSalesMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 10)

  // Get sales by cashier
  const salesByCashier = Array.from(cashierSalesMap.values()).sort((a, b) => b.totalRevenue - a.totalRevenue)

  // Generate daily sales data
  const dailySalesMap = new Map<string, DailySalesData>()
  sales.forEach((sale) => {
    const dateKey = sale.createdAt.toISOString().split("T")[0]
    const existing = dailySalesMap.get(dateKey)

    const saleProfit = sale.items.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId)
      return sum + (product ? (item.price - product.costPrice) * item.quantity : 0)
    }, 0)

    if (existing) {
      existing.sales += 1
      existing.revenue += sale.total
      existing.profit += saleProfit
    } else {
      dailySalesMap.set(dateKey, {
        date: dateKey,
        sales: 1,
        revenue: sale.total,
        profit: saleProfit,
      })
    }
  })

  const dailySales = Array.from(dailySalesMap.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  return {
    totalSales,
    totalRevenue,
    totalProfit,
    averageOrderValue,
    topSellingProducts,
    salesByCashier,
    dailySales,
  }
}

export function generateProfitLossReport(sales: Sale[]): ProfitLossReport {
  const products = getAllProducts()

  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0)

  let costOfGoodsSold = 0
  sales.forEach((sale) => {
    sale.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (product) {
        costOfGoodsSold += product.costPrice * item.quantity
      }
    })
  })

  const grossProfit = revenue - costOfGoodsSold
  const grossProfitMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0

  // Mock expenses - in a real system, this would come from an expenses tracking system
  const expenses = revenue * 0.15 // Assume 15% of revenue as operating expenses

  const netProfit = grossProfit - expenses
  const netProfitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0

  return {
    revenue,
    costOfGoodsSold,
    grossProfit,
    grossProfitMargin,
    expenses,
    netProfit,
    netProfitMargin,
  }
}

export function exportToCSV(data: any[], filename: string): void {
  if (data.length === 0) return

  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header]
          return typeof value === "string" && value.includes(",") ? `"${value}"` : value
        })
        .join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `${filename}.csv`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
