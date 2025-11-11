import { type NextRequest, NextResponse } from "next/server"
import { updateStoreSettings } from "@/lib/settings"

export async function PUT(request: NextRequest) {
  try {
    const updates = await request.json()
    const updatedSettings = updateStoreSettings(updates)
    return NextResponse.json(updatedSettings)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update store settings" }, { status: 500 })
  }
}
