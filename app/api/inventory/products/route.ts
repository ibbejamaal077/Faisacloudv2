import { type NextRequest, NextResponse } from "next/server"
import { getAllProducts, addProduct, searchProducts } from "@/lib/inventory"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("search")

    if (query) {
      const products = searchProducts(query)
      return NextResponse.json(products)
    }

    const products = getAllProducts()
    return NextResponse.json(products)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const productData = await request.json()

    // Validate required fields
    const requiredFields = [
      "name",
      "sku",
      "category",
      "costPrice",
      "sellingPrice",
      "quantity",
      "minStockLevel",
      "supplier",
    ]
    for (const field of requiredFields) {
      if (!productData[field] && productData[field] !== 0) {
        return NextResponse.json({ error: `${field} is required` }, { status: 400 })
      }
    }

    const newProduct = addProduct(productData)
    return NextResponse.json(newProduct, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
