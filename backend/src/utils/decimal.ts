import { Prisma } from '@prisma/client';

export function toDecimal(val: number | string | Prisma.Decimal | undefined | null): Prisma.Decimal {
  if (val === undefined || val === null || val === '') return new Prisma.Decimal(0);
  if (val instanceof Prisma.Decimal) return val;
  return new Prisma.Decimal(val);
}

export function toNumber(val: Prisma.Decimal | number | string | null | undefined): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  return Number(val);
}

export interface BookingFinancialCalculation {
  packageAmountINR: Prisma.Decimal;
  additionalChargesINR: Prisma.Decimal;
  discountAmountINR: Prisma.Decimal;
  taxPercent: Prisma.Decimal;
  taxAmountINR: Prisma.Decimal;
  totalAmountINR: Prisma.Decimal;
}

/**
 * Exact Decimal-based GST / Tax & Tariff calculation for bookings (INR base).
 */
export function calculateBookingTotals(input: {
  packageAmountINR: number | string | Prisma.Decimal;
  additionalChargesINR?: number | string | Prisma.Decimal;
  discountAmountINR?: number | string | Prisma.Decimal;
  taxPercent?: number | string | Prisma.Decimal;
}): BookingFinancialCalculation {
  const pkg = toDecimal(input.packageAmountINR);
  const add = toDecimal(input.additionalChargesINR ?? 0);
  const disc = toDecimal(input.discountAmountINR ?? 0);
  const taxPct = toDecimal(input.taxPercent ?? 5);

  const taxableSubtotal = Prisma.Decimal.max(new Prisma.Decimal(0), pkg.plus(add).minus(disc));
  const taxAmt = taxableSubtotal.mul(taxPct).div(100).toDecimalPlaces(2);
  const totalAmt = taxableSubtotal.plus(taxAmt).toDecimalPlaces(2);

  return {
    packageAmountINR: pkg.toDecimalPlaces(2),
    additionalChargesINR: add.toDecimalPlaces(2),
    discountAmountINR: disc.toDecimalPlaces(2),
    taxPercent: taxPct.toDecimalPlaces(2),
    taxAmountINR: taxAmt,
    totalAmountINR: totalAmt,
  };
}
