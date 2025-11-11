import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { ProductSalesData } from "@/lib/reports"

interface TopProductsTableProps {
  products: ProductSalesData[]
}

export function TopProductsTable({ products }: TopProductsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Selling Products</CardTitle>
        <CardDescription>Best performing products by quantity sold</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rank</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Quantity Sold</TableHead>
              <TableHead>Revenue</TableHead>
              <TableHead>Profit</TableHead>
              <TableHead>Margin</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No sales data available
                </TableCell>
              </TableRow>
            ) : (
              products.map((product, index) => {
                const margin = product.revenue > 0 ? (product.profit / product.revenue) * 100 : 0
                return (
                  <TableRow key={product.productId}>
                    <TableCell>
                      <Badge variant={index < 3 ? "default" : "secondary"}>#{index + 1}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">{product.productName}</TableCell>
                    <TableCell>{product.quantitySold}</TableCell>
                    <TableCell>${product.revenue.toFixed(2)}</TableCell>
                    <TableCell className={product.profit >= 0 ? "text-green-600" : "text-red-600"}>
                      ${product.profit.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={margin >= 20 ? "text-green-600" : margin >= 10 ? "text-yellow-600" : "text-red-600"}
                      >
                        {margin.toFixed(1)}%
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
