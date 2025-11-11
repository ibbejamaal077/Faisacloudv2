interface CartItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number
  total: number
}

interface Sale {
  id: string
  customerId?: string
  customerName?: string
  items: CartItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMethod: "cash" | "card" | "mobile"
  paymentStatus: "completed" | "pending" | "failed" | "refunded"
  cashierId: string
  cashierName: string
  createdAt: string | Date
  receiptNumber: string
}

interface StoreSettings {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

interface ReceiptTemplateProps {
  sale: Sale;
  store: StoreSettings | null;
}

const fmtCurrency = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2 })

export const ReceiptTemplate = ({ sale, store }: ReceiptTemplateProps): string => {
  const date = new Date(sale.createdAt)
  const itemsRows = sale.items.map(it => `
    <tr>
      <td>${it.quantity.toFixed(2)}</td>
      <td>${it.name}</td>
      <td>${fmtCurrency(it.price)}</td>
      <td>${fmtCurrency(it.total)}</td>
    </tr>
  `).join("")
  const taxable = Math.max(0, sale.subtotal - sale.discountAmount)
  const taxPct = taxable > 0 ? Math.round((sale.taxAmount / taxable) * 10000) / 100 : 0

  return (
    `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Receipt Template</title>
      <style>
        :root {
          --brand:#4a7d6a;
          --card:#ffffff;
          --ink:#333333;
          --muted:#f4f6f5;
        }
        body {
          font-family: Arial, sans-serif;
          margin:0;
          padding:0;
          background:#f9f9f9;
          color:var(--ink);
          font-size:12pt; /* Base font size */
        }

        /* A4 page size styling with safe margins */
        .document {
          background:var(--card);
          border:1px solid #ddd;
          border-radius:12px;
          box-shadow:0 4px 12px rgba(0,0,0,.05);
          padding:20mm; /* 20mm margin inside the page */
          width:210mm;
          min-height:297mm;
          margin:auto;
          box-sizing:border-box;
        }

        /* Header with company info and title */
        .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:40px; }
        .company-info { text-align:left; line-height:2; }
        .company-info p { margin:0; line-height:2; font-size:11pt; }
        .company-info p strong { font-size:16pt; }

        h2 { margin:0; color:var(--brand); font-size:30px; font-weight:700; font-family: Arial, sans-serif; }

        .info-section { display:flex; justify-content:space-between; align-items:flex-start; }
        .bill-to, .quote-details { width:45%; }
        .bill-to strong, .quote-details strong { color:var(--brand); font-size:14px; }
        .bill-to p, .quote-details p { line-height:2; margin:0; font-size:11pt; }
        .quote-details { text-align:right; }

        /* Table */
        table { width:100%; border-collapse:separate; border-spacing:0; margin-top:32px; table-layout:fixed; border-radius:8px; overflow:hidden; font-size:14px; }
        colgroup col:nth-child(1){ width:12%; }
        colgroup col:nth-child(2){ width:54%; }
        colgroup col:nth-child(3){ width:17%; }
        colgroup col:nth-child(4){ width:17%; }

        thead th { background:var(--brand); color:#fff; padding:12px; font-weight:700; font-size:14px; }
        thead th:nth-child(1), thead th:nth-child(2){ text-align:left; }
        thead th:nth-child(3), thead th:nth-child(4){ text-align:right; }

        tbody td { padding:12px; border-bottom:1px solid #ddd; font-size:14px; }
        tbody td:nth-child(1), tbody td:nth-child(2){ text-align:left; }
        tbody td:nth-child(3), tbody td:nth-child(4){ text-align:right; }

        /* Divider before totals */
        tbody tr:last-child td { border-bottom:2px solid var(--brand); }

        /* Tfoot totals perfectly aligned to Amount column */
        tfoot td { padding:8px 12px; font-size:14px; }
        tfoot td:first-child { text-align:right; color:#444; }
        tfoot td:last-child { text-align:right; }
        tfoot tr.total td { font-weight:700; background:#eaf2ee; border-top:1px solid #c9ddd4; }

        /* Print support */
        @media print {
          body { background:#fff; }
          .document { box-shadow:none; border:none; border-radius:0; width:210mm; min-height:297mm; padding:15mm; }
        }

        .terms { font-size:12px; }

        .signature {
          margin-top:120px; /* increased space above */
          border-top:2px solid var(--brand);
          width:250px;
          text-align:center;
          padding-top:10px;
          margin-left:auto;
          margin-right:auto;
          color:var(--brand);
        }
      </style>
    </head>
    <body>
      <div class="document">
        <div class="header">
          <div class="company-info">
            <p><strong>${store?.name || 'FaisaCloud Inc.'}</strong></p>
            <p>${(store?.address || '1234 Company St,').replaceAll('\n','<br>')}</p>
            <p>${store?.phone ? store.phone + '<br>' : ''}</p>
            <p>${store?.email || 'Company Town, ST 12345'}</p>
          </div>
          <h2>RECEIPT</h2>
        </div>

        <div class="info-section">
          <div class="bill-to">
            <p><strong>Bill To</strong></p>
            <p style="font-size:11pt;">${sale.customerName || 'Customer Name'}</p>
            <p style="font-size:11pt;">${sale.customerId || '1234 Customer St,'}</p>
            <p style="font-size:11pt;">Customer Town, ST 12345</p>
          </div>
          <div class="quote-details">
            <p><strong>Receipt #</strong> ${sale.receiptNumber}</p>
            <p><strong>Date</strong> ${new Date(sale.createdAt).toLocaleDateString()}</p>
            <p><strong>Payment method</strong> ${sale.paymentMethod}</p>
          </div>
        </div>

        <table>
          <colgroup>
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>QTY</th>
              <th>Description</th>
              <th>Unit Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">Subtotal</td>
              <td>$${fmtCurrency(sale.subtotal)}</td>
            </tr>
            <tr>
              <td colspan="3">Sales Tax (${taxPct}%)</td>
              <td>$${fmtCurrency(sale.taxAmount)}</td>
            </tr>
            <tr class="total">
              <td colspan="3">Total (USD)</td>
              <td>$${fmtCurrency(sale.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="terms" style="margin-top:40px;">
          <p><strong style="color:var(--brand)">Thank you for your business!</strong></p>
          <p>Please keep this bill for your records.</p>
          <p>Cashier: ${sale.cashierName}</p>
        </div>

        <div class="signature">customer signature</div>
      </div>
    </body>
    </html>`
  )
}