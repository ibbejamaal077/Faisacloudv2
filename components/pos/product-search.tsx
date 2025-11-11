"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Scan, Plus } from "lucide-react"
import type { Product } from "@/lib/inventory"

interface ProductSearchProps {
  onProductSelect: (product: Product) => void
}

export function ProductSearch({ onProductSelect }: ProductSearchProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const searchProducts = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([])
        return
      }

      setIsLoading(true)
      try {
        const response = await fetch(`/api/inventory/products?search=${encodeURIComponent(searchQuery)}`)
        const products = await response.json()
        setSearchResults(products.slice(0, 10)) // Limit to 10 results
      } catch (error) {
        console.error("Error searching products:", error)
      } finally {
        setIsLoading(false)
      }
    }

    const debounceTimer = setTimeout(searchProducts, 300)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery])

  const handleProductSelect = (product: Product) => {
    onProductSelect(product)
    setSearchQuery("")
    setSearchResults([])
  }

  const getStockStatus = (product: Product) => {
    if (product.quantity === 0) return { label: "Out of Stock", variant: "destructive" as const }
    if (product.quantity <= product.minStockLevel) return { label: "Low Stock", variant: "secondary" as const }
    return { label: "In Stock", variant: "default" as const }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products by name, SKU, or barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button variant="outline" className="gap-2 bg-transparent">
          <Scan className="h-4 w-4" />
          Scan
        </Button>
      </div>

      {searchResults.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="max-h-64 overflow-y-auto">
              {searchResults.map((product) => {
                const stockStatus = getStockStatus(product)
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between p-3 border-b last:border-b-0 hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleProductSelect(product)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{product.name}</h4>
                        <Badge variant={stockStatus.variant} className="text-xs">
                          {stockStatus.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        SKU: {product.sku} • Stock: {product.quantity}
                      </p>
                      <p className="text-sm font-medium">${product.sellingPrice.toFixed(2)}</p>
                    </div>
                    <Button size="sm" variant="ghost" disabled={product.quantity === 0}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading && <div className="text-center py-4 text-muted-foreground">Searching products...</div>}
    </div>
  )
}
