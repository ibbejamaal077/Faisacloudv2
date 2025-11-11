import { type NextRequest, NextResponse } from "next/server"
import { updateTaxSettings } from "@/lib/settings"

export async function PUT(request: NextRequest) {
  try {
    const updates = await request.json()
    const updatedSettings = updateTaxSettings(updates)
    return NextResponse.json(updatedSettings)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update tax settings" }, { status: 500 })
  }
}
