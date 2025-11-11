import { type NextRequest, NextResponse } from "next/server"
import { getCustomerById, updateCustomer, deleteCustomer, getCustomerStats } from "@/lib/sales"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customer = getCustomerById(params.id)
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    const stats = getCustomerStats(params.id)
    return NextResponse.json({ customer, stats })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch customer" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const updates = await request.json()
    const updatedCustomer = updateCustomer(params.id, updates)

    if (!updatedCustomer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json(updatedCustomer)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update customer" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const deleted = deleteCustomer(params.id)

    if (!deleted) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete customer" }, { status: 500 })
  }
}
