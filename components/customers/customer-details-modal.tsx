"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { User, Mail, Phone, MapPin, Calendar, ShoppingBag, DollarSign, TrendingUp, Package } from "lucide-react"
import type { Customer, Sale } from "@/lib/sales"

interface CustomerDetailsModalProps {
  customer: Customer | null
  isOpen: boolean
  onClose: () => void
}

interface CustomerStats {
  totalOrders: number
  totalSpent: number
  averageOrderValue: number
  lastPurchase: Date | null
  favoriteProducts: { productName: string; quantity: number }[]
}

export function CustomerDetailsModal({ customer, isOpen, onClose }: CustomerDetailsModalProps) {
  const [stats, setStats] = useState<CustomerStats | null>(null)
  const [purchaseHistory, setPurchaseHistory] = useState<Sale[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (customer && isOpen) {
      loadCustomerDetails()
    }
  }, [customer, isOpen])

  const loadCustomerDetails = async () => {
    if (!customer) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/customers/${customer.id}`)
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      }

      // Load purchase history
      const salesResponse = await fetch("/api/sales")
      if (salesResponse.ok) {
        const allSales = await salesResponse.json()
        const customerSales = allSales.filter((sale: Sale) => sale.customerId === customer.id)
        setPurchaseHistory(
          customerSales.sort((a: Sale, b: Sale) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        )
      }
    } catch (error) {
      console.error("Error loading customer details:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getCustomerTier = (totalPurchases: number) => {
    if (totalPurchases >= 5000) return { label: "VIP", variant: "default" as const, color: "text-yellow-600" }
    if (totalPurchases >= 1000) return { label: "Gold", variant: "secondary" as const, color: "text-yellow-500" }
    if (totalPurchases >= 500) return { label: "Silver", variant: "outline" as const, color: "text-gray-500" }
    return { label: "Bronze", variant: "outline" as const, color: "text-orange-600" }
  }

  if (!customer) return null

  const tier = getCustomerTier(customer.totalPurchases)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <User className="h-6 w-6" />
            {customer.name}
            <Badge variant={tier.variant} className={tier.color}>
              {tier.label}
            </Badge>
          </DialogTitle>
          <DialogDescription>Customer profile and purchase history</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{customer.name}</span>
              </div>
              {customer.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.email}</span>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.phone}</span>
                </div>
              )}
              {customer.address && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{customer.address}</span>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Customer since {customer.createdAt.toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Customer Stats */}
          {stats && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Total Orders</span>
                  </div>
                  <div className="text-2xl font-bold mt-2">{stats.totalOrders}</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Total Spent</span>
                  </div>
                  <div className="text-2xl font-bold mt-2">${stats.totalSpent.toFixed(2)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Avg Order</span>
                  </div>
                  <div className="text-2xl font-bold mt-2">${stats.averageOrderValue.toFixed(2)}</div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Last Purchase</span>
                  </div>
                  <div className="text-sm font-medium mt-2">
                    {stats.lastPurchase ? stats.lastPurchase.toLocaleDateString() : "Never"}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Favorite Products */}
          {stats && stats.favoriteProducts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Favorite Products
                </CardTitle>
                <CardDescription>Most frequently purchased items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stats.favoriteProducts.map((product, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <span className="font-medium">{product.productName}</span>
                      <Badge variant="secondary">{product.quantity} purchased</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Purchase History */}
          <Card>
            <CardHeader>
              <CardTitle>Purchase History</CardTitle>
              <CardDescription>Recent transactions</CardDescription>
            </CardHeader>
            <CardContent>
              {purchaseHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No purchase history available</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Receipt #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchaseHistory.slice(0, 10).map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-mono text-sm">{sale.receiptNumber}</TableCell>
                        <TableCell>{new Date(sale.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{sale.items.length} items</TableCell>
                        <TableCell className="font-medium">${sale.total.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{sale.paymentMethod.toUpperCase()}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
