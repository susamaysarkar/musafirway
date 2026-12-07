import { toNumber } from './decimal';

const fmtINR = (val: unknown) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(toNumber(val as number));

export function buildPrintableInvoiceHtml(booking: any, siteConfig: any): string {
  const customer = booking.customer || {};
  const payments = booking.payments || [];
  const travellers = booking.travellers || [];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${booking.invoiceNumber} — ${siteConfig?.brandName || 'MusafirWay'}</title>
  <style>
    * { box-sizing: border-box; font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    body { margin: 0; padding: 36px; background: #f8f6f1; color: #1b2420; }
    .sheet { max-width: 860px; margin: 0 auto; background: #ffffff; border: 1px solid #e2ddd2; padding: 44px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #162a22; padding-bottom: 24px; }
    .brand { font-size: 26px; font-weight: 700; color: #162a22; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: #64706a; margin-top: 4px; }
    .badge { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; background: #eef3f0; color: #162a22; border-radius: 3px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 28px; }
    .box { background: #fbfaf7; border: 1px solid #e7e3d8; padding: 16px; border-radius: 4px; }
    .label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #7b847f; margin-bottom: 6px; }
    .val { font-size: 13px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-top: 28px; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #5b6660; padding: 10px 12px; border-bottom: 1px solid #d8d2c5; background: #f8f6f1; }
    td { padding: 12px; font-size: 13px; border-bottom: 1px solid #ece8de; }
    .right { text-align: right; }
    .totals { width: 340px; margin-left: auto; margin-top: 20px; }
    .totals-row { display: flex; justify-content: space-between; padding: 7px 0; font-size: 13px; border-bottom: 1px solid #eeeae0; }
    .totals-row.grand { font-weight: 700; font-size: 16px; color: #162a22; border-top: 2px solid #162a22; border-bottom: none; padding-top: 12px; }
    .print-bar { max-width: 860px; margin: 0 auto 16px; display: flex; justify-content: flex-end; gap: 10px; }
    .btn { background: #162a22; color: #fff; border: none; padding: 10px 18px; font-size: 12px; font-weight: 600; cursor: pointer; border-radius: 4px; }
    @media print {
      body { background: #fff; padding: 0; }
      .sheet { border: none; padding: 20px; }
      .print-bar { display: none; }
    }
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">${siteConfig?.brandName || 'MusafirWay'}</div>
        <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#B65D3B;font-weight:700;margin-top:3px;">
          ${siteConfig?.brandTagline || 'Every Journey Has a Story.'}
        </div>
        <div class="sub">${siteConfig?.legalEntityPlaceholder || 'MusafirWay Tour & Travel Management'}</div>
        <div class="sub">${siteConfig?.contactEmail || 'concierge@musafirway.com'} · ${siteConfig?.contactPhone || ''}</div>
      </div>
      <div style="text-align: right;">
        <div class="badge">${booking.bookingStatus.replace(/_/g, ' ')} · ${booking.paymentStatus.replace(/_/g, ' ')}</div>
        <div style="font-size: 18px; font-weight: 700; margin-top: 8px;">TAX INVOICE & CONFIRMATION</div>
        <div class="sub">Invoice #: <strong>${booking.invoiceNumber}</strong></div>
        <div class="sub">Booking Ref: <strong>${booking.bookingCode}</strong></div>
        <div class="sub">Issued: ${new Date(booking.createdAt).toLocaleDateString('en-IN')}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="label">Billed To (Primary Guest)</div>
        <div class="val">
          <strong>${customer.fullName || 'Guest'}</strong> (${customer.customerCode || ''})<br/>
          ${customer.email || ''}<br/>
          ${customer.phone || ''}<br/>
          ${[customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(', ')}
        </div>
      </div>
      <div class="box">
        <div class="label">Journey & Travel Window</div>
        <div class="val">
          <strong>${booking.bookingTitle}</strong><br/>
          Destination: ${booking.destinationName} (${booking.travelScope})<br/>
          Departure: ${new Date(booking.departureDate).toLocaleDateString('en-IN')} → Return: ${new Date(booking.returnDate).toLocaleDateString('en-IN')}<br/>
          Party: ${booking.adults} Adult(s), ${booking.children} Child(ren), ${booking.infants} Infant(s)
        </div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Travellers</th>
          <th class="right">Amount (INR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${booking.bookingTitle}</strong><br/><span style="color:#64706a;font-size:12px;">Land & curated travel arrangements (${booking.destinationName})</span></td>
          <td>${booking.totalTravellers} Pax</td>
          <td class="right">${fmtINR(booking.packageAmountINR)}</td>
        </tr>
        ${
          toNumber(booking.additionalChargesINR) > 0
            ? `<tr><td>Additional Upgrades / Supplements</td><td>—</td><td class="right">${fmtINR(booking.additionalChargesINR)}</td></tr>`
            : ''
        }
        ${
          toNumber(booking.discountAmountINR) > 0
            ? `<tr><td>Less: Approved Promotional / Group Discount</td><td>—</td><td class="right">- ${fmtINR(booking.discountAmountINR)}</td></tr>`
            : ''
        }
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>GST / Applicable Taxes (${toNumber(booking.taxPercent)}%)</span><span>${fmtINR(booking.taxAmountINR)}</span></div>
      <div class="totals-row grand"><span>Total Invoice Amount</span><span>${fmtINR(booking.totalAmountINR)}</span></div>
      <div class="totals-row"><span>Amount Paid to Date</span><span style="color:#157347;font-weight:600;">${fmtINR(booking.amountPaidINR)}</span></div>
      <div class="totals-row"><span>Remaining Balance Due</span><span style="color:#b45309;font-weight:700;">${fmtINR(booking.balanceAmountINR)}</span></div>
    </div>

    ${
      travellers.length > 0
        ? `<div style="margin-top:28px;">
            <div class="label">Confirmed Traveller Manifest</div>
            <table>
              <thead><tr><th>#</th><th>Full Name</th><th>Type</th><th>Age</th><th>ID / Passport</th><th>Room</th></tr></thead>
              <tbody>
                ${travellers
                  .map(
                    (t: any, idx: number) =>
                      `<tr><td>${idx + 1}</td><td>${t.fullName}</td><td>${t.travellerType}</td><td>${t.age || '—'}</td><td>${t.passportOrIdNumber || '—'}</td><td>${t.roomAllocation || '—'}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : ''
    }

    ${
      payments.length > 0
        ? `<div style="margin-top:28px;">
            <div class="label">Recorded Payment Ledger</div>
            <table>
              <thead><tr><th>Receipt #</th><th>Date</th><th>Method</th><th>Reference</th><th>Status</th><th class="right">Amount</th></tr></thead>
              <tbody>
                ${payments
                  .map(
                    (p: any) =>
                      `<tr><td>${p.paymentCode}</td><td>${new Date(p.paidAt).toLocaleDateString('en-IN')}</td><td>${p.paymentMethod}</td><td>${p.transactionReference || '—'}</td><td>${p.status}</td><td class="right">${fmtINR(p.amountINR)}</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>`
        : ''
    }

    <div style="margin-top:34px;padding-top:16px;border-top:1px solid #e2ddd2;font-size:11px;color:#64706a;line-height:1.6;">
      <strong>Terms &amp; Notes:</strong> ${booking.specialRequirements || 'Standard booking terms apply.'} Computer-generated invoice &amp; confirmation record from ${siteConfig?.brandName || 'MusafirWay'} — ${siteConfig?.brandTagline || 'Every Journey Has a Story.'}
    </div>
  </div>
</body>
</html>`;
}
