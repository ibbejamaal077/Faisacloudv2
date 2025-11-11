import React from "react"
import type { SalesReport } from "@/lib/reports"
import type { Sale } from "@/lib/sales"
import type { ProductSalesData } from "@/lib/reports" // Import ProductSalesData

interface SalesReportTemplateProps {
  salesReport: SalesReport | null;
  salesHistory: Sale[];
  dateRange: { startDate: string; endDate: string };
  store: any; // Assuming store settings are passed
}

export function SalesReportTemplate({ salesReport, salesHistory, dateRange, store }: SalesReportTemplateProps) {
  const fmtCurrency = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sales Report</title>
  <link rel="stylesheet" href="/styles/print.css" />
  <style>
    body { font-family: sans-serif; margin: 20mm; }
    .header { text-align: center; margin-bottom: 20mm; }
    .header h1 { margin: 0; font-size: 24pt; }
    .header p { margin: 2pt 0; font-size: 10pt; }
    .report-details { margin-bottom: 15mm; display: flex; justify-content: space-between; }
    .report-details div { width: 48%; }
    .report-details h2 { font-size: 16pt; margin-bottom: 5mm; }
    .report-details p { font-size: 10pt; margin: 2pt 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 15mm; }
    th, td { border: 1px solid #eee; padding: 8pt; text-align: left; font-size: 9pt; }
    th { background-color: #f5f5f5; }
    .text-right { text-align: right; }
    .summary-table { width: 50%; margin-left: auto; margin-top: 10mm; }
    .summary-table th, .summary-table td { padding: 5pt; }
    .summary-table .total { font-weight: bold; background-color: #f5f5f5; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Sales Report</h1>
    <p>${store?.name || 'Your Company Inc.'}</p>
    <p>${store?.address || '1234 Company St, Company Town, ST 12345'}</p>
    <p>${store?.phone ? 'Phone: ' + store.phone : ''} ${store?.email ? 'Email: ' + store.email : ''}</p>
    <p>Report Period: ${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}</p>
  </div>

  <div class="report-details">
    <div>
      <h2>Key Metrics</h2>
      <p>Total Sales: ${salesReport?.totalSales || 0}</p>
      <p>Total Revenue: ${fmtCurrency(salesReport?.totalRevenue || 0)}</p>
      <p>Total Profit: ${fmtCurrency(salesReport?.totalProfit || 0)}</p>
      <p>Average Order Value: ${fmtCurrency(salesReport?.averageOrderValue || 0)}</p>
    </div>
    <div>
      <h2>Top Selling Products</h2>
      ${salesReport?.topSellingProducts.length ? `
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Quantity Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            ${salesReport.topSellingProducts.map((p: ProductSalesData) => `
              <tr>
                <td>${p.productName}</td>
                <td>${p.quantitySold}</td>
                <td class="text-right">${fmtCurrency(p.revenue)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : '<p>No top selling products data.</p>'}
    </div>
  </div>

  <h2>Sales History</h2>
  ${salesHistory.length ? `
    <table>
      <thead>
        <tr>
          <th>Receipt #</th>
          <th>Date & Time</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Total</th>
          <th>Payment</th>
          <th>Cashier</th>
        </tr>
      </thead>
      <tbody>
        ${salesHistory.map(sale => `
          <tr>
            <td>${sale.receiptNumber}</td>
            <td>${new Date(sale.createdAt).toLocaleString()}</td>
            <td>${sale.customerName || 'Walk-in'}</td>
            <td>${sale.items.length}</td>
            <td class="text-right">${fmtCurrency(sale.total)}</td>
            <td>${sale.paymentMethod.toUpperCase()}</td>
            <td>${sale.cashierName}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : '<p>No sales history data.</p>'}

</body>
</html>`;
}