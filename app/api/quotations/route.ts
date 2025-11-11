import { NextResponse } from "next/server"
import { listQuotations, upsertQuotation, generateQuotationId } from "@/lib/quotations"

export async function GET() {
  try {
    return NextResponse.json(listQuotations())
  } catch (e) {
    return NextResponse.json({ error: "Failed to load quotations" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const now = new Date()
    const id = generateQuotationId()
    const q = upsertQuotation({
      id,
      customerId: body.customerId,
      customerName: body.customerName,
      items: body.items || [],
      subtotal: body.subtotal ?? 0,
      discountAmount: body.discountAmount ?? 0,
      taxAmount: body.taxAmount ?? 0,
      total: body.total ?? 0,
      status: (body.status as any) || "draft",
      createdAt: now,
      validUntil: body.validUntil ? new Date(body.validUntil) : undefined,
    })
    return NextResponse.json(q, { status: 201 })
  } catch (e) {
    return NextResponse.json({ error: "Failed to create quotation" }, { status: 500 })
  }
}
