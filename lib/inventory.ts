export interface Product {
  id: string
  name: string
  sku: string
  category: string
  description?: string
  costPrice: number
  sellingPrice: number
  quantity: number
  minStockLevel: number
  supplier: string
  barcode?: string
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: string
  name: string
  description?: string
}

export interface Supplier {
  id: string
  name: string
  email: string
  phone: string
  address: string
}

// Mock data - in production, this would be a real database
const categories: Category[] = [
  { id: "1", name: "Electronics", description: "Electronic devices and accessories" },
  { id: "2", name: "Clothing", description: "Apparel and fashion items" },
  { id: "3", name: "Books", description: "Books and educational materials" },
  { id: "4", name: "Home & Garden", description: "Home improvement and garden supplies" },
]

const suppliers: Supplier[] = [
  {
    id: "1",
    name: "Tech Distributors Inc",
    email: "orders@techdist.com",
    phone: "+1-555-0123",
    address: "123 Tech Street, Silicon Valley, CA 94000",
  },
  {
    id: "2",
    name: "Fashion Wholesale Co",
    email: "sales@fashionwholesale.com",
    phone: "+1-555-0456",
    address: "456 Fashion Ave, New York, NY 10001",
  },
]

const products: Product[] = [
  {
    id: "1",
    name: "iPhone 15 Pro",
    sku: "IPH15P-128-BLK",
    category: "Electronics",
    description: "Latest iPhone with Pro features",
    costPrice: 800,
    sellingPrice: 999,
    quantity: 2,
    minStockLevel: 10,
    supplier: "Tech Distributors Inc",
    barcode: "1234567890123",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    name: "Samsung Galaxy S24",
    sku: "SGS24-256-WHT",
    category: "Electronics",
    description: "Premium Android smartphone",
    costPrice: 700,
    sellingPrice: 899,
    quantity: 5,
    minStockLevel: 15,
    supplier: "Tech Distributors Inc",
    barcode: "1234567890124",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "3",
    name: "MacBook Air M3",
    sku: "MBA-M3-13-SLV",
    category: "Electronics",
    description: "Latest MacBook Air with M3 chip",
    costPrice: 1000,
    sellingPrice: 1299,
    quantity: 0,
    minStockLevel: 5,
    supplier: "Tech Distributors Inc",
    barcode: "1234567890125",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "4",
    name: "iPad Pro 12.9",
    sku: "IPD-PRO-129-GRY",
    category: "Electronics",
    description: "Professional tablet for creative work",
    costPrice: 900,
    sellingPrice: 1199,
    quantity: 8,
    minStockLevel: 20,
    supplier: "Tech Distributors Inc",
    barcode: "1234567890126",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
]

export function generateSKU(name: string, category: string): string {
  const nameCode = name.substring(0, 3).toUpperCase()
  const categoryCode = category.substring(0, 3).toUpperCase()
  const timestamp = Date.now().toString().slice(-4)
  return `${nameCode}-${categoryCode}-${timestamp}`
}

export function generateBarcode(): string {
  return Math.random().toString().slice(2, 15)
}

export function getAllProducts(): Product[] {
  return products
}

export function getProductById(id: string): Product | null {
  return products.find((p) => p.id === id) || null
}

export function getProductsBySKU(sku: string): Product | null {
  return products.find((p) => p.sku === sku) || null
}

export function getProductsByBarcode(barcode: string): Product | null {
  return products.find((p) => p.barcode === barcode) || null
}

export function searchProducts(query: string): Product[] {
  const lowercaseQuery = query.toLowerCase()
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.sku.toLowerCase().includes(lowercaseQuery) ||
      p.category.toLowerCase().includes(lowercaseQuery) ||
      p.supplier.toLowerCase().includes(lowercaseQuery),
  )
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((p) => p.category === category)
}

export function getLowStockProducts(): Product[] {
  return products.filter((p) => p.quantity <= p.minStockLevel)
}

export function addProduct(productData: Omit<Product, "id" | "createdAt" | "updatedAt">): Product {
  const newProduct: Product = {
    ...productData,
    id: (products.length + 1).toString(),
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  products.push(newProduct)
  return newProduct
}

export function updateProduct(id: string, updates: Partial<Product>): Product | null {
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) return null

  products[index] = {
    ...products[index],
    ...updates,
    updatedAt: new Date(),
  }
  return products[index]
}

export function deleteProduct(id: string): boolean {
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) return false

  products.splice(index, 1)
  return true
}

export function updateStock(id: string, quantity: number): Product | null {
  return updateProduct(id, { quantity })
}

export function getAllCategories(): Category[] {
  return categories
}

export function getAllSuppliers(): Supplier[] {
  return suppliers
}
