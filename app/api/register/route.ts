import { NextResponse } from "next/server"
import { getCurrentRegister, isRegisterOpen, openRegister } from "@/lib/register"

export async function GET() {
  try {
    return NextResponse.json({ open: isRegisterOpen(), current: getCurrentRegister() })
  } catch (e) {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const openingBalance = Number(body?.openingBalance ?? 0)
    const openedBy = body?.openedBy || undefined
    const session = openRegister(openingBalance, openedBy)
    return NextResponse.json(session, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to open" }, { status: 400 })
  }
}
