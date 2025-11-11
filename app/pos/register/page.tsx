"use client"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { DollarSign, Calculator, CalendarClock, User2 } from "lucide-react"

interface RegisterSession {
  id: string
  openedAt: string | Date
  openedBy?: { id?: string; name?: string }
  openingBalance: number
  transactionsTotal: number
  closedAt?: string | Date
  closingBalance?: number
}

export default function RegisterPage() {
  const { toast } = useToast()
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [isOpen, setIsOpen] = useState(false)
  const [session, setSession] = useState<RegisterSession | null>(null)
  const [openingBalance, setOpeningBalance] = useState(0)
  const [closingBalance, setClosingBalance] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const expectedCashOnHand = useMemo(() => {
    if (!session) return 0
    return (session.openingBalance || 0) + (session.transactionsTotal || 0)
  }, [session])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch("/api/register", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setIsOpen(!!data.open)
        setSession(data.current)
        if (data.current && typeof data.current.openingBalance === "number") {
          setClosingBalance(data.current.openingBalance + (data.current.transactionsTotal || 0))
        }
      } else {
        setIsOpen(false)
        setSession(null)
      }
    } catch {
      toast({ title: "Failed to load register", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function openRegister() {
    if (openingBalance < 0) {
      toast({ title: "Invalid balance", description: "Opening balance cannot be negative", variant: "destructive" })
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ openingBalance, openedBy: { name: "User" } }),
      })
      if (!res.ok) throw new Error("Failed to open register")
      toast({ title: "Register Opened", description: `Opening balance: ${fmt(openingBalance)}` })
      await load()
    } catch (e) {
      toast({ title: "Failed to open register", variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  async function closeRegister() {
    setSubmitting(true)
    try {
      const res = await fetch("/api/register/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ closingBalance }),
      })
      if (!res.ok) throw new Error("Failed to close register")
      toast({ title: "Register Closed", description: `Closing balance: ${fmt(closingBalance)}` })
      await load()
    } catch (e) {
      toast({ title: "Failed to close register", variant: "destructive" })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded w-1/3" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-64 bg-muted rounded" />
          <div className="h-64 bg-muted rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <PosTopBar
        leftContent={
          <>
            <Calculator className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Cash Register</h1>
              <p className="text-sm text-muted-foreground">Open and close the cash register and view current session details</p>
            </div>
          </>
        }
        user={user}
        rightContent={<></>}
      />
      <div className="flex-1 p-6 space-y-6">

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Register Status
            </CardTitle>
            <CardDescription>Current register session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isOpen && session ? (
              <div className="space-y-2">
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="px-2 py-0.5 rounded bg-green-100 text-green-700 text-xs">Open</span>
                </div>
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><User2 className="h-4 w-4" /> Opened By</span>
                  <span>{session.openedBy?.name || "Unknown"}</span>
                </div>
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-1"><CalendarClock className="h-4 w-4" /> Opened At</span>
                  <span>{new Date(session.openedAt).toLocaleString()}</span>
                </div>
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Opening Balance</span>
                  <span className="font-medium">{fmt(session.openingBalance)}</span>
                </div>
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Sales Total</span>
                  <span className="font-medium">{fmt(session.transactionsTotal)}</span>
                </div>
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Expected Cash On Hand</span>
                  <span className="font-semibold">{fmt(expectedCashOnHand)}</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-sm flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-xs">Closed</span>
                </div>
                <p className="text-sm text-muted-foreground">No open register session.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              {isOpen ? "Close Register" : "Open Register"}
            </CardTitle>
            <CardDescription>{isOpen ? "End current session and record closing balance" : "Start a new session by entering opening balance"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isOpen ? (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="closing-balance">Closing Balance</Label>
                  <Input
                    id="closing-balance"
                    type="number"
                    value={closingBalance}
                    onChange={(e) => setClosingBalance(Number(e.target.value || 0))}
                    className="text-right"
                  />
                  <div className="text-xs text-muted-foreground">Hint: start with expected cash on hand {fmt(expectedCashOnHand)}</div>
                </div>
                <div className="flex justify-end">
                  <Button variant="destructive" disabled={submitting} onClick={closeRegister}>
                    {submitting ? "Closing..." : "Close Register"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="opening-balance">Opening Balance</Label>
                  <Input
                    id="opening-balance"
                    type="number"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(Number(e.target.value || 0))}
                    className="text-right"
                  />
                </div>
                <div className="flex justify-end">
                  <Button disabled={submitting} onClick={openRegister}>
                    {submitting ? "Opening..." : "Open Register"}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  )
}
