interface QuotationItem {
  productId: string
  name: string
  sku: string
  price: number
  quantity: number
  discount: number
  total: number
}

interface Quotation {
  id: string
  customerId?: string
  customerName?: string
  items: QuotationItem[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  status: "draft" | "sent" | "accepted" | "rejected" | "expired"
  createdAt: string | Date
  validUntil?: string | Date
}

interface StoreSettings {
  name: string;
  address: string;
  phone?: string;
  email?: string;
}

interface QuotationTemplateProps {
  quotation: Quotation;
  store: StoreSettings | null;
}

const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const QuotationTemplate = ({ quotation, store }: QuotationTemplateProps): string => {
  const date = new Date(quotation.createdAt)
  const itemsRows = quotation.items.map(it => `
    <tr>
      <td>${it.quantity.toFixed(2)}</td>
      <td>${it.name}</td>
      <td>${fmt(it.price)}</td>
      <td>${fmt(it.total)}</td>
    </tr>
  `).join("")
  const taxable = Math.max(0, quotation.subtotal - quotation.discountAmount)
  const taxPct = taxable > 0 ? Math.round((quotation.taxAmount / taxable) * 10000) / 100 : 0

  return (
    `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Estimate Template</title>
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
          <h2>ESTIMATE</h2>
        </div>

        <div class="info-section">
          <div class="bill-to">
            <p><strong>Bill To</strong></p>
            <p style="font-size:11pt;">${quotation.customerName || 'Customer Name'}</p>
            <p style="font-size:11pt;">${quotation.customerId || '1234 Customer St,'}</p>
            <p style="font-size:11pt;">Customer Town, ST 12345</p>
          </div>
          <div class="quote-details">
            <p><strong>Estimate #</strong> ${quotation.id}</p>
            <p><strong>Estimate date</strong> ${new Date(quotation.createdAt).toLocaleDateString()}</p>
            <p><strong>Due date</strong> ${quotation.validUntil ? new Date(quotation.validUntil).toLocaleDateString() : ''}</p>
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
              <td>$${fmt(quotation.subtotal)}</td>
            </tr>
            <tr>
              <td colspan="3">Sales Tax (${taxPct}%)</td>
              <td>$${fmt(quotation.taxAmount)}</td>
            </tr>
            <tr class="total">
              <td colspan="3">Total (USD)</td>
              <td>$${fmt(quotation.total)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="terms" style="margin-top:40px;">
          <p><strong style="color:var(--brand)">Terms and Conditions</strong></p>
          <p>Payment is due in 14 days</p>
          <p>Please make checks payable to: ${store?.name || 'Your Company Inc.'}</p>
        </div>

        <div class="signature">customer signature</div>
      </div>
    </body>
    </html>`
  )
}