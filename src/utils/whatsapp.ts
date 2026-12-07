export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '') || '15550192834';
}

export interface WhatsAppContextPayload {
  phone: string;
  brandName: string;
  subject?: string;
  travelers?: number;
  dates?: string;
  duration?: string;
  budget?: string;
  extraNotes?: string;
}

export function buildWhatsAppUrl(payload: WhatsAppContextPayload): string {
  const digits = sanitizeWhatsAppNumber(payload.phone);
  const lines: string[] = [
    `Hello ${payload.brandName} Travel Specialists,`,
    payload.subject
      ? `I would like to enquire about: *${payload.subject}*.`
      : `I would like to speak with a travel specialist about planning an upcoming journey.`,
  ];

  if (payload.duration) lines.push(`• Preferred Duration: ${payload.duration}`);
  if (payload.travelers) lines.push(`• Travelers: ${payload.travelers}`);
  if (payload.dates) lines.push(`• Preferred Window: ${payload.dates}`);
  if (payload.budget) lines.push(`• Indicative Budget: ${payload.budget}`);
  if (payload.extraNotes) lines.push(`• Notes: ${payload.extraNotes}`);

  lines.push('Could we schedule a brief consultation or share a tailored proposal?');

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${digits}?text=${encoded}`;
}
