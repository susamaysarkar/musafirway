import crypto from 'crypto';

export function generateCode(prefix: string, includeYear = true): string {
  const year = new Date().getFullYear();
  const num = crypto.randomInt(1000, 9999);
  const suffix = crypto.randomBytes(1).toString('hex').toUpperCase();
  return includeYear ? `${prefix}-${year}-${num}${suffix}` : `${prefix}-${num}${suffix}`;
}

export function generatePublicInquiryRef(): string {
  const num = crypto.randomInt(1000, 9999);
  return `INQ-${num}`;
}
