import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Package } from "lucide-react"
import type { Product } from "@/lib/inventory"

interface InventoryAlertsProps {
  products: Product[]
}

export function InventoryAlerts({ products }: InventoryAlertsProps) {
  const getProductStatus = (product: Product) => {
    if (product.quantity === 0) {
      return { text: "Out of Stock", variant: "destructive" as const }
    }
    // The component receives products where quantity <= minStockLevel
    return { text: "Low Stock", variant: "secondary" as const }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Inventory Alerts
        </CardTitle>
        <CardDescription>
          {products.length > 0
            ? "Products requiring attention"
            : "No inventory alerts at the moment."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {products.length === 0 ? (
            <div className="text-center text-muted-foreground py-4">
              All products are well-stocked.
            </div>
          ) : (
            products.map((product) => {
              const status = getProductStatus(product)
              return (
                <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Stock: {product.quantity} / Threshold: {product.minStockLevel}
                      </p>
                    </div>
                  </div>
                  <Badge variant={status.variant}>{status.text}</Badge>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
