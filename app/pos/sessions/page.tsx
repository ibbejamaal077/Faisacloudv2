"use client"
import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { PosTopBar } from "@/components/pos/pos-top-bar"
import { Clock, Play, Square, BarChart3, CalendarClock, User2, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"

interface RegisterSession {
  id: string
  openedAt: string | Date
  openedBy?: { id?: string; name?: string }
  openingBalance: number
  transactionsTotal: number
  closedAt?: string | Date
  closingBalance?: number
}

export default function RegisterSessionsPage() {
  const { toast } = useToast()
  const { user } = useAuth()
  const [history, setHistory] = useState<RegisterSession[]>([])
  const [currentOpen, setCurrentOpen] = useState<RegisterSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [closingBalance, setClosingBalance] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  const expectedCashOnHand = useMemo(() => {
    if (!currentOpen) return 0
    return (currentOpen.openingBalance || 0) + (currentOpen.transactionsTotal || 0)
  }, [currentOpen])

  async function load() {
    setLoading(true)
    try {
      const [regRes, histRes] = await Promise.all([
        fetch("/api/register", { cache: "no-store" }),
        fetch("/api/register/history", { cache: "no-store" }),
      ])
      if (regRes.ok) {
        const data = await regRes.json()
        setCurrentOpen(data.current || null)
      } else {
        setCurrentOpen(null)
      }
      if (histRes.ok) {
        const list = await histRes.json()
        setHistory(Array.isArray(list) ? list : [])
      }
    } catch (e) {
      toast({ title: "Failed to load sessions", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function closeActive() {
    if (!currentOpen) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/register/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ closingBalance }),
      })
      if (!res.ok) throw new Error("Failed to close register")
      toast({ title: "Register Closed" })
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
        <div className="grid gap-6">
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
            <Clock className="h-5 w-5 text-blue-600" />
            <div>
              <h1 className="text-xl font-bold">Register Sessions</h1>
              <p className="text-sm text-muted-foreground">Track register open/close sessions and totals</p>
            </div>
          </>
        }
        user={user}
        rightContent={<></>}
      />
      <div className="flex-1 p-6 space-y-6">

      {currentOpen ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" /> Active Session
            </CardTitle>
            <CardDescription>Currently open register session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="text-sm flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><User2 className="h-4 w-4" /> Opened By</span>
                <span>{currentOpen.openedBy?.name || "Unknown"}</span>
              </div>
              <div className="text-sm flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><CalendarClock className="h-4 w-4" /> Opened At</span>
                <span>{new Date(currentOpen.openedAt).toLocaleString()}</span>
              </div>
              <div className="text-sm flex items-center justify-between">
                <span className="text-muted-foreground">Opening Balance</span>
                <span className="font-medium">{fmt(currentOpen.openingBalance)}</span>
              </div>
              <div className="text-sm flex items-center justify-between">
                <span className="text-muted-foreground">Sales Total</span>
                <span className="font-medium">{fmt(currentOpen.transactionsTotal)}</span>
              </div>
              <div className="text-sm flex items-center justify-between">
                <span className="text-muted-foreground">Expected Cash</span>
                <span className="font-semibold">{fmt(expectedCashOnHand)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="closing-balance">Closing Balance</label>
              <Input id="closing-balance" type="number" value={closingBalance} onChange={(e) => setClosingBalance(Number(e.target.value || 0))} className="text-right" />
              <div className="text-xs text-muted-foreground">Hint: start with expected cash {fmt(expectedCashOnHand)}</div>
            </div>

            <div className="flex justify-end">
              <Button variant="destructive" disabled={submitting} onClick={closeActive}>
                {submitting ? "Closing..." : (<><Square className="h-4 w-4 mr-2" /> Close Session</>)}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" /> No Active Session
            </CardTitle>
            <CardDescription>Open a register from the Register page to start tracking a new session</CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="secondary">Closed</Badge>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" /> Session History
          </CardTitle>
          <CardDescription>Previous register sessions</CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <div className="text-muted-foreground text-sm">No sessions found.</div>
          ) : (
            <div className="space-y-3">
              {history
                .slice()
                .sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())
                .map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        <Clock className="h-4 w-4" /> {new Date(s.openedAt).toLocaleString()} {s.closedAt ? `- ${new Date(s.closedAt).toLocaleString()}` : ""}
                      </div>
                      <div className="text-xs text-muted-foreground">Opened by {s.openedBy?.name || "Unknown"}</div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Opening</div>
                        <div className="font-medium">{fmt(s.openingBalance)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Sales</div>
                        <div className="font-medium text-green-700">+{fmt(s.transactionsTotal)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">Closing</div>
                        <div className="font-medium">{typeof s.closingBalance === "number" ? fmt(s.closingBalance) : "-"}</div>
                      </div>
                      <Badge variant={s.closedAt ? "secondary" : "default"}>{s.closedAt ? "Closed" : "Open"}</Badge>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
