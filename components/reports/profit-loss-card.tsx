import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { ProfitLossReport } from "@/lib/reports"

interface ProfitLossCardProps {
  report: ProfitLossReport
}

export function ProfitLossCard({ report }: ProfitLossCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profit & Loss Statement</CardTitle>
        <CardDescription>Financial performance summary</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-medium">Total Revenue</span>
            <span className="text-lg font-bold">${report.revenue.toFixed(2)}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Cost of Goods Sold</span>
            <span className="text-red-600">-${report.costOfGoodsSold.toFixed(2)}</span>
          </div>

          <Separator />

          <div className="flex justify-between items-center">
            <span className="font-medium">Gross Profit</span>
            <div className="text-right">
              <div className={`font-bold ${report.grossProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                ${report.grossProfit.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">{report.grossProfitMargin.toFixed(1)}% margin</div>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Operating Expenses</span>
            <span className="text-red-600">-${report.expenses.toFixed(2)}</span>
          </div>

          <Separator />

          <div className="flex justify-between items-center">
            <span className="font-medium text-lg">Net Profit</span>
            <div className="text-right">
              <div className={`text-xl font-bold ${report.netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
                ${report.netProfit.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">{report.netProfitMargin.toFixed(1)}% margin</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{report.grossProfitMargin.toFixed(1)}%</div>
            <div className="text-sm text-muted-foreground">Gross Margin</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${report.netProfitMargin >= 0 ? "text-green-600" : "text-red-600"}`}>
              {report.netProfitMargin.toFixed(1)}%
            </div>
            <div className="text-sm text-muted-foreground">Net Margin</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
