import { NextResponse } from "next/server"
import { getQuotation, upsertQuotation, deleteQuotation } from "@/lib/quotations"

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const q = getQuotation(params.id)
  if (!q) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(q)
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await req.json()
    const existing = getQuotation(params.id)
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 })
    const updated = upsertQuotation({ ...existing, ...body, validUntil: body.validUntil ? new Date(body.validUntil) : existing.validUntil })
    return NextResponse.json(updated)
  } catch (e) {
    return NextResponse.json({ error: "Failed to update quotation" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = deleteQuotation(params.id)
  return NextResponse.json({ ok })
}
