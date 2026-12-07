function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapEmailLayout(params: {
  preheader: string;
  heading: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MusafirWay — Every Journey Has a Story.</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F6F1;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1E2421;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(params.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F6F1;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border:1px solid #E5DFD3;border-radius:6px;overflow:hidden;">
          <tr>
            <td style="background:#17372B;padding:24px 32px;border-bottom:3px solid #B65D3B;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#F8F6F1;letter-spacing:-0.01em;">
                MusafirWay
              </div>
              <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#DFC3AE;margin-top:4px;">
                Every Journey Has a Story.
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px;">
              <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#17372B;">
                ${escapeHtml(params.heading)}
              </h1>
              ${params.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F3EFE6;padding:18px 32px;border-top:1px solid #E5DFD3;font-size:12px;color:#5A625E;line-height:1.6;">
              <strong style="color:#17372B;">MusafirWay</strong> — Every Journey Has a Story.<br />
              Indian &amp; International Journeys · Bespoke Travel Concierge
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildEnquiryConfirmationEmail(data: {
  fullName: string;
  referenceCode: string;
  interestedTourTitle: string;
  preferredDatesText?: string | null;
  travelersSummary?: string;
}): { subject: string; html: string } {
  const subject = `MusafirWay — Enquiry Received (${data.referenceCode})`;
  const html = wrapEmailLayout({
    preheader: `We have received your travel enquiry (${data.referenceCode}) at MusafirWay.`,
    heading: 'Your Travel Consultation Request Is Confirmed',
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.65;">Dear ${escapeHtml(data.fullName)},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.65;">
        Thank you for planning your upcoming journey with <strong>MusafirWay</strong>. A dedicated regional travel specialist has received your request and will prepare tailored itinerary recommendations shortly.
      </p>
      <div style="background:#F8F6F1;border:1px solid #E5DFD3;border-radius:4px;padding:16px;margin:18px 0;font-size:13px;line-height:1.7;">
        <div><strong>Consultation Reference:</strong> ${escapeHtml(data.referenceCode)}</div>
        <div><strong>Journey / Destination:</strong> ${escapeHtml(data.interestedTourTitle)}</div>
        ${data.preferredDatesText ? `<div><strong>Preferred Travel Window:</strong> ${escapeHtml(data.preferredDatesText)}</div>` : ''}
        ${data.travelersSummary ? `<div><strong>Travellers:</strong> ${escapeHtml(data.travelersSummary)}</div>` : ''}
      </div>
      <p style="margin:0;font-size:13px;color:#4B5550;line-height:1.6;">
        Warm regards,<br />
        <strong>MusafirWay Concierge Desk</strong><br />
        <em>Every Journey Has a Story.</em>
      </p>
    `,
  });
  return { subject, html };
}

export function buildBookingConfirmationEmail(data: {
  customerName: string;
  bookingCode: string;
  bookingTitle: string;
  destinationName: string;
  departureDate: string;
  returnDate: string;
  totalAmountINR: number;
  paidAmountINR: number;
  balanceAmountINR: number;
  bookingStatus: string;
}): { subject: string; html: string } {
  const fmt = (n: number) => `INR ${Math.round(n).toLocaleString('en-IN')}`;
  const subject = `MusafirWay — Booking Confirmation (${data.bookingCode})`;
  const html = wrapEmailLayout({
    preheader: `Booking ${data.bookingCode} for ${data.bookingTitle} — MusafirWay.`,
    heading: `Booking Dossier: ${data.bookingCode}`,
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.65;">Dear ${escapeHtml(data.customerName)},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.65;">
        Your travel reservation with <strong>MusafirWay</strong> has been updated. Please retain your booking dossier code for itinerary coordination, invoices, and travel support.
      </p>
      <div style="background:#F8F6F1;border:1px solid #E5DFD3;border-radius:4px;padding:16px;margin:18px 0;font-size:13px;line-height:1.75;">
        <div><strong>Booking Reference:</strong> ${escapeHtml(data.bookingCode)}</div>
        <div><strong>Status:</strong> ${escapeHtml(data.bookingStatus.replace(/_/g, ' '))}</div>
        <div><strong>Journey:</strong> ${escapeHtml(data.bookingTitle)} (${escapeHtml(data.destinationName)})</div>
        <div><strong>Travel Dates:</strong> ${escapeHtml(data.departureDate)} to ${escapeHtml(data.returnDate)}</div>
        <div><strong>Total Package Value:</strong> ${escapeHtml(fmt(data.totalAmountINR))}</div>
        <div><strong>Amount Received:</strong> ${escapeHtml(fmt(data.paidAmountINR))}</div>
        <div><strong>Balance Due:</strong> ${escapeHtml(fmt(data.balanceAmountINR))}</div>
      </div>
      <p style="margin:0;font-size:13px;color:#4B5550;line-height:1.6;">
        With appreciation,<br />
        <strong>MusafirWay Reservations &amp; Operations</strong><br />
        <em>Every Journey Has a Story.</em>
      </p>
    `,
  });
  return { subject, html };
}

export function buildStaffRegistrationEmail(data: {
  fullName: string;
  email: string;
  roleLabel: string;
  department: string;
  loginUrl: string;
}): { subject: string; html: string } {
  const subject = 'Welcome to MusafirWay — Staff Account Provisioned';
  const html = wrapEmailLayout({
    preheader: 'Your MusafirWay Admin Console account is ready.',
    heading: 'Welcome to the MusafirWay Team',
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.65;">Hello ${escapeHtml(data.fullName)},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.65;">
        An administrator has provisioned your staff workspace account on the <strong>MusafirWay</strong> Tour &amp; Travel Management Platform.
      </p>
      <div style="background:#F8F6F1;border:1px solid #E5DFD3;border-radius:4px;padding:16px;margin:18px 0;font-size:13px;line-height:1.75;">
        <div><strong>Work Email:</strong> ${escapeHtml(data.email)}</div>
        <div><strong>Assigned Role:</strong> ${escapeHtml(data.roleLabel)}</div>
        <div><strong>Department:</strong> ${escapeHtml(data.department)}</div>
        <div><strong>Admin Sign-In URL:</strong> <a href="${escapeHtml(data.loginUrl)}" style="color:#17372B;">${escapeHtml(data.loginUrl)}</a></div>
      </div>
      <p style="margin:0;font-size:13px;color:#4B5550;line-height:1.6;">
        Please contact your Super Admin for your initial credentials and rotate your password upon first sign-in.
      </p>
    `,
  });
  return { subject, html };
}

export function buildPasswordResetEmail(data: {
  fullName: string;
  email: string;
  resetReference: string;
  loginUrl: string;
}): { subject: string; html: string } {
  const subject = 'MusafirWay — Password Recovery Instructions';
  const html = wrapEmailLayout({
    preheader: 'Password recovery request for your MusafirWay account.',
    heading: 'Password Recovery Request',
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:14px;line-height:1.65;">Hello ${escapeHtml(data.fullName)},</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.65;">
        We received a password recovery request for your <strong>MusafirWay</strong> workspace account (<strong>${escapeHtml(data.email)}</strong>).
      </p>
      <div style="background:#F8F6F1;border:1px solid #E5DFD3;border-radius:4px;padding:16px;margin:18px 0;font-size:13px;line-height:1.75;">
        <div><strong>Recovery Reference:</strong> ${escapeHtml(data.resetReference)}</div>
        <div><strong>Admin Console:</strong> <a href="${escapeHtml(data.loginUrl)}" style="color:#17372B;">${escapeHtml(data.loginUrl)}</a></div>
      </div>
      <p style="margin:0;font-size:13px;color:#4B5550;line-height:1.6;">
        If you did not initiate this request, you can safely ignore this message—your account credentials remain unchanged.
      </p>
    `,
  });
  return { subject, html };
}
