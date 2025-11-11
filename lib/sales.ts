export interface CartItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number // percentage discount
  total: number
}

export interface Customer {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string
  totalPurchases: number
  createdAt: Date
}

export interface Sale {
  id: string
  customerId?: string
  customerName?: string
  items: CartItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMethod: "cash" | "card" | "mobile"
  paymentStatus: "completed" | "pending" | "failed" | "refunded"
  cashierId: string
  cashierName: string
  createdAt: Date
  receiptNumber: string
}

export interface PaymentDetails {
  method: "cash" | "card" | "mobile"
  amountPaid: number
  changeGiven?: number
  cardLast4?: string
  transactionId?: string
}

import { addSale, getSales as getPersistedSales } from "./server-data"

// Mock customers data
const customers: Customer[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    phone: "+1-555-0123",
    address: "123 Main St, City, State 12345",
    totalPurchases: 1250.5,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1-555-0456",
    totalPurchases: 890.25,
    createdAt: new Date("2024-01-15"),
  },
]

// Local (legacy) in-memory sales - not used for persistence, kept for compatibility
const sales: Sale[] = []

export function calculateCartTotal(items: CartItem[]): {
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
} {
  const subtotal = items.reduce((sum, item) => sum + item.total, 0)
  const discountAmount = items.reduce((sum, item) => sum + (item.price * item.quantity * item.discount) / 100, 0)
  const taxRate = 0.08 // 8% tax rate
  const taxableAmount = subtotal - discountAmount
  const taxAmount = taxableAmount * taxRate
  const total = taxableAmount + taxAmount

  return {
    subtotal,
    discountAmount,
    taxAmount,
    total,
  }
}

// Generate sequential receipt numbers in the pattern: 1/0000001
export function generateReceiptNumber(): string {
  const series = 1
  const all = getPersistedSales()
  let maxSeq = 0
  const re = new RegExp(`^${series}/(\\d{7})$`)
  for (const s of all) {
    const m = typeof s.receiptNumber === "string" ? s.receiptNumber.match(re) : null
    if (m) {
      const n = parseInt(m[1], 10)
      if (!Number.isNaN(n)) maxSeq = Math.max(maxSeq, n)
    }
  }
  const next = maxSeq + 1
  const padded = String(next).padStart(7, "0")
  return `${series}/${padded}`
}

export function addCustomer(customerData: Omit<Customer, "id" | "totalPurchases" | "createdAt">): Customer {
  const newCustomer: Customer = {
    ...customerData,
    id: (customers.length + 1).toString(),
    totalPurchases: 0,
    createdAt: new Date(),
  }
  customers.push(newCustomer)
  return newCustomer
}

export function updateCustomer(id: string, updates: Partial<Customer>): Customer | null {
  const index = customers.findIndex((c) => c.id === id)
  if (index === -1) return null

  customers[index] = {
    ...customers[index],
    ...updates,
  }
  return customers[index]
}

export function deleteCustomer(id: string): boolean {
  const index = customers.findIndex((c) => c.id === id)
  if (index === -1) return false

  customers.splice(index, 1)
  return true
}

export function getCustomerPurchaseHistory(customerId: string): Sale[] {
  return getPersistedSales().filter((sale) => sale.customerId === customerId)
}

export function getCustomerStats(customerId: string): {
  totalOrders: number
  totalSpent: number
  averageOrderValue: number
  lastPurchase: Date | null
  favoriteProducts: { productName: string; quantity: number }[]
} {
  const customerSales = getCustomerPurchaseHistory(customerId)

  const totalOrders = customerSales.length
  const totalSpent = customerSales.reduce((sum, sale) => sum + sale.total, 0)
  const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0
  const lastPurchase =
    customerSales.length > 0
      ? customerSales.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0].createdAt
      : null

  // Calculate favorite products
  const productMap = new Map<string, number>()
  customerSales.forEach((sale) => {
    sale.items.forEach((item) => {
      const existing = productMap.get(item.name) || 0
      productMap.set(item.name, existing + item.quantity)
    })
  })

  const favoriteProducts = Array.from(productMap.entries())
    .map(([productName, quantity]) => ({ productName, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)

  return {
    totalOrders,
    totalSpent,
    averageOrderValue,
    lastPurchase,
    favoriteProducts,
  }
}

export function createSale(
  items: CartItem[],
  paymentDetails: PaymentDetails,
  cashierId: string,
  cashierName: string,
  customerId?: string,
  customerName?: string,
): Sale {
  const totals = calculateCartTotal(items)

  const sale: Sale = {
    id: Date.now().toString(),
    customerId,
    customerName,
    items,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    total: totals.total,
    paymentMethod: paymentDetails.method,
    paymentStatus: "completed",
    cashierId,
    cashierName,
    createdAt: new Date(),
    receiptNumber: generateReceiptNumber(),
  }

  addSale(sale)

  // Update customer total purchases (local mock list)
  if (customerId) {
    const customer = customers.find((c) => c.id === customerId)
    if (customer) {
      customer.totalPurchases += totals.total
    }
  }

  return sale
}

export function getAllCustomers(): Customer[] {
  return customers
}

export function getCustomerById(id: string): Customer | null {
  return customers.find((c) => c.id === id) || null
}

export function searchCustomers(query: string): Customer[] {
  const lowercaseQuery = query.toLowerCase()
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(lowercaseQuery) ||
      c.email?.toLowerCase().includes(lowercaseQuery) ||
      c.phone?.includes(query),
  )
}

export function getAllSales(): Sale[] {
  return getPersistedSales()
}

export function getSaleById(id: string): Sale | null {
  return getPersistedSales().find((s) => s.id === id) || null
}

export function getTodaysSales(): Sale[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return getPersistedSales().filter((s) => new Date(s.createdAt) >= today)
}

export function getSalesByDateRange(startDate: Date, endDate: Date): Sale[] {
  return getPersistedSales().filter((s) => new Date(s.createdAt) >= startDate && new Date(s.createdAt) <= endDate)
}
