import { NextResponse } from "next/server"
import { getSales, saveSalesData } from "@/lib/server-data"
import { getProductById, updateProduct } from "@/lib/inventory"

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  try {
    const all = getSales()
    const idx = all.findIndex((s) => s.id === params.id)
    if (idx === -1) return NextResponse.json({ error: "Sale not found" }, { status: 404 })
    const sale = all[idx]
    if (sale.paymentStatus === "refunded") {
      return NextResponse.json(sale, { status: 200 })
    }

    // Restock inventory
    for (const item of sale.items) {
      const product = getProductById(item.productId)
      if (product) {
        updateProduct(product.id, { quantity: product.quantity + item.quantity })
      }
    }

    // Mark sale as refunded
    all[idx] = { ...sale, paymentStatus: "refunded" }
    saveSalesData()

    return NextResponse.json(all[idx], { status: 200 })
  } catch (e) {
    console.error("Refund error", e)
    return NextResponse.json({ error: "Failed to refund" }, { status: 500 })
  }
}
