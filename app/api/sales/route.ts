import { type NextRequest, NextResponse } from "next/server"
import { createSale } from "@/lib/sales"
import { updateStock } from "@/lib/inventory"
import { getSession } from "@/lib/auth"
import { hasPermission } from "@/lib/auth" // Added import
import { addSale, getCustomers, updateCustomerData, getSales, clearSales } from "@/lib/server-data" // Assuming server-data wraps the in-memory mocks
import { isRegisterOpen, addSaleToRegister } from "@/lib/register"
import { getProductById } from "@/lib/inventory" // Added import

export async function POST(request: NextRequest) {
  try {
    // Relax auth: allow saving without token in this environment
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "") || undefined
    const session = token ? getSession(token) : null

    if (session && !hasPermission(session.user.role, "cashier")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions" }, { status: 403 })
    }

    const { items, paymentDetails, customerId, customerName } = await request.json()

    // Validate required fields
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Items are required" }, { status: 400 })
    }

    if (!paymentDetails || !paymentDetails.method) {
      return NextResponse.json({ error: "Payment details are required" }, { status: 400 })
    }

    // Normalize payment method to supported set (cash | card | mobile)
    const rawMethod = String(paymentDetails.method || '').toLowerCase()
    const normalizedMethod = rawMethod === 'cash' ? 'cash' : rawMethod === 'card' ? 'card' : 'mobile'
    const normalizedPayment = { ...paymentDetails, method: normalizedMethod }

    // Fallback cashier identity if no session
    const cashierId = session?.user?.id || '0'
    const cashierName = session?.user?.name || 'Guest'

    // Ensure register is open
    if (!isRegisterOpen()) {
      return NextResponse.json({ error: "Register is closed. Open a register before making sales." }, { status: 403 })
    }

    // Create the sale
    const sale = createSale(items, normalizedPayment, cashierId, cashierName, customerId, customerName)

    // Add to register totals
    addSaleToRegister(sale.total)

    // Update customer total purchases
    if (customerId) {
      const customer = getCustomers().find((c) => c.id === customerId);
      if (customer) {
        updateCustomerData(customerId, { totalPurchases: customer.totalPurchases + sale.total });
      }
    }

    // Update inventory stock levels
    for (const item of items) {
      // Directly get product from local inventory functions instead of internal API call
      const product = getProductById(item.productId)
      if (product) {
        const newQuantity = product.quantity - item.quantity
        // Ensure quantity doesn't go below zero
        // Note: This still modifies an in-memory array, so persistence and true concurrency control are not addressed.
        updateStock(item.productId, Math.max(0, newQuantity))
      }
    }

    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    console.error("Error creating sale:", error)
    return NextResponse.json({ error: "Failed to create sale" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const sales = getSales(); // Get all sales from persistent storage
    return NextResponse.json(sales);
  } catch (error) {
    console.error("Error fetching sales:", error);
    return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    clearSales();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error clearing sales:", error);
    return NextResponse.json({ error: "Failed to clear sales" }, { status: 500 });
  }
}
