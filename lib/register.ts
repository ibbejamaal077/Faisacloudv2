import { readFileSync, writeFileSync, existsSync } from "fs"
import path from "path"

export interface RegisterSession {
  id: string
  openedAt: Date
  openedBy?: { id?: string; name?: string }
  openingBalance: number
  transactionsTotal: number
  closedAt?: Date
  closingBalance?: number
}

const REGISTER_FILE = path.resolve(process.cwd(), ".qodo/register.json")

let current: RegisterSession | null = null
let history: RegisterSession[] = []

function load() {
  if (existsSync(REGISTER_FILE)) {
    try {
      const raw = JSON.parse(readFileSync(REGISTER_FILE, "utf-8"))
      current = raw.current
        ? {
            ...raw.current,
            openedAt: new Date(raw.current.openedAt),
            closedAt: raw.current.closedAt ? new Date(raw.current.closedAt) : undefined,
          }
        : null
      history = Array.isArray(raw.history)
        ? raw.history.map((r: any) => ({ ...r, openedAt: new Date(r.openedAt), closedAt: r.closedAt ? new Date(r.closedAt) : undefined }))
        : []
    } catch (e) {
      console.error("Failed to load register file", e)
    }
  }
}

function save() {
  try {
    const data = { current, history }
    writeFileSync(REGISTER_FILE, JSON.stringify(data, null, 2), "utf-8")
  } catch (e) {
    console.error("Failed to save register file", e)
  }
}

load()

export function getCurrentRegister(): RegisterSession | null {
  return current
}

export function getRegisterHistory(): RegisterSession[] {
  return history
}

export function isRegisterOpen(): boolean {
  return current != null && current.closedAt == null
}

export function openRegister(openingBalance: number, openedBy?: { id?: string; name?: string }): RegisterSession {
  if (isRegisterOpen()) throw new Error("A register is already open")
  const session: RegisterSession = {
    id: Date.now().toString(),
    openedAt: new Date(),
    openingBalance: Math.max(0, Number(openingBalance || 0)),
    transactionsTotal: 0,
    openedBy,
  }
  current = session
  history.push(session)
  save()
  return session
}

export function closeRegister(closingBalance: number): RegisterSession {
  if (!isRegisterOpen() || !current) throw new Error("No open register to close")
  const updatedCurrent = { ...current, closedAt: new Date(), closingBalance: Number(closingBalance || 0) }
  current = updatedCurrent
  // Update in history
  const idx = history.findIndex((h) => h.id === updatedCurrent.id)
  if (idx !== -1) history[idx] = updatedCurrent
  save()
  return updatedCurrent
}

export function addSaleToRegister(amount: number) {
  if (!isRegisterOpen() || !current) return
  current.transactionsTotal += Number(amount || 0)
  // Update in history
  const idx = history.findIndex((h) => h.id === current!.id)
  if (idx !== -1) history[idx] = current
  save()
}
