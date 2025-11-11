import { type NextRequest, NextResponse } from "next/server"
import { updateBusinessHours } from "@/lib/settings"

export async function PUT(request: NextRequest) {
  try {
    const hours = await request.json()
    const updatedHours = updateBusinessHours(hours)
    return NextResponse.json(updatedHours)
  } catch (error) {
    return NextResponse.json({ error: "Failed to update business hours" }, { status: 500 })
  }
}
