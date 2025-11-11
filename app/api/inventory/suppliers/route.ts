import { NextResponse } from "next/server"
import { getAllSuppliers } from "@/lib/inventory"

export async function GET() {
  try {
    const suppliers = getAllSuppliers()
    return NextResponse.json(suppliers)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch suppliers" }, { status: 500 })
  }
}
