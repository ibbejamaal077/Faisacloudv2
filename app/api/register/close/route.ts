import { NextResponse } from "next/server"
import { closeRegister, isRegisterOpen } from "@/lib/register"

export async function POST(req: Request) {
  try {
    if (!isRegisterOpen()) return NextResponse.json({ error: "No open register" }, { status: 400 })
    const body = await req.json().catch(() => ({}))
    const closingBalance = Number(body?.closingBalance ?? 0)
    const session = closeRegister(closingBalance)
    return NextResponse.json(session)
  } catch (e) {
    return NextResponse.json({ error: "Failed to close" }, { status: 500 })
  }
}
