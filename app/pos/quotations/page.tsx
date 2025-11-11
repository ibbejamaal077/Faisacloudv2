"use client"

import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/lib/inventory"
import type { Customer } from "@/lib/sales"
import type { TaxSettings } from "@/lib/settings"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { CustomerForm } from "@/components/customers/customer-form"
import { Search, MoreHorizontal, Package, User2, FileText, Send, Trash2, Eye, Download } from "lucide-react"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { QuotationTemplate } from "@/components/pos/print-templates/quotation-template"
import { useAuth } from "@/hooks/use-auth"

interface QuotationItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number
  total: number
}

interface Quotation {
  id: string
  customerId?: string
  customerName?: string
  items: QuotationItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  status: "draft" | "sent" | "accepted" | "rejected" | "expired"
  createdAt: string | Date
  validUntil?: string | Date
}

interface StoreSettings {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

interface StoreSettings {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

export default function QuotationsPage() {
  const { toast } = useToast()
  const { user } = useAuth()

  // Data
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [taxSettings, setTaxSettings] = useState<TaxSettings | null>(null)

  // Quotation editor state (similar to Sell page)
  const [items, setItems] = useState<QuotationItem[]>([])
  const [productSearch, setProductSearch] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [validUntil, setValidUntil] = useState<string>(() => new Date(Date.now() + 7*24*60*60*1000).toISOString().slice(0,10))
  const [createdAt, setCreatedAt] = useState<string>(() => new Date().toISOString())
  const [quoteId, setQuoteId] = useState<string>("")
  const [status, setStatus] = useState<Quotation["status"]>("draft")
  const [customerFormOpen, setCustomerFormOpen] = useState(false)

  // List of quotations
  const [list, setList] = useState<Quotation[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [editingVisible, setEditingVisible] = useState(false)
  const [store, setStore] = useState<any>(null)

  // Load data
  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, custRes, settingsRes, quotesRes] = await Promise.all([
          fetch("/api/inventory/products"),
          fetch("/api/customers"),
          fetch("/api/settings"),
          fetch("/api/quotations", { cache: "no-store" }),
        ])
        if (prodRes.ok) setProducts(await prodRes.json())
        if (custRes.ok) setCustomers(await custRes.json())
        if (settingsRes.ok) {
          const data = await settingsRes.json()
          setTaxSettings(data.tax as TaxSettings)
        }
        if (quotesRes.ok) setList(await quotesRes.json())
      } catch {
        toast({ title: "Failed to load data", variant: "destructive" })
      }
    }
    load()
  }, [toast])

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch("/api/settings")
        if (res.ok) {
          const data = await res.json()
          setStore(data.store)
        }
      } catch {}
    }
    loadSettings()
  }, [])

  // Derived lists
  const filteredProducts = useMemo(() => {
    const q = productSearch.toLowerCase()
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.barcode ? p.barcode.toLowerCase().includes(q) : false),
    )
  }, [products, productSearch])

  const filteredQuotes = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return list.filter((x) =>
      x.id.toLowerCase().includes(q) ||
      (x.customerName ? x.customerName.toLowerCase().includes(q) : false) ||
      new Date(x.createdAt).toLocaleDateString().toLowerCase().includes(q),
    )
  }, [list, searchTerm])

  // Totals
  const subTotal = useMemo(() => items.reduce((sum, it) => sum + it.price * it.quantity, 0), [items])
  const discountAmount = useMemo(() => items.reduce((sum, it) => sum + (it.price * it.quantity * it.discount) / 100, 0), [items])
  const taxAmount = useMemo(() => {
    const rate = taxSettings ? taxSettings.defaultTaxRate / 100 : 0
    return (subTotal - discountAmount) * rate
  }, [taxSettings, subTotal, discountAmount])
  const total = useMemo(() => subTotal - discountAmount + taxAmount, [subTotal, discountAmount, taxAmount])

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  // Actions similar to Sell page
  const addToItems = (p: Product) => {
    const existing = items.find((i) => i.productId === p.id)
    let next: QuotationItem[]
    if (existing) {
      const qty = existing.quantity + 1
      next = items.map((i) => (i.productId === p.id ? { ...i, quantity: qty, total: i.price * qty * (1 - i.discount / 100) } : i))
    } else {
      const it: QuotationItem = {
        productId: p.id,
        name: p.name,
        sku: p.sku,
        price: p.sellingPrice,
        quantity: 1,
        discount: 0,
        total: p.sellingPrice,
      }
      next = [...items, it]
    }
    setItems(next)
    setProductSearch("")
  }

  const updateQty = (productId: string, qty: number) => {
    if (qty < 1) qty = 1
    setItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: qty, total: i.price * qty * (1 - i.discount / 100) } : i)),
    )
  }

  const updateDiscount = (productId: string, discount: number) => {
    const v = Math.max(0, Math.min(100, discount))
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, discount: v, total: i.price * i.quantity * (1 - v / 100) } : i)))
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }

  const resetEditor = () => {
    setItems([])
    setProductSearch("")
    setSelectedCustomer(null)
    setValidUntil(new Date(Date.now() + 7*24*60*60*1000).toISOString().slice(0,10))
    setCreatedAt(new Date().toISOString())
    setQuoteId("")
    setStatus("draft")
  }

  async function saveQuotation(nextStatus: Quotation["status"]) {
    if (!selectedCustomer) {
      toast({ title: "Customer Required", description: "Select or add a customer before saving a quotation", variant: "destructive" })
      return
    }
    if (items.length === 0) {
      toast({ title: "No Items", description: "Add at least one product to the quotation", variant: "destructive" })
      return
    }

    const payload = {
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      items,
      subtotal: subTotal,
      discountAmount,
      taxAmount,
      total,
      status: nextStatus,
      validUntil,
    }

    try {
      if (!quoteId) {
        const res = await fetch("/api/quotations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error("Failed to save quotation")
        const saved: Quotation = await res.json()
        setQuoteId(saved.id)
        setCreatedAt(new Date(saved.createdAt).toISOString())
        setStatus(saved.status)
        setList((prev) => [saved, ...prev])
        toast({ title: nextStatus === "sent" ? "Quotation Sent" : "Quotation Saved", description: saved.id })
      } else {
        const existing: Quotation = {
          id: quoteId,
          customerId: selectedCustomer.id,
          customerName: selectedCustomer.name,
          items,
          subtotal: subTotal,
          discountAmount,
          taxAmount,
          total,
          status: nextStatus,
          createdAt,
          validUntil,
        }
        const res = await fetch(`/api/quotations/${quoteId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(existing) })
        if (!res.ok) throw new Error("Failed to update quotation")
        const saved: Quotation = await res.json()
        setStatus(saved.status)
        setList((prev) => prev.map((x) => (x.id === saved.id ? saved : x)))
        toast({ title: "Quotation Updated", description: saved.id })
      }
    } catch (e) {
      toast({ title: "Failed to save quotation", variant: "destructive" })
    }
  }

  async function handleSaveNewCustomer(data: Omit<Customer, "id" | "totalPurchases" | "createdAt">) {
    try {
      const res = await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      if (!res.ok) throw new Error("Failed to add customer")
      const created: Customer = await res.json()
      setCustomers((prev) => [...prev, created])
      setSelectedCustomer(created)
      setCustomerFormOpen(false)
      toast({ title: "Customer Added", description: created.name })
    } catch (e) {
      toast({ title: "Failed to add customer", variant: "destructive" })
    }
  }

  function buildQuotationHTML(q: Quotation): string {
    const date = new Date(q.createdAt)
    const itemsRows = q.items.map(it => `
      <tr>
        <td>${it.quantity.toFixed(2)}</td>
        <td>${it.name}</td>
        <td>${fmt(it.price)}</td>
        <td>${fmt(it.total)}</td>
      </tr>
    `).join("")
    const taxable = Math.max(0, q.subtotal - q.discountAmount)
    const taxPct = taxable > 0 ? Math.round((q.taxAmount / taxable) * 10000) / 100 : 0
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Estimate ${q.id}</title>
  <link rel="stylesheet" href="/styles/print.css" />
</head>
<body>
  <div class="document">
    <div class="header">
      <div class="company-info">
        <p><strong>${store?.name || 'Your Company Inc.'}</strong></p>
        <p>${(store?.address || '1234 Company St,').replaceAll('\n','<br>')}</p>
        <p>${store?.phone ? store.phone + '<br>' : ''}</p>
        <p>${store?.email || 'Company Town, ST 12345'}</p>
      </div>
      <h2>ESTIMATE</h2>
    </div>

    <div class="info-section">
      <div class="bill-to">
        <p><strong>To</strong></p>
        <p style="font-size:11pt;">${q.customerName || 'Walk-in'}</p>
        <p style="font-size:11pt;">${q.customerId || ''}</p>
      </div>
      <div class="quote-details">
        <p><strong>Estimate #</strong> ${q.id}</p>
        <p><strong>Estimate date</strong> ${new Date(q.createdAt).toLocaleDateString()}</p>
        <p><strong>Due date</strong> ${q.validUntil ? new Date(q.validUntil).toLocaleDateString() : ''}</p>
      </div>
    </div>

    <table>
      <colgroup>
        <col />
        <col />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <th>QTY</th>
          <th>Description</th>
          <th>Unit Price</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="3">Subtotal</td>
          <td>${fmt(q.subtotal)}</td>
        </tr>
        <tr>
          <td colspan="3">Discount</td>
          <td>${fmt(q.discountAmount)}</td>
        </tr>
        <tr>
          <td colspan="3">Sales Tax (${taxPct}%)</td>
          <td>${fmt(q.taxAmount)}</td>
        </tr>
        <tr class="total">
          <td colspan="3">Total (USD)</td>
          <td>${fmt(q.total)}</td>
        </tr>
      </tfoot>
    </table>

    <div class="terms" style="margin-top:40px;">
      <p><strong style="color:var(--brand)">Terms and Conditions</strong></p>
      <p>Payment is due in 14 days</p>
      <p>Please make checks payable to: ${store?.name || 'Your Company Inc.'}</p>
    </div>

    <div class="signature">customer signature</div>
  </div>
</body>
</html>`
  }

  function downloadQuotation(q: Quotation) {
    const w = window.open("", "_blank")
    if (!w) { alert("Popup blocked. Please allow popups."); return }
    const html = QuotationTemplate({ quotation: q, store: store })
    w.document.open(); w.document.write(html); w.document.close()
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <FileText className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Quotations</h1>
              <p className="text-sm text-muted-foreground">Create and manage customer quotations</p>
            </div>
          </>
        }
        user={user}
        rightContent={<></>}
      />

      <div className="flex-1">
        {/* Editor Mode */}
        {editingVisible && (
        <>
        <PosTopBar
          leftContent={
            <>
              <FileText className="h-5 w-5 text-blue-600" />
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-xs text-muted-foreground">Quotation No.</div>
                  <div className="font-semibold">{quoteId || "Will be generated on save"}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Created</div>
                  <div className="font-semibold">{new Date(createdAt).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Status</div>
                  <div>
                    <Badge variant={status === "accepted" ? "secondary" : status === "rejected" || status === "expired" ? "destructive" : "default"}>{status}</Badge>
                  </div>
                </div>
              </div>
            </>
          }
          rightContent={
            <>
              <Button variant="outline" onClick={() => setEditingVisible(false)}>Back to History</Button>
              <Button variant="outline" onClick={() => saveQuotation("sent")}><Send className="h-4 w-4 mr-2"/>Send</Button>
              <Button onClick={() => saveQuotation("draft")}>Save</Button>
            </>
          }
        />

        {/* Main Section */}
        <div className="flex flex-1 gap-4 p-6">
          {/* Left Section */}
          <Card className="flex-1 p-4 flex flex-col">
            {/* Search */}
            <div className="flex items-center gap-2 mb-4 relative">
              <div className="relative flex-1">
                <Input
                  id="product-search"
                  placeholder="Search products by name, SKU or barcode"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="pl-8"
                />
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                {productSearch && filteredProducts.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border rounded-md shadow-lg z-30 max-h-72 overflow-auto mt-1">
                    {filteredProducts.slice(0, 12).map((product) => (
                      <button
                        key={product.id}
                        onClick={() => addToItems(product)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <div className="font-medium truncate">{product.name}</div>
                          <div className="text-sm text-gray-600">{fmt(product.sellingPrice)}</div>
                        </div>
                        <div className="text-xs text-gray-500 flex items-center gap-2">
                          <span>{product.sku}</span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-100">In stock: {product.quantity}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-2">Product</th>
                  <th className="text-center p-2">Qty</th>
                  <th className="text-right p-2">Unit Price</th>
                  <th className="text-right p-2">Discount %</th>
                  <th className="text-right p-2">Total</th>
                  <th className="text-center p-2"></th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td className="p-6 text-center text-gray-500" colSpan={6}>
                      No items. Use the search above to add products.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr className="border-t" key={item.productId}>
                      <td className="p-2">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-gray-500">{item.sku}</div>
                      </td>
                      <td className="p-2 text-center">
                        <Input type="number" value={item.quantity} onChange={(e) => updateQty(item.productId, Number(e.target.value || 1))} className="w-20 text-right" />
                      </td>
                      <td className="p-2 text-right">{fmt(item.price)}</td>
                      <td className="p-2 text-right">
                        <Input type="number" value={item.discount} onChange={(e) => updateDiscount(item.productId, Number(e.target.value || 0))} className="w-20 text-right" />
                      </td>
                      <td className="p-2 text-right">{fmt(item.total)}</td>
                      <td className="p-2 text-center">
                        <Button size="sm" variant="outline" onClick={() => removeItem(item.productId)}>Remove</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot className="bg-gray-50 text-sm">
                <tr>
                  <td colSpan={3}></td>
                  <td className="p-2 text-right">Sub Total</td>
                  <td className="p-2 text-right">{fmt(subTotal)}</td>
                  <td></td>
                </tr>
                <tr>
                  <td colSpan={3}></td>
                  <td className="p-2 text-right">Discount</td>
                  <td className="p-2 text-right">{fmt(discountAmount)}</td>
                  <td></td>
                </tr>
                <tr>
                  <td colSpan={3}></td>
                  <td className="p-2 text-right">Tax</td>
                  <td className="p-2 text-right">{fmt(taxAmount)}</td>
                  <td></td>
                </tr>
                <tr className="font-semibold">
                  <td colSpan={3}></td>
                  <td className="p-2 text-right">Total</td>
                  <td className="p-2 text-right">{fmt(total)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </Card>

          {/* Right Section */}
          <Card className="w-80 p-4 space-y-4">
            <div className="space-y-2">
              <Label>Customer</Label>
              <div className="flex items-center gap-2">
                <select
                  className="border rounded px-2 py-2 text-sm flex-1"
                  value={selectedCustomer?.id || ""}
                  onChange={(e) => {
                    const c = customers.find((x) => x.id === e.target.value) || null
                    setSelectedCustomer(c)
                  }}
                >
                  <option value="">Select customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <Button variant="outline" onClick={() => setCustomerFormOpen(true)}>+ New</Button>
              </div>
              {selectedCustomer && (
                <div className="text-xs text-muted-foreground">{selectedCustomer.email || selectedCustomer.phone || ""}</div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Valid Until</Label>
              <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Summary</Label>
              <div className="text-sm flex items-center justify-between"><span>Subtotal</span><span>{fmt(subTotal)}</span></div>
              <div className="text-sm flex items-center justify-between"><span>Discount</span><span>{fmt(discountAmount)}</span></div>
              <div className="text-sm flex items-center justify-between"><span>Tax</span><span>{fmt(taxAmount)}</span></div>
              <div className="text-sm flex items-center justify-between font-semibold"><span>Total</span><span>{fmt(total)}</span></div>
            </div>

            <Button variant="outline" onClick={() => saveQuotation("sent")}><Send className="h-4 w-4 mr-2"/> Send</Button>
            <Button onClick={() => saveQuotation("draft")}>Save Draft</Button>
          </Card>
        </div>
        </>
        )}

        {/* Quotations List (History) */}
        {!editingVisible && (
          <div className="p-6">
            <div className="flex justify-end mb-4">
              <Button onClick={() => { resetEditor(); setEditingVisible(true) }}>New Quotation</Button>
            </div>
            <Card className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  <div className="font-semibold">All Quotations</div>
                </div>
                <div className="relative w-72">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input placeholder="Search quotations..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-8" />
                </div>
              </div>

              <div className="space-y-3">
                {filteredQuotes.map((q) => (
                  <div key={q.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <div className="font-medium">{q.id}</div>
                        <Badge variant={q.status === "accepted" ? "secondary" : q.status === "rejected" || q.status === "expired" ? "destructive" : "default"}>{q.status}</Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">{q.customerName || "Walk-in"} • Created {new Date(q.createdAt).toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">{q.validUntil ? `Valid until ${new Date(q.validUntil).toLocaleDateString()}` : "No expiry"}</div>
                    </div>
                    <div className="text-right mr-4">
                      <div className="font-semibold">{fmt(q.total)}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setQuoteId(q.id)
                          setSelectedCustomer(q.customerId ? customers.find((c) => c.id === q.customerId) || null : null)
                          setItems(q.items)
                          setValidUntil(q.validUntil ? new Date(q.validUntil).toISOString().slice(0,10) : new Date().toISOString().slice(0,10))
                          setCreatedAt(new Date(q.createdAt).toISOString())
                          setStatus(q.status)
                          setEditingVisible(true)
                          window.scrollTo({ top: 0, behavior: "smooth" })
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => downloadQuotation(q)}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const res = await fetch(`/api/quotations/${q.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...q, status: "sent" }) })
                          if (res.ok) {
                            const saved = await res.json()
                            setList((prev) => prev.map((x) => (x.id === saved.id ? saved : x)))
                            toast({ title: "Quotation Sent", description: saved.id })
                          }
                        }}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          if (!confirm("Delete this quotation?")) return
                          const res = await fetch(`/api/quotations/${q.id}`, { method: "DELETE" })
                          if (res.ok) setList((prev) => prev.filter((x) => x.id !== q.id))
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* New Customer Modal */}
      <CustomerForm customer={null} isOpen={customerFormOpen} onClose={() => setCustomerFormOpen(false)} onSave={handleSaveNewCustomer} />
    </div>
  )
}
