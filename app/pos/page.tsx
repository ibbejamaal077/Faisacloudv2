"use client"

import { useEffect, useMemo, useState } from "react"
import { UserSubscription } from '@/lib/subscription-types';

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import type { Product } from "@/lib/inventory"
import type { CartItem, Customer } from "@/lib/sales"
import type { TaxSettings } from "@/lib/settings"
import { MoreHorizontal, Search, Plus, Pencil, Globe, ShoppingBag, Tag } from "lucide-react"
import { CustomerForm } from "@/components/customers/customer-form"
import { useRouter } from "next/navigation"
import { PosTopBar } from "@/components/pos/pos-top-bar" // Import the new component

interface BillState {
  id: number
  cartItems: CartItem[]
  discountPct: number
  paymentMethod: string
  cashReceived: number
  productFilter: string
  productSearch: string
  customerSearch: string
  selectedCustomer: Customer | null
  cashAutoFill: boolean
}

export default function POSCheckout() {
  // New customer dialog state
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false)

  // Handler to add new customer to state
  const handleAddCustomer = async (customerData: Omit<Customer, "id" | "totalPurchases" | "createdAt">) => {
    try {
      const token = localStorage.getItem("pos_token") || undefined
      const headers: HeadersInit = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const res = await fetch("/api/customers", {
        method: "POST",
        headers,
        body: JSON.stringify(customerData),
      })

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to add customer");
      }

      const newCustomer: Customer = await res.json();
      setCustomers((prev) => [...prev, newCustomer]);
      updateActiveBill((b) => ({ ...b, selectedCustomer: newCustomer, customerSearch: newCustomer.name }));
      toast({ title: "Customer added successfully" });
    } catch (error) {
      console.error("Error adding customer:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add customer",
        variant: "destructive",
      });
    }
  };
  const { toast } = useToast()
  const { user } = useAuth()
  const router = useRouter()
  const [userSubscription, setUserSubscription] = useState<UserSubscription | null>(null);

  // Data
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])

  // ...existing code...
  const [taxSettings, setTaxSettings] = useState<TaxSettings | null>(null)
  const [registerOpen, setRegisterOpen] = useState<boolean>(true)
  const [openingBalance, setOpeningBalance] = useState<number>(0)
  const [checkingRegister, setCheckingRegister] = useState(true)

  // Multi-bill management
  const [bills, setBills] = useState<BillState[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pos_multi_bills")
      if (saved) {
        const parsed = JSON.parse(saved) as Array<Partial<BillState> & { cashAutoFill?: boolean }>
        return parsed.map((b) => ({
          id: b.id as number,
          cartItems: (b.cartItems as CartItem[]) || [],
          discountPct: (b.discountPct as number) ?? 0,
          paymentMethod: (b.paymentMethod as string) || "cash",
          cashReceived: (b.cashReceived as number) ?? 0,
          productFilter: (b.productFilter as string) || "All",
          productSearch: (b.productSearch as string) || "",
          customerSearch: (b.customerSearch as string) || "",
          selectedCustomer: (b.selectedCustomer as Customer | null) ?? null,
          cashAutoFill: b.cashAutoFill ?? true,
        }))
      }
    }
    return [
      {
        id: 1,
        cartItems: [],
        discountPct: 0,
        paymentMethod: "cash",
        cashReceived: 0,
        productFilter: "All",
        productSearch: "",
        customerSearch: "",
        selectedCustomer: null,
        cashAutoFill: true,
      },
    ]
  })
  const [activeBillId, setActiveBillId] = useState<number>(bills[0]?.id || 1)

  // Persist bills
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("pos_multi_bills", JSON.stringify(bills))
    }
  }, [bills])

  const activeBill = bills.find((b) => b.id === activeBillId) || bills[0]

  // Filtered customers for search (must be after activeBill is defined)
  const filteredCustomers = useMemo(() => {
    const q = activeBill.customerSearch.toLowerCase().trim()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
    )
  }, [customers, activeBill.customerSearch])

  // Helpers to update active bill
  const updateActiveBill = (updater: (b: BillState) => BillState) => {
    setBills((prev) => prev.map((b) => (b.id === activeBillId ? updater(b) : b)))
  }

  // Derived lists
  const filteredProducts = useMemo(() => {
    let list = [...products]
    if (activeBill.productFilter !== "All") list = list.filter((p) => p.category === activeBill.productFilter)
    if (activeBill.productSearch) {
      const q = activeBill.productSearch.toLowerCase()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode ? p.barcode.toLowerCase().includes(q) : false),
      )
    }
    return list
  }, [products, activeBill.productFilter, activeBill.productSearch])

  // Derived totals
  const subTotal = useMemo(() => activeBill.cartItems.reduce((sum, it) => sum + it.total, 0), [activeBill.cartItems])
  const discountAmount = useMemo(() => (subTotal * activeBill.discountPct) / 100, [subTotal, activeBill.discountPct])
  const totalTaxes = useMemo(() => {
    if (!taxSettings || taxSettings.taxIncluded) return 0
    return (subTotal - discountAmount) * (taxSettings.defaultTaxRate / 100)
  }, [taxSettings, subTotal, discountAmount])
  const total = useMemo(() => subTotal - discountAmount + totalTaxes, [subTotal, discountAmount, totalTaxes])
  const paymentPending = useMemo(() => Math.max(0, total - activeBill.cashReceived), [total, activeBill.cashReceived])
  const cashBalance = useMemo(() => Math.max(0, activeBill.cashReceived - total), [total, activeBill.cashReceived])

  // Auto-fill cash received from computed total until the user edits it
  useEffect(() => {
    if (activeBill.cashAutoFill) {
      updateActiveBill((b) => ({ ...b, cashReceived: Number(total.toFixed(2)) }))
    }
  }, [total, activeBill.cashAutoFill, activeBillId])

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  // Load initial data
  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem("pos_token") || undefined
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {}
        const [prodRes, custRes, settingsRes, regRes] = await Promise.all([
          fetch("/api/inventory/products", { headers }),
          fetch("/api/customers", { headers }),
          fetch("/api/settings", { headers }),
          fetch("/api/register"),
        ])
        if (prodRes.ok) setProducts(await prodRes.json())
        if (custRes.ok) setCustomers(await custRes.json())
        if (settingsRes.ok) {
          const data = await settingsRes.json()
          setTaxSettings(data.tax as TaxSettings)
        }
        if (regRes.ok) {
          const reg = await regRes.json()
          setRegisterOpen(!!reg.open)
        } else {
          setRegisterOpen(false)
        }
      } catch (e) {
        toast({ title: "Failed to load data", variant: "destructive" })
      } finally {
        setCheckingRegister(false)
      }
    }
    load()
  }, [toast, user])

  useEffect(() => {
    const fetchSubscription = async () => {
      if (user) {
        try {
          const token = localStorage.getItem("pos_token") || undefined;
          const headers: HeadersInit = { "Content-Type": "application/json" };
          if (token) headers["Authorization"] = `Bearer ${token}`;

          const res = await fetch('/api/subscription/current', { headers });
          if (res.ok) {
            const sub = await res.json();
            setUserSubscription(sub);
          }
        } catch (error) {
          console.error('Error fetching subscription:', error);
        }
      }
    };
    fetchSubscription();
  }, [user]);

  // Cart operations
  const addToCart = async (p: Product) => {
    if (p.quantity <= 0) {
      toast({ title: "Out of Stock", description: `${p.name} is currently out of stock`, variant: "destructive" })
      return
    }

    // Feature gating for max_sales
    if (userSubscription) {
      try {
        const token = localStorage.getItem("pos_token") || undefined;
        const headers: HeadersInit = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch('/api/subscription/check', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            feature: 'max_sales',
            value: activeBill.cartItems.length + 1
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (!data.hasAccess) {
            toast({
              title: "Subscription Limit Reached",
              description: "You have reached the maximum number of sales allowed for your current subscription plan. Please upgrade to add more sales.",
              variant: "destructive",
            });
            return;
          }
        }
      } catch (error) {
        console.error('Error checking subscription feature:', error);
        // Allow the sale to proceed if feature check fails
      }
    }

    updateActiveBill((bill) => {
      const existing = bill.cartItems.find((i) => i.productId === p.id)
      let cartItems: CartItem[]
      if (existing) {
        const qty = existing.quantity + 1
        cartItems = bill.cartItems.map((i) =>
          i.productId === p.id ? { ...i, quantity: qty, total: i.price * qty * (1 - i.discount / 100) } : i,
        )
      } else {
        const item: CartItem = {
          productId: p.id,
          name: p.name,
          sku: p.sku,
          price: p.sellingPrice,
          quantity: 1,
          discount: 0,
          total: p.sellingPrice,
        }
        cartItems = [...bill.cartItems, item]
      }
      return { ...bill, cartItems, productSearch: "" }
    })
  }

  const updateQty = (productId: string, qty: number) => {
    if (qty < 1) qty = 1
    updateActiveBill((bill) => ({
      ...bill,
      cartItems: bill.cartItems.map((i) =>
        i.productId === productId ? { ...i, quantity: qty, total: i.price * qty * (1 - i.discount / 100) } : i,
      ),
    }))
  }

  const removeItem = (productId: string) => {
    updateActiveBill((bill) => ({ ...bill, cartItems: bill.cartItems.filter((i) => i.productId !== productId) }))
  }

  const clearActiveBill = () => {
    if (bills.length > 1) {
      const idx = bills.findIndex((b) => b.id === activeBillId)
      const nextBills = bills.filter((b) => b.id !== activeBillId)
      setBills(nextBills)
      setActiveBillId(nextBills[Math.max(0, idx - 1)]?.id || nextBills[0]?.id)
    } else {
      updateActiveBill((bill) => ({
        ...bill,
        cartItems: [],
        discountPct: 0,
        cashReceived: 0,
        productSearch: "",
        customerSearch: "",
        selectedCustomer: null,
        cashAutoFill: true,
      }))
    }
    toast({ title: "Bill Discarded" })
  }

  const newSaleTab = () => {
    const newId = bills.length ? Math.max(...bills.map((b) => b.id)) + 1 : 1
    const newBill: BillState = {
      id: newId,
      cartItems: [],
      discountPct: 0,
      paymentMethod: "cash",
      cashReceived: 0,
      productFilter: "All",
      productSearch: "",
      customerSearch: "",
      selectedCustomer: null,
      cashAutoFill: true,
    }
    setBills((prev) => [...prev, newBill])
    setActiveBillId(newId)
    toast({ title: "New Sale", description: `Opened bill #${newId}` })
  }

  // Add product via Enter
  const onSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && activeBill.productSearch.trim()) {
      const p = filteredProducts[0]
      if (p) addToCart(p)
      else toast({ title: "No product found", variant: "destructive" })
    }
  }

  // Save sale -> Bill History
  const handleSave = async () => {
    if (!registerOpen) {
      toast({ title: "Register Closed", description: "Open a register before saving a sale", variant: "destructive" })
      return
    }
    if (activeBill.cartItems.length === 0) {
      toast({ title: "Empty Cart", description: "Add items to cart before saving", variant: "destructive" })
      return
    }
    if (activeBill.paymentMethod === "cash" && activeBill.cashReceived < total) {
      toast({ title: "Insufficient Payment", description: "Cash received is less than total", variant: "destructive" })
      return
    }

    try {
      const token = localStorage.getItem("pos_token") || undefined
      const headers: HeadersInit = { "Content-Type": "application/json" }
      if (token) headers["Authorization"] = `Bearer ${token}`

      const body = {
        items: activeBill.cartItems,
        paymentDetails: {
          method: activeBill.paymentMethod,
          amountPaid: activeBill.cashReceived,
          changeGiven: cashBalance,
        },
        customerId: activeBill.selectedCustomer?.id,
        customerName: activeBill.selectedCustomer?.name,
      }

      const res = await fetch("/api/sales", { method: "POST", headers, body: JSON.stringify(body) })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.message || "Failed to save sale")
      }
      const saved = await res.json()

      // Update inventory
      await Promise.all(
        activeBill.cartItems.map(async (item) => {
          const p = products.find((x) => x.id === item.productId)
          if (!p) return
          await fetch(`/api/inventory/products/${item.productId}`, {
            method: "PUT",
            headers,
            body: JSON.stringify({ quantity: Math.max(0, p.quantity - item.quantity) }),
          }).catch(() => {})
        }),
      )

      // Reload products
      const reload = await fetch("/api/inventory/products", { headers })
      if (reload.ok) setProducts(await reload.json())

      // Broadcast updates so other pages can react (inventory, bill history)
      try {
        localStorage.setItem("pos_inventory_updated_at", new Date().toISOString())
        localStorage.setItem("pos_bill_history_updated_at", new Date().toISOString())
        window.dispatchEvent(new CustomEvent("pos:sale-completed", { detail: { saleId: saved.id } }))
      } catch (_) {}
      toast({ title: "Sale Completed", description: `Transaction #${saved.id} saved to Bill History` })

      // Close saved bill tab and switch to another or create a new one
      setBills((prev) => prev.filter((b) => b.id !== activeBillId))
      const remaining = bills.filter((b) => b.id !== activeBillId)
      if (remaining.length) setActiveBillId(remaining[0].id)
      else newSaleTab()
    } catch (e) {
      console.error(e)
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed to save", variant: "destructive" })
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault()
        newSaleTab()
      } else if (e.key === "F4") {
        e.preventDefault()
        clearActiveBill()
      } else if (e.key === "Escape") {
        e.preventDefault()
        document.getElementById("product-search")?.focus()
      } else if (e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault()
        handleSave()
      } else if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault()
        document.getElementById("customer-search")?.focus()
      } else if (e.altKey && e.key.toLowerCase() === "r") {
        e.preventDefault()
        document.getElementById("cash-received")?.focus()
      } else if (e.altKey && e.key === "1") {
        e.preventDefault()
        updateActiveBill((b) => ({ ...b, paymentMethod: "cash" }))
      } else if (e.altKey && e.key === "2") {
        e.preventDefault()
        updateActiveBill((b) => ({ ...b, paymentMethod: "card" }))
      } else if (e.altKey && e.key === "3") {
        e.preventDefault()
        updateActiveBill((b) => ({ ...b, paymentMethod: "bank" }))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [activeBillId, bills, cashBalance, total])

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Top Bar */}
      <PosTopBar
        leftContent={
          <button className="p-2" aria-label="Menu">☰</button>
        }
        user={user}
        rightContent={
          <Button className="bg-blue-600 text-white" onClick={() => router.push("/pos/register")}>View Register</Button>
        }
      />

      {/* Bill Tabs and Total */}
      <Card className="flex items-center px-6 py-4 rounded-lg shadow-sm mx-6 mt-6">
        <div className="flex items-center gap-4 overflow-x-auto justify-start w-full">
          {bills.map((b) => (
            <button
              key={b.id}
              onClick={() => setActiveBillId(b.id)}
              className={`flex flex-col items-start px-3 py-1.5 text-sm whitespace-nowrap ${
                activeBillId === b.id ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
              }`}
              title={`Bill #${b.id}`}
            >
              <span className="text-xs text-gray-500">Total</span>
              <span className="font-semibold">{fmt(total)}</span>
            </button>
          ))}
          <Button variant="ghost" onClick={newSaleTab} className="flex flex-col items-start text-sm text-gray-500 hover:bg-transparent hover:text-black">
            <span className="text-lg leading-none">+</span>
            <span>New Sale (F2)</span>
          </Button>
        </div>
      </Card>

      {/* Main Section */}
      <div className="flex flex-1 gap-4 p-6">
        {/* Left Section */}
        <Card className="flex-1 p-4 flex flex-col">
          {/* Search and Actions */}
          <div className="flex items-center gap-2 mb-4 relative">
            <Select value={activeBill.productFilter} onValueChange={(v) => updateActiveBill((b) => ({ ...b, productFilter: v }))}>
              <SelectTrigger className="w-28">
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Electronics">Electronics</SelectItem>
                <SelectItem value="Clothing">Clothing</SelectItem>
                <SelectItem value="Food">Food</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative flex-1">
              <Input
                id="product-search"
                placeholder="Enter product name, brand or barcode (ESC)"
                value={activeBill.productSearch}
                onChange={(e) => updateActiveBill((b) => ({ ...b, productSearch: e.target.value }))}
                onKeyDown={onSearchKeyDown}
                className="pr-10"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              {activeBill.productSearch && filteredProducts.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border rounded-md shadow-lg z-30 max-h-72 overflow-auto mt-1">
                  {filteredProducts.slice(0, 12).map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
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

            <Button variant="outline" onClick={clearActiveBill}>Discard Bill (F4)</Button>
          </div>

          {/* Table */}
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left align-middle p-3 font-semibold">Product</th>
                <th className="text-center align-middle p-3 font-semibold" style={{width: '110px'}}>Qty</th>
                <th className="text-right align-middle p-3 font-semibold" style={{width: '110px'}}>Unit Price</th>
                <th className="text-right align-middle p-3 font-semibold" style={{width: '110px'}}>Total</th>
                <th className="align-middle text-center text-sm" style={{width: '110px'}}></th>
              </tr>
            </thead>
            <tbody>
              {activeBill.cartItems.length === 0 ? (
                <tr>
                  <td className="p-6 text-center text-gray-500" colSpan={5}>
                    No items in the cart. Type in the search above and press Enter or click a suggestion to add.
                  </td>
                </tr>
              ) : (
                activeBill.cartItems.map((item) => (
                  <tr className="border-t hover:bg-gray-50" key={item.productId}>
                    <td className="p-3 text-left align-middle">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500">{item.sku}</div>
                    </td>
                    <td className="p-3 text-center align-middle text-sm">
                      <div className="flex justify-center">
                        <Select value={String(item.quantity)} onValueChange={(v) => updateQty(item.productId, Number(v))}>
                          <SelectTrigger className="w-24 text-center">
                            <SelectValue placeholder={`${item.quantity} pcs`} />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 20 }).map((_, idx) => (
                              <SelectItem key={idx + 1} value={String(idx + 1)}>{idx + 1} pcs</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                    <td className="p-3 text-right align-middle text-sm">{fmt(item.price)}</td>
                    <td className="p-3 text-right align-middle text-sm font-semibold">{fmt(item.total)}</td>
                    <td className="p-3 text-center align-middle text-sm">
                      <div className="flex items-center justify-center h-full">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 p-0 text-gray-900" aria-label="Edit">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => updateQty(item.productId, item.quantity + 1)}>
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => removeItem(item.productId)}>
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-gray-50 text-sm border-t-2">
              <tr>
                <td colSpan={2}></td>
                <td className="p-3 text-right font-medium">Sub Total</td>
                <td className="p-3 text-right font-semibold">{fmt(subTotal)}</td>
                <td></td>
              </tr>
              <tr>
                <td colSpan={2}></td>
                <td className="p-3 text-right font-medium">Discount</td>
                <td className="p-3 text-right font-semibold">
                  <span className="text-green-600 align-middle">{fmt(discountAmount)}</span>
                </td>
                <td className="p-3 text-center align-middle">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-900 h-7 w-7 align-middle inline-flex ml-0"
                    style={{verticalAlign: 'middle', marginLeft: '-4px'}} // reduce gap
                    onClick={() => {
                      const pct = prompt("Enter discount %", String(activeBill.discountPct))
                      if (pct === null) return
                      const n = Math.max(0, Math.min(100, Number(pct) || 0))
                      updateActiveBill((b) => ({ ...b, discountPct: n }))
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
              <tr>
                <td colSpan={2}></td>
                <td className="p-3 text-right font-medium">Total Taxes</td>
                <td className="p-3 text-right font-semibold">{fmt(totalTaxes)}</td>
                <td></td>
              </tr>
              <tr className="font-semibold border-t">
                <td colSpan={2}></td>
                <td className="p-3 text-right text-base">Total</td>
                <td className="p-3 text-right text-lg font-bold text-blue-600">
                  <span className="align-middle">{fmt(total)}</span>
                </td>
                <td className="p-3 text-center align-middle">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-gray-900 h-7 w-7 align-middle inline-flex ml-0"
                    style={{verticalAlign: 'middle', marginLeft: '-4px'}} // reduce gap
                    onClick={() => {
                      const pct = prompt("Enter discount %", String(activeBill.discountPct))
                      if (pct === null) return
                      const n = Math.max(0, Math.min(100, Number(pct) || 0))
                      updateActiveBill((b) => ({ ...b, discountPct: n }))
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            </tfoot>
          </table>

          {/* Options */}
          <div className="flex gap-4 mt-4 flex-wrap">
            <div className="flex flex-col items-center gap-1">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
                <Pencil className="h-5 w-5" />
              </Button>
              <span className="text-xs text-gray-600">Note</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
                <Globe className="h-5 w-5" />
              </Button>
              <span className="text-xs text-gray-600">Currency</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
                <ShoppingBag className="h-5 w-5" />
              </Button>
              <span className="text-xs text-gray-600">No Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
                <Tag className="h-5 w-5" />
              </Button>
              <span className="text-xs text-gray-600">Tags</span>
            </div>
          </div>
        </Card>

        {/* Right Section */}
        <div className="w-96 space-y-4">
          <Card className="p-6 space-y-6">
            <div className="flex justify-end">
              <Button variant="outline" className="flex items-center gap-2" onClick={() => setCustomerDialogOpen(true)}>
                <Plus className="h-4 w-4" /> New Customer
              </Button>
              <CustomerForm
                isOpen={customerDialogOpen}
                onClose={() => setCustomerDialogOpen(false)}
                onSave={handleAddCustomer}
              />
            </div>
            <div className="relative">
              <Input
                id="customer-search"
                placeholder="Enter customer mobile, passport, or name (Alt+C)"
                value={activeBill.customerSearch}
                onChange={(e) => updateActiveBill((b) => ({ ...b, customerSearch: e.target.value }))}
                className="pr-12 border-2 border-gray-200 focus:border-blue-400 transition-colors text-sm text-gray-600 placeholder:text-xs placeholder:text-gray-400"
                autoComplete="off"
              />
              <Search className="absolute right-2 top-[35%] -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              {activeBill.customerSearch && filteredCustomers.length > 0 && (
                <div className="absolute left-0 right-0 top-full bg-white border rounded shadow z-30 max-h-60 overflow-auto mt-1">
                  {filteredCustomers.map((c) => (
                    <button
                      key={c.id}
                      className="w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                      onClick={() => {
                        updateActiveBill((b) => ({ ...b, selectedCustomer: c, customerSearch: c.name }))
                      }}
                    >
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-gray-500">{c.phone} {c.email && `| ${c.email}`}</div>
                    </button>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-500 mt-1">A customer is required for a credit sale.</p>
            </div>
          </Card>

          <Card className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Payment Method</label>
              <Select value={activeBill.paymentMethod} onValueChange={(v) => updateActiveBill((b) => ({ ...b, paymentMethod: v }))}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Cash" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-between items-center">
              <label className="text-sm font-medium" htmlFor="cash-received">Cash Received (Alt+R)</label>
              <Input
                id="cash-received"
                type="number"
                value={activeBill.cashReceived}
                onChange={(e) => updateActiveBill((b) => ({ ...b, cashAutoFill: false, cashReceived: Number(e.target.value || 0) }))}
                className="w-32 text-right"
              />
            </div>

            <div className="flex justify-between mt-2 text-lg">
              <div>
                <p className="text-gray-600 text-xs uppercase">Payment Pending</p>
                <p className="font-bold text-right">{fmt(paymentPending)}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-600 text-xs uppercase">Cash Balance</p>
                <p className="text-green-600 font-bold">{fmt(cashBalance)}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1 bg-blue-600 text-white" onClick={handleSave}>Save Bill (Alt+S)</Button>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom Options */}
      <div className="px-6 pb-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" /> Automatically print bill on save
        </label>
        <div className="mt-4">
          <p className="font-semibold">Keyboard Shortcuts</p>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1 mt-2 text-gray-600">
            <li>F2 – New sale window</li>
            <li>F4 – Dismiss Bill</li>
            <li>ESC – Focus Product Search</li>
            <li>TAB – Focus quantity of last added element</li>
            <li>Alt+P – Print Bill</li>
            <li>Alt+C – Focus Customer Search</li>
            <li>Alt+R – Focus Cash Received</li>
            <li>Alt+S – Save Bill</li>
            <li>Alt+0 – Open Cash Drawer</li>
            <li>Alt+1 – Payment Method Cash</li>
            <li>Alt+2 – Payment Method Card</li>
            <li>Alt+3 – Payment Method Bank Transfer</li>
            <li>Alt+4 – Payment Method Cheque</li>
          </ul>
        </div>
      </div>
    {/* Register overlay */}
      {!checkingRegister && !registerOpen && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white border rounded-lg shadow-lg p-6 w-[420px]">
            <h2 className="text-xl font-semibold mb-2">Open Register</h2>
            <p className="text-sm text-gray-600 mb-4">Enter opening balance to start taking sales.</p>
            <label className="text-sm font-medium" htmlFor="opening-balance">Opening Balance</label>
            <Input
              id="opening-balance"
              type="number"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(Number(e.target.value || 0))}
              className="mt-1 mb-4 text-right"
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={async () => {
                // Attempt to refetch register status (in case another user opened it)
                setCheckingRegister(true)
                try {
                  const res = await fetch("/api/register")
                  if (res.ok) {
                    const data = await res.json()
                    setRegisterOpen(!!data.open)
                  }
                } finally {
                  setCheckingRegister(false)
                }
              }}>Refresh</Button>
              <Button onClick={async () => {
                try {
                  const token = localStorage.getItem("pos_token") || undefined
                  const headers: HeadersInit = { "Content-Type": "application/json" }
                  const payload: any = { openingBalance }
                  if (token) payload.openedBy = { name: "User" }
                  const res = await fetch("/api/register", { method: "POST", headers, body: JSON.stringify(payload) })
                  if (!res.ok) throw new Error("Failed to open register")
                  setRegisterOpen(true)
                  toast({ title: "Register Opened", description: `Opening balance set to ${openingBalance.toFixed(2)}` })
                } catch (e) {
                  toast({ title: "Failed to open register", variant: "destructive" })
                }
              }}>Open Register</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
