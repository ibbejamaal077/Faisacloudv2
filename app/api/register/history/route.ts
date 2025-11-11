import { NextResponse } from "next/server"
import { getRegisterHistory } from "@/lib/register"

export async function GET() {
  try {
    const history = getRegisterHistory()
    return NextResponse.json(history)
  } catch (e) {
    return NextResponse.json({ error: "Failed to load history" }, { status: 500 })
  }
}
