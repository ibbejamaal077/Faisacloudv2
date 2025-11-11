import { type NextRequest, NextResponse } from "next/server"
import { generateProfitLossReport } from "@/lib/reports"
import { getSalesByDateRange } from "@/lib/server-data"
import { getSession, hasPermission } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    const token = authHeader?.replace("Bearer ", "")

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const session = getSession(token)
    if (!session || !hasPermission(session.user.role, "manager")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const startDateParam = searchParams.get("startDate")
    const endDateParam = searchParams.get("endDate")

    if (!startDateParam || !endDateParam) {
      return NextResponse.json({ error: "Start date and end date are required" }, { status: 400 })
    }

    const startDate = new Date(startDateParam)
    const endDate = new Date(endDateParam)

    // Set end date to end of day
    endDate.setHours(23, 59, 59, 999)

    const sales = getSalesByDateRange(startDate, endDate); // Get sales from persistent storage
    const report = generateProfitLossReport(sales); // Generate report from fetched sales
    return NextResponse.json(report);
  } catch (error) {
    console.error("Error generating profit/loss report:", error);
    return NextResponse.json({ error: "Failed to generate profit/loss report" }, { status: 500 });
  }
}
