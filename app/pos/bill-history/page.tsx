"use client"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Receipt, Search, Eye, Download, RefreshCw, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { ReceiptTemplate } from "@/components/pos/print-templates/receipt-template"
import { useAuth } from "@/hooks/use-auth"

interface CartItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number
  total: number
}

interface Sale {
  id: string
  customerId?: string
  customerName?: string
  items: CartItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMethod: "cash" | "card" | "mobile"
  paymentStatus: "completed" | "pending" | "failed" | "refunded"
  cashierId: string
  cashierName: string
  createdAt: string | Date
  receiptNumber: string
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

export default function BillHistoryPage() {
  const { user } = useAuth()
  const [searchTerm, setSearchTerm] = useState("")
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)
  const [viewSale, setViewSale] = useState<Sale | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [isRefunding, setIsRefunding] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [store, setStore] = useState<any>(null)

  const fmtCurrency = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2 })

  function downloadReceipt(s: Sale) {
    const w = window.open("", "_blank")
    if (!w) {
      alert("Popup blocked. Please allow popups to download/print the receipt.")
      return
    }
    const html = ReceiptTemplate({ sale: s, store: store });
    w.document.open()
    w.document.write(html)
    w.document.close()
  }

  async function refundSale(sale: Sale) {
    if (sale.paymentStatus === "refunded") {
      alert("This sale is already refunded.")
      return
    }
    if (!confirm("Refund this sale? Inventory will be restocked.")) return
    try {
      setIsRefunding(true)
      const res = await fetch(`/api/sales/${sale.id}/refund`, { method: "POST" })
      if (!res.ok) throw new Error("Failed to refund sale")
      const updated: Sale = await res.json()
      setSales((prev) => prev.map((s) => (s.id === sale.id ? { ...s, paymentStatus: "refunded" } : s)))
      setViewSale((vs) => (vs && vs.id === sale.id ? { ...vs, paymentStatus: "refunded" } : vs))
      try {
        localStorage.setItem("pos_inventory_updated_at", new Date().toISOString())
        localStorage.setItem("pos_bill_history_updated_at", new Date().toISOString())
        window.dispatchEvent(new CustomEvent("pos:sale-refunded", { detail: { saleId: sale.id } }))
      } catch (_) {}
      alert("Sale refunded successfully.")
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to refund sale")
    } finally {
      setIsRefunding(false)
    }
  }

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/sales", { cache: "no-store" })
      if (!res.ok) throw new Error("Failed to load bill history")
      const data: Sale[] = await res.json()
      setSales(
        data
          .map((s) => ({ ...s, createdAt: typeof s.createdAt === "string" ? s.createdAt : (s.createdAt as Date).toString() }))
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load bill history")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  // Load store settings for PDF headers
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch('/api/settings')
        if (res.ok) {
          const data = await res.json()
          setStore(data.store)
        }
      } catch {}
    }
    loadSettings()
  }, [])

  // Auto-refresh bill history and alert when a sale is completed
  useEffect(() => {
    const onSale = (_e: Event) => {
      load()
      alert("New sale saved to Bill History.")
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === "pos_bill_history_updated_at") {
        load()
        alert("New sale saved to Bill History.")
      }
    }
    window.addEventListener("pos:sale-completed", onSale as EventListener)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener("pos:sale-completed", onSale as EventListener)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const clearHistory = async () => {
    if (!confirm("This will permanently delete all bills. Continue?")) return
    setClearing(true)
    setError(null)
    try {
      const res = await fetch("/api/sales", { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to clear history")
      setSales([])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to clear history")
    } finally {
      setClearing(false)
    }
  }

  const filtered = useMemo(() => {
    const q = searchTerm.toLowerCase()
    return sales.filter(
      (s) =>
        s.receiptNumber.toLowerCase().includes(q) ||
        (s.customerName ? s.customerName.toLowerCase().includes(q) : false) ||
        s.id.toLowerCase().includes(q),
    )
  }, [sales, searchTerm])

  const statusVariant = (status: Sale["paymentStatus"]) => {
    switch (status) {
      case "completed":
        return "secondary" as const
      case "failed":
        return "destructive" as const
      case "refunded":
        return "destructive" as const
      case "pending":
      default:
        return "default" as const
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <Receipt className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Bill History</h1>
              <p className="text-sm text-muted-foreground">View and manage all transaction receipts</p>
            </div>
          </>
        }
        user={user}
        rightContent={<></>}
      />

      <div className="flex-1 p-6 space-y-6">
        {detailVisible && viewSale && (
          <>
            <PosTopBar
              leftContent={
                <>
                  <Receipt className="h-5 w-5 text-blue-600" />
                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xs text-muted-foreground">Receipt No.</div>
                      <div className="font-semibold">{viewSale.receiptNumber}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Created</div>
                      <div className="font-semibold">{new Date(viewSale.createdAt).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Status</div>
                      <div>
                        <Badge variant={statusVariant(viewSale.paymentStatus)}>{viewSale.paymentStatus}</Badge>
                      </div>
                    </div>
                  </div>
                </>
              }
              user={user}
              rightContent={
                <>
                  <Button variant="outline" onClick={() => setDetailVisible(false)}>Back to History</Button>
                  <Button variant="outline" onClick={() => downloadReceipt(viewSale)}><Download className="h-4 w-4 mr-2"/>Download PDF</Button>
                  <Button variant="destructive" disabled={isRefunding || viewSale.paymentStatus === "refunded"} onClick={() => refundSale(viewSale)}>
                    {isRefunding ? "Refunding..." : viewSale.paymentStatus === "refunded" ? "Refunded" : "Refund"}
                  </Button>
                </>
              }
            />

            {/* Main Section */}
            <div className="flex flex-1 gap-4 p-6">
            {/* Left Section */}
            <Card className="flex-1 p-4 flex flex-col">
              {/* Items Table */}
              <table className="w-full border text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-2">Product</th>
                    <th className="text-center p-2">Qty</th>
                    <th className="text-right p-2">Unit Price</th>
                    <th className="text-right p-2">Discount %</th>
                    <th className="text-right p-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {viewSale.items.length === 0 ? (
                    <tr>
                      <td className="p-6 text-center text-gray-500" colSpan={5}>
                        No items.
                      </td>
                    </tr>
                  ) : (
                    viewSale.items.map((item) => (
                      <tr className="border-t" key={item.productId}>
                        <td className="p-2">
                          <div className="font-medium">{item.name}</div>
                          <div className="text-xs text-gray-500">{item.sku}</div>
                        </td>
                        <td className="p-2 text-center">{item.quantity}</td>
                        <td className="p-2 text-right">{fmtCurrency(item.price)}</td>
                        <td className="p-2 text-right">{item.discount}%</td>
                        <td className="p-2 text-right">{fmtCurrency(item.total)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot className="bg-gray-50 text-sm">
                  <tr>
                    <td colSpan={3}></td>
                    <td className="p-2 text-right">Sub Total</td>
                    <td className="p-2 text-right">{fmtCurrency(viewSale.subtotal)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3}></td>
                    <td className="p-2 text-right">Discount</td>
                    <td className="p-2 text-right">{fmtCurrency(viewSale.discountAmount)}</td>
                  </tr>
                  <tr>
                    <td colSpan={3}></td>
                    <td className="p-2 text-right">Tax</td>
                    <td className="p-2 text-right">{fmtCurrency(viewSale.taxAmount)}</td>
                  </tr>
                  <tr className="font-semibold">
                    <td colSpan={3}></td>
                    <td className="p-2 text-right">Total</td>
                    <td className="p-2 text-right">{fmtCurrency(viewSale.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </Card>

            {/* Right Section */}
            <Card className="w-80 p-4 space-y-4">
              <div className="space-y-2">
                <Label>Customer</Label>
                <div className="font-medium">{viewSale.customerName || "Walk-in"}</div>
              </div>

              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="font-medium">{viewSale.paymentMethod}</div>
              </div>

              <div className="space-y-2">
                <Label>Cashier</Label>
                <div className="font-medium">{viewSale.cashierName}</div>
              </div>

              <div className="space-y-2">
                <Label>Summary</Label>
                <div className="text-sm flex items-center justify-between"><span>Subtotal</span><span>{fmtCurrency(viewSale.subtotal)}</span></div>
                <div className="text-sm flex items-center justify-between"><span>Discount</span><span>{fmtCurrency(viewSale.discountAmount)}</span></div>
                <div className="text-sm flex items-center justify-between"><span>Tax</span><span>{fmtCurrency(viewSale.taxAmount)}</span></div>
                <div className="text-sm flex items-center justify-between font-semibold"><span>Total</span><span>{fmtCurrency(viewSale.total)}</span></div>
              </div>
            </Card>
          </div>
        </>
      )}

      {!detailVisible && (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Transaction History
          </CardTitle>
          <CardDescription>All bills and receipts from your POS system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by receipt number, bill ID or customer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" onClick={load} disabled={loading}>
              <RefreshCw className="h-4 w-4 mr-2" /> {loading ? "Refreshing..." : "Refresh"}
            </Button>
            <Button variant="destructive" onClick={clearHistory} disabled={clearing}>
              <Trash2 className="h-4 w-4 mr-2" /> {clearing ? "Clearing..." : "Clear History"}
            </Button>
          </div>

          {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

          <div className="space-y-4">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">No bills found.</div>
            ) : (
              filtered.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{s.receiptNumber}</h3>
                      <Badge variant={statusVariant(s.paymentStatus)}>{s.paymentStatus}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{s.customerName || "Walk-in"}</p>
                    <p className="text-sm text-muted-foreground">{s.items.length} items • {s.paymentMethod}</p>
                  </div>
                  <div className="text-right mr-4">
                    <p className="font-semibold">{s.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    <p className="text-sm text-muted-foreground">{new Date(s.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setViewSale(s); setDetailVisible(true) }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => downloadReceipt(s)}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
      )}

      {/* Receipt Viewer */}
      <Dialog open={viewOpen} onOpenChange={(o) => { setViewOpen(o); if (!o) setViewSale(null) }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Receipt {viewSale?.receiptNumber}</DialogTitle>
          </DialogHeader>
          {viewSale && (
            <div className="space-y-4">
              {/* Top summary like Sell page */}
              <div className="flex items-center justify-between p-3 border rounded-md">
                <div>
                  <div className="text-xs text-muted-foreground">Receipt</div>
                  <div className="font-semibold">{viewSale.receiptNumber}</div>
                  <div className="text-xs text-muted-foreground">Created {new Date(viewSale.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm">Cashier: {viewSale.cashierName}</div>
                  <div className="text-sm">Payment: {viewSale.paymentMethod}</div>
                  <div className="text-sm">Status: <span className="inline-flex px-2 py-0.5 rounded bg-muted">{viewSale.paymentStatus}</span></div>
                </div>
              </div>

              {/* Two-column layout */}
              <div className="flex gap-4">
                {/* Left: Items table */}
                <div className="flex-1 border rounded-md p-3">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-2">Item</th>
                        <th className="text-right p-2">Qty</th>
                        <th className="text-right p-2">Unit</th>
                        <th className="text-right p-2">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewSale.items.map((it) => (
                        <tr key={it.productId} className="border-t">
                          <td className="p-2">{it.name}<div className="text-xs text-muted-foreground">{it.sku}</div></td>
                          <td className="p-2 text-right">{it.quantity}</td>
                          <td className="p-2 text-right">{fmtCurrency(it.price)}</td>
                          <td className="p-2 text-right">{fmtCurrency(it.total)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Right: Summary */}
                <div className="w-80 border rounded-md p-3 space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground">Customer</div>
                    <div className="font-medium">{viewSale.customerName || "Walk-in"}</div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center justify-between"><span>Subtotal</span><span>{fmtCurrency(viewSale.subtotal)}</span></div>
                    <div className="flex items-center justify-between"><span>Discount</span><span>{fmtCurrency(viewSale.discountAmount)}</span></div>
                    <div className="flex items-center justify-between"><span>Tax</span><span>{fmtCurrency(viewSale.taxAmount)}</span></div>
                    <div className="flex items-center justify-between font-semibold"><span>Total</span><span>{fmtCurrency(viewSale.total)}</span></div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => viewSale && downloadReceipt(viewSale)}>Download PDF</Button>
                <Button
                  variant="destructive"
                  disabled={isRefunding || viewSale?.paymentStatus === "refunded"}
                  onClick={() => viewSale && refundSale(viewSale)}
                >
                  {isRefunding ? "Refunding..." : viewSale?.paymentStatus === "refunded" ? "Refunded" : "Refund"}
                </Button>
                <Button onClick={() => setViewOpen(false)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </div>
  )
}
