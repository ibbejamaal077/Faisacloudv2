import { type NextRequest, NextResponse } from "next/server"
import { generateSalesReport } from "@/lib/reports"
import { getSalesByDateRange } from "@/lib/server-data"

export async function GET(request: NextRequest) {
  try {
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
    const report = generateSalesReport(sales); // Generate report from fetched sales
    return NextResponse.json(report);
  } catch (error) {
    console.error("Error generating sales report:", error);
    return NextResponse.json({ error: "Failed to generate sales report" }, { status: 500 });
  }
}
