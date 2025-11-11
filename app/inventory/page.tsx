"use client"
import { useState, useEffect } from "react"
import { ProductTable } from "@/components/inventory/product-table"
import { ProductForm } from "@/components/inventory/product-form"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { Package } from "lucide-react"
import type { Product } from "@/lib/inventory"

export default function InventoryPage() {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchProducts()
  }, [])

  // Auto-refresh inventory and alert when a sale is completed (same tab or other tabs)
  useEffect(() => {
    const onSale = (_e: Event) => {
      fetchProducts()
      toast({ title: "Inventory Updated", description: "Stock levels were updated after a sale." })
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === "pos_inventory_updated_at") {
        fetchProducts()
        toast({ title: "Inventory Updated", description: "Stock levels were updated after a sale." })
      }
    }

    window.addEventListener("pos:sale-completed", onSale as EventListener)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("pos:sale-completed", onSale as EventListener)
      window.removeEventListener("storage", onStorage)
    }
  }, [toast])

  const fetchProducts = async () => {
    try {
      const response = await fetch("/api/inventory/products")
      const data = await response.json()
      setProducts(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddProduct = () => {
    setSelectedProduct(null)
    setIsFormOpen(true)
  }

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product)
    setIsFormOpen(true)
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      const response = await fetch(`/api/inventory/products/${productId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setProducts(products.filter((p) => p.id !== productId))
        toast({
          title: "Success",
          description: "Product deleted successfully",
        })
      } else {
        throw new Error("Failed to delete product")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete product",
        variant: "destructive",
      })
    }
  }

  const handleSaveProduct = async (productData: Omit<Product, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (selectedProduct) {
        // Update existing product
        const response = await fetch(`/api/inventory/products/${selectedProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        })

        if (response.ok) {
          const updatedProduct = await response.json()
          setProducts(products.map((p) => (p.id === selectedProduct.id ? updatedProduct : p)))
          toast({
            title: "Success",
            description: "Product updated successfully",
          })
        } else {
          throw new Error("Failed to update product")
        }
      } else {
        // Create new product
        const response = await fetch("/api/inventory/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        })

        if (response.ok) {
          const newProduct = await response.json()
          setProducts([...products, newProduct])
          toast({
            title: "Success",
            description: "Product added successfully",
          })
        } else {
          throw new Error("Failed to create product")
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: selectedProduct ? "Failed to update product" : "Failed to add product",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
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
            <Package className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Inventory Management</h1>
              <p className="text-sm text-muted-foreground">Manage your product catalog and stock levels</p>
            </div>
          </>
        }
        user={user}
      />
      <div className="flex-1 p-6 space-y-6">

      <ProductTable
        products={products}
        onAdd={handleAddProduct}
        onEdit={handleEditProduct}
        onDelete={handleDeleteProduct}
      />

      <ProductForm
        product={selectedProduct}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveProduct}
      />
      </div>
    </div>
  )
}
