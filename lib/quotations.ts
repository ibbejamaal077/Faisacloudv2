import { readFileSync, writeFileSync, existsSync } from "fs"
import path from "path"
import type { CartItem } from "./sales"

export interface QuotationItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number
  total: number
}

export interface Quotation {
  id: string
  customerId?: string
  customerName?: string
  items: QuotationItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  status: "draft" | "sent" | "accepted" | "rejected" | "expired"
  createdAt: Date
  validUntil?: Date
}

const FILE = path.resolve(process.cwd(), ".qodo/quotations.json")
let quotations: Quotation[] = []

function load() {
  if (existsSync(FILE)) {
    try {
      const data = JSON.parse(readFileSync(FILE, "utf-8"))
      quotations = Array.isArray(data)
        ? data.map((q: any) => ({ ...q, createdAt: new Date(q.createdAt), validUntil: q.validUntil ? new Date(q.validUntil) : undefined }))
        : []
    } catch (e) {
      console.error("Failed to load quotations", e)
    }
  }
}

function save() {
  try {
    writeFileSync(FILE, JSON.stringify(quotations, null, 2), "utf-8")
  } catch (e) {
    console.error("Failed to save quotations", e)
  }
}

load()

export function listQuotations(): Quotation[] { return quotations }
export function getQuotation(id: string): Quotation | null { return quotations.find(q => q.id === id) || null }
export function upsertQuotation(q: Quotation): Quotation {
  const idx = quotations.findIndex(x => x.id === q.id)
  if (idx === -1) quotations.push(q); else quotations[idx] = q
  save(); return q
}
export function deleteQuotation(id: string): boolean {
  const idx = quotations.findIndex(x => x.id === id)
  if (idx === -1) return false
  quotations.splice(idx, 1); save(); return true
}

export function generateQuotationId(): string {
  // QUO-000001 increment based on existing
  let max = 0
  for (const q of quotations) {
    const m = /^QUO-(\d{6})$/.exec(q.id)
    if (m) {
      const n = parseInt(m[1], 10)
      if (!Number.isNaN(n)) max = Math.max(max, n)
    }
  }
  const next = (max + 1).toString().padStart(6, "0")
  return `QUO-${next}`
}
