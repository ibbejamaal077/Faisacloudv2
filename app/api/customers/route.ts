import { type NextRequest, NextResponse } from "next/server"
import { getAllCustomers, searchCustomers, addCustomer } from "@/lib/sales"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("search")

    if (query) {
      const customers = searchCustomers(query)
      return NextResponse.json(customers)
    }

    const customers = getAllCustomers()
    return NextResponse.json(customers)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const customerData = await request.json()

    // Validate required fields
    if (!customerData.name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 })
    }

    const newCustomer = addCustomer(customerData)
    return NextResponse.json(newCustomer, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}
