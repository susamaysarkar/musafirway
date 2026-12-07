import { CurrencyCode } from '../types/travel';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUSD: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromUSD: 1, locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rateFromUSD: 0.92, locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rateFromUSD: 0.79, locale: 'en-GB' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', rateFromUSD: 84.5, locale: 'en-IN' },
  AUD: { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', rateFromUSD: 1.53, locale: 'en-AU' },
};

export function convertFromUSD(amountUSD: number, currency: CurrencyCode): number {
  const rate = CURRENCIES[currency]?.rateFromUSD ?? 1;
  const raw = amountUSD * rate;
  if (currency === 'INR') {
    return Math.round(raw / 500) * 500;
  }
  return Math.round(raw / 10) * 10;
}

export function formatPrice(amountUSD: number, currency: CurrencyCode = 'USD'): string {
  const meta = CURRENCIES[currency] || CURRENCIES.USD;
  const converted = currency === 'USD' ? amountUSD : convertFromUSD(amountUSD, currency);

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    maximumFractionDigits: 0,
  }).format(converted);
}
