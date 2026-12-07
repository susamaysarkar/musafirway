import { BookingStatus, PaymentStatus, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { sendPlatformEmail } from '../config/mailer';
import { AppError } from '../utils/errors';
import { calculateBookingTotals, toDecimal, toNumber } from '../utils/decimal';
import { generateCode } from '../utils/reference';
import { createSystemNotification, recordActivity } from '../utils/activity';
import { buildBookingConfirmationEmail } from '../utils/emailTemplates';
import { buildPrintableInvoiceHtml } from '../utils/invoiceHtml';

function serializeBookingNumbers(b: any) {
  return {
    ...b,
    packageAmountINR: toNumber(b.packageAmountINR),
    additionalChargesINR: toNumber(b.additionalChargesINR),
    discountAmountINR: toNumber(b.discountAmountINR),
    taxPercent: toNumber(b.taxPercent),
    taxAmountINR: toNumber(b.taxAmountINR),
    totalAmountINR: toNumber(b.totalAmountINR),
    advanceRequiredINR: toNumber(b.advanceRequiredINR),
    amountPaidINR: toNumber(b.amountPaidINR),
    balanceAmountINR: toNumber(b.balanceAmountINR),
    cancellationChargeINR: b.cancellationChargeINR ? toNumber(b.cancellationChargeINR) : null,
    payments: b.payments
      ? b.payments.map((p: any) => ({ ...p, amountINR: toNumber(p.amountINR) }))
      : undefined,
    refunds: b.refunds
      ? b.refunds.map((r: any) => ({ ...r, amountINR: toNumber(r.amountINR) }))
      : undefined,
  };
}

export const bookingService = {
  async listBookings(query: {
    search?: string;
    bookingStatus?: string;
    paymentStatus?: string;
    scope?: string;
  }) {
    const where: Prisma.BookingWhereInput = {
      deletedAt: null,
      ...(query.bookingStatus && query.bookingStatus !== 'ALL'
        ? { bookingStatus: query.bookingStatus as BookingStatus }
        : {}),
      ...(query.paymentStatus && query.paymentStatus !== 'ALL'
        ? { paymentStatus: query.paymentStatus as PaymentStatus }
        : {}),
      ...(query.scope && query.scope !== 'ALL' ? { travelScope: query.scope as any } : {}),
      ...(query.search
        ? {
            OR: [
              { bookingCode: { contains: query.search, mode: 'insensitive' } },
              { invoiceNumber: { contains: query.search, mode: 'insensitive' } },
              { bookingTitle: { contains: query.search, mode: 'insensitive' } },
              { destinationName: { contains: query.search, mode: 'insensitive' } },
              { customer: { fullName: { contains: query.search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const items = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, customerCode: true, fullName: true, email: true, phone: true } },
        assignedTo: { select: { id: true, fullName: true } },
        departure: { select: { id: true, departureCode: true, title: true } },
        _count: { select: { travellers: true, payments: true, documents: true } },
      },
    });

    return items.map(serializeBookingNumbers);
  },

  async getBookingById(id: string) {
    const booking = await prisma.booking.findFirst({
      where: { id, deletedAt: null },
      include: {
        customer: true,
        lead: { select: { id: true, leadCode: true, referenceCode: true } },
        tourPackage: { select: { id: true, slug: true, title: true, durationLabel: true } },
        destination: { select: { id: true, slug: true, name: true } },
        departure: true,
        assignedTo: { select: { id: true, fullName: true, email: true } },
        travellers: true,
        payments: {
          orderBy: { paidAt: 'desc' },
          include: { recordedBy: { select: { id: true, fullName: true } } },
        },
        refunds: {
          orderBy: { createdAt: 'desc' },
          include: { processedBy: { select: { id: true, fullName: true } } },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
          include: { uploadedBy: { select: { id: true, fullName: true } } },
        },
        activityLogs: {
          orderBy: { createdAt: 'desc' },
          take: 15,
          include: { actor: { select: { id: true, fullName: true } } },
        },
      },
    });

    if (!booking) throw new AppError('Booking not found', 404);
    return serializeBookingNumbers(booking);
  },

  async createBooking(data: any, actorId: string) {
    const calc = calculateBookingTotals({
      packageAmountINR: data.packageAmountINR,
      additionalChargesINR: data.additionalChargesINR,
      discountAmountINR: data.discountAmountINR,
      taxPercent: data.taxPercent,
    });

    const totalPax = Number(data.adults || 1) + Number(data.children || 0) + Number(data.infants || 0);

    const created = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.create({
        data: {
          bookingCode: generateCode('BK'),
          invoiceNumber: generateCode('INV'),
          customerId: data.customerId,
          leadId: data.leadId || null,
          tourPackageId: data.tourPackageId || null,
          destinationId: data.destinationId || null,
          departureId: data.departureId || null,
          assignedToId: data.assignedToId || actorId,
          bookingTitle: data.bookingTitle,
          destinationName: data.destinationName,
          travelScope: data.travelScope || 'DOMESTIC',
          departureDate: new Date(data.departureDate),
          returnDate: new Date(data.returnDate),
          adults: Number(data.adults || 2),
          children: Number(data.children || 0),
          infants: Number(data.infants || 0),
          totalTravellers: totalPax,
          currency: data.currency || 'INR',
          packageAmountINR: calc.packageAmountINR,
          additionalChargesINR: calc.additionalChargesINR,
          discountAmountINR: calc.discountAmountINR,
          taxPercent: calc.taxPercent,
          taxAmountINR: calc.taxAmountINR,
          totalAmountINR: calc.totalAmountINR,
          advanceRequiredINR: toDecimal(data.advanceRequiredINR || 0),
          amountPaidINR: new Prisma.Decimal(0),
          balanceAmountINR: calc.totalAmountINR,
          paymentDeadline: data.paymentDeadline ? new Date(data.paymentDeadline) : null,
          bookingStatus: data.bookingStatus || 'PENDING_CONFIRMATION',
          paymentStatus: 'UNPAID',
          confirmedAt: data.bookingStatus === 'CONFIRMED' ? new Date() : null,
          specialRequirements: data.specialRequirements || null,
          internalRemarks: data.internalRemarks || null,
          travellers: data.travellers?.length
            ? {
                create: data.travellers.map((t: any) => ({
                  fullName: t.fullName,
                  age: t.age || null,
                  gender: t.gender || null,
                  travellerType: t.travellerType || 'ADULT',
                  passportOrIdNumber: t.passportOrIdNumber || null,
                  roomAllocation: t.roomAllocation || null,
                  specialRequirements: t.specialRequirements || null,
                })),
              }
            : undefined,
        },
        include: { customer: true },
      });

      await createSystemNotification(tx, {
        type: 'NEW_BOOKING',
        title: `New Booking Created (${booking.bookingCode})`,
        message: `${booking.customer.fullName} — ${booking.bookingTitle}`,
        linkUrl: `/admin/bookings/${booking.id}`,
        entityType: 'Booking',
        entityId: booking.id,
      });

      await recordActivity(tx, {
        action: 'BOOKING_CREATED',
        module: 'Bookings',
        entityType: 'Booking',
        entityId: booking.id,
        bookingId: booking.id,
        customerId: booking.customerId,
        actorId,
        summary: `Created booking ${booking.bookingCode} (${booking.bookingTitle}) for ${booking.customer.fullName}`,
      });

      return booking;
    });

    if (created.customer?.email) {
      const emailPayload = buildBookingConfirmationEmail({
        customerName: created.customer.fullName,
        bookingCode: created.bookingCode,
        bookingTitle: created.bookingTitle,
        destinationName: created.destinationName,
        departureDate: created.departureDate.toISOString().slice(0, 10),
        returnDate: created.returnDate.toISOString().slice(0, 10),
        totalAmountINR: toNumber(created.totalAmountINR),
        paidAmountINR: toNumber(created.amountPaidINR),
        balanceAmountINR: toNumber(created.balanceAmountINR),
        bookingStatus: created.bookingStatus,
      });
      sendPlatformEmail({
        to: created.customer.email,
        subject: emailPayload.subject,
        html: emailPayload.html,
      }).catch(() => undefined);
    }

    return serializeBookingNumbers(created);
  },

  async updateBooking(id: string, patch: any, actorId: string) {
    const existing = await prisma.booking.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new AppError('Booking not found', 404);

    const calc = calculateBookingTotals({
      packageAmountINR: patch.packageAmountINR ?? existing.packageAmountINR,
      additionalChargesINR: patch.additionalChargesINR ?? existing.additionalChargesINR,
      discountAmountINR: patch.discountAmountINR ?? existing.discountAmountINR,
      taxPercent: patch.taxPercent ?? existing.taxPercent,
    });

    const paid = existing.amountPaidINR;
    const balance = Prisma.Decimal.max(new Prisma.Decimal(0), calc.totalAmountINR.minus(paid));

    const adults = patch.adults !== undefined ? Number(patch.adults) : existing.adults;
    const children = patch.children !== undefined ? Number(patch.children) : existing.children;
    const infants = patch.infants !== undefined ? Number(patch.infants) : existing.infants;

    let nextPayStatus = existing.paymentStatus;
    if (existing.paymentStatus !== 'REFUNDED') {
      if (balance.lte(0) && calc.totalAmountINR.gt(0)) nextPayStatus = 'PAID';
      else if (paid.gt(0)) nextPayStatus = 'PARTIALLY_PAID';
      else nextPayStatus = 'UNPAID';
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(patch.travellers)) {
        await tx.bookingTraveller.deleteMany({ where: { bookingId: id } });
        if (patch.travellers.length > 0) {
          await tx.bookingTraveller.createMany({
            data: patch.travellers.map((t: any) => ({
              bookingId: id,
              fullName: t.fullName,
              age: t.age ? Number(t.age) : null,
              gender: t.gender || null,
              travellerType: t.travellerType || 'ADULT',
              passportOrIdNumber: t.passportOrIdNumber || null,
              roomAllocation: t.roomAllocation || null,
              specialRequirements: t.specialRequirements || null,
            })),
          });
        }
      }

      const bk = await tx.booking.update({
        where: { id },
        data: {
          ...(patch.bookingTitle !== undefined ? { bookingTitle: patch.bookingTitle } : {}),
          ...(patch.destinationName !== undefined ? { destinationName: patch.destinationName } : {}),
          ...(patch.departureId !== undefined ? { departureId: patch.departureId || null } : {}),
          ...(patch.assignedToId !== undefined ? { assignedToId: patch.assignedToId || null } : {}),
          ...(patch.departureDate ? { departureDate: new Date(patch.departureDate) } : {}),
          ...(patch.returnDate ? { returnDate: new Date(patch.returnDate) } : {}),
          adults,
          children,
          infants,
          totalTravellers: adults + children + infants,
          packageAmountINR: calc.packageAmountINR,
          additionalChargesINR: calc.additionalChargesINR,
          discountAmountINR: calc.discountAmountINR,
          taxPercent: calc.taxPercent,
          taxAmountINR: calc.taxAmountINR,
          totalAmountINR: calc.totalAmountINR,
          balanceAmountINR: balance,
          paymentStatus: nextPayStatus,
          ...(patch.bookingStatus
            ? {
                bookingStatus: patch.bookingStatus,
                ...(patch.bookingStatus === 'CONFIRMED' && !existing.confirmedAt
                  ? { confirmedAt: new Date() }
                  : {}),
              }
            : {}),
          ...(patch.paymentDeadline !== undefined
            ? { paymentDeadline: patch.paymentDeadline ? new Date(patch.paymentDeadline) : null }
            : {}),
          ...(patch.specialRequirements !== undefined
            ? { specialRequirements: patch.specialRequirements }
            : {}),
          ...(patch.internalRemarks !== undefined ? { internalRemarks: patch.internalRemarks } : {}),
        },
      });

      await recordActivity(tx, {
        action: 'BOOKING_UPDATED',
        module: 'Bookings',
        entityType: 'Booking',
        entityId: bk.id,
        bookingId: bk.id,
        customerId: bk.customerId,
        actorId,
        summary: `Updated booking ${bk.bookingCode} (Status: ${bk.bookingStatus})`,
      });

      return bk;
    });

    return serializeBookingNumbers(updated);
  },

  async cancelBooking(
    id: string,
    params: { reason: string; cancellationChargeINR?: number },
    actorId: string
  ) {
    const existing = await prisma.booking.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new AppError('Booking not found', 404);

    const updated = await prisma.$transaction(async (tx) => {
      const bk = await tx.booking.update({
        where: { id },
        data: {
          bookingStatus: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason: params.reason,
          cancellationChargeINR: toDecimal(params.cancellationChargeINR ?? 0),
          balanceAmountINR: new Prisma.Decimal(0),
        },
      });

      await createSystemNotification(tx, {
        type: 'BOOKING_CANCELLATION',
        title: `Booking Cancelled (${bk.bookingCode})`,
        message: params.reason,
        linkUrl: `/admin/bookings/${bk.id}`,
        entityType: 'Booking',
        entityId: bk.id,
      });

      await recordActivity(tx, {
        action: 'BOOKING_CANCELLED',
        module: 'Bookings',
        entityType: 'Booking',
        entityId: bk.id,
        bookingId: bk.id,
        customerId: bk.customerId,
        actorId,
        summary: `Cancelled booking ${bk.bookingCode}. Reason: ${params.reason}`,
      });

      return bk;
    });

    return serializeBookingNumbers(updated);
  },

  /**
   * Record Payment with strict Decimal balance recalculation & Gateway verification check.
   */
  async recordPayment(data: any, actorId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({
        where: { id: data.bookingId, deletedAt: null },
        include: { customer: true },
      });
      if (!booking) throw new AppError('Booking not found', 404);

      const isGateway = data.paymentMethod === 'ONLINE_GATEWAY';
      const isVerified = isGateway ? Boolean(data.gatewayVerified) : true;
      const recordStatus = isVerified ? 'COMPLETED' : 'PENDING_VERIFICATION';

      const amountDec = toDecimal(data.amountINR);

      const payment = await tx.payment.create({
        data: {
          paymentCode: generateCode('PAY'),
          bookingId: booking.id,
          customerId: booking.customerId,
          recordedById: actorId,
          amountINR: amountDec,
          currency: data.currency || 'INR',
          paymentKind: data.paymentKind || 'PARTIAL',
          paymentMethod: data.paymentMethod || 'UPI',
          status: recordStatus,
          gatewayVerified: isVerified,
          transactionReference: data.transactionReference || null,
          paidAt: data.paidAt ? new Date(data.paidAt) : new Date(),
          notes: data.notes || null,
        },
      });

      if (recordStatus === 'COMPLETED') {
        const allCompleted = await tx.payment.findMany({
          where: { bookingId: booking.id, status: 'COMPLETED' },
          select: { amountINR: true },
        });
        const totalPaid = allCompleted.reduce(
          (acc, p) => acc.plus(p.amountINR),
          new Prisma.Decimal(0)
        );
        const newBalance = Prisma.Decimal.max(
          new Prisma.Decimal(0),
          booking.totalAmountINR.minus(totalPaid)
        );
        const newPayStatus: PaymentStatus = newBalance.lte(0)
          ? 'PAID'
          : totalPaid.gt(0)
          ? 'PARTIALLY_PAID'
          : 'UNPAID';

        await tx.booking.update({
          where: { id: booking.id },
          data: {
            amountPaidINR: totalPaid,
            balanceAmountINR: newBalance,
            paymentStatus: newPayStatus,
            ...(booking.bookingStatus === 'PENDING_CONFIRMATION' &&
            totalPaid.gte(booking.advanceRequiredINR)
              ? { bookingStatus: 'CONFIRMED', confirmedAt: booking.confirmedAt || new Date() }
              : {}),
          },
        });

        await createSystemNotification(tx, {
          type: 'PAYMENT_RECEIVED',
          title: `Payment Received (${payment.paymentCode})`,
          message: `₹${toNumber(amountDec).toLocaleString('en-IN')} recorded for ${booking.bookingCode}`,
          linkUrl: `/admin/bookings/${booking.id}`,
          entityType: 'Payment',
          entityId: payment.id,
        });
      }

      await recordActivity(tx, {
        action: recordStatus === 'COMPLETED' ? 'PAYMENT_RECORDED' : 'GATEWAY_PAYMENT_PENDING_VERIFICATION',
        module: 'Finance',
        entityType: 'Payment',
        entityId: payment.id,
        bookingId: booking.id,
        customerId: booking.customerId,
        actorId,
        summary: `${
          recordStatus === 'COMPLETED' ? 'Recorded' : 'Logged unverified gateway'
        } payment ${payment.paymentCode} of ₹${toNumber(amountDec).toLocaleString('en-IN')} (${payment.paymentMethod})`,
      });

      return { ...payment, amountINR: toNumber(payment.amountINR) };
    });
  },

  async recordRefund(data: any, actorId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findFirst({ where: { id: data.bookingId, deletedAt: null } });
      if (!booking) throw new AppError('Booking not found', 404);

      const refundAmt = toDecimal(data.amountINR);
      const refund = await tx.refund.create({
        data: {
          refundCode: generateCode('RFD'),
          bookingId: booking.id,
          paymentId: data.paymentId || null,
          processedById: actorId,
          amountINR: refundAmt,
          refundMethod: data.refundMethod || 'BANK_TRANSFER',
          transactionReference: data.transactionReference || null,
          reason: data.reason,
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      });

      await tx.booking.update({
        where: { id: booking.id },
        data: { paymentStatus: 'REFUNDED' },
      });

      await recordActivity(tx, {
        action: 'REFUND_PROCESSED',
        module: 'Finance',
        entityType: 'Refund',
        entityId: refund.id,
        bookingId: booking.id,
        customerId: booking.customerId,
        actorId,
        summary: `Processed refund ${refund.refundCode} of ₹${toNumber(refundAmt).toLocaleString('en-IN')} for ${booking.bookingCode}`,
      });

      return { ...refund, amountINR: toNumber(refund.amountINR) };
    });
  },

  async listPaymentsAndFinancials() {
    const [payments, refunds, bookings] = await Promise.all([
      prisma.payment.findMany({
        orderBy: { paidAt: 'desc' },
        include: {
          booking: { select: { id: true, bookingCode: true, bookingTitle: true, destinationName: true } },
          customer: { select: { id: true, fullName: true, customerCode: true } },
          recordedBy: { select: { id: true, fullName: true } },
        },
      }),
      prisma.refund.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          booking: { select: { id: true, bookingCode: true, bookingTitle: true } },
          processedBy: { select: { id: true, fullName: true } },
        },
      }),
      prisma.booking.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          bookingCode: true,
          bookingTitle: true,
          destinationName: true,
          totalAmountINR: true,
          amountPaidINR: true,
          balanceAmountINR: true,
          bookingStatus: true,
          paymentStatus: true,
          paymentDeadline: true,
        },
      }),
    ]);

    const completedRevenueINR = payments
      .filter((p) => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + toNumber(p.amountINR), 0);

    const totalRefundedINR = refunds
      .filter((r) => r.status === 'PROCESSED')
      .reduce((sum, r) => sum + toNumber(r.amountINR), 0);

    const activeBookings = bookings.filter((b) => b.bookingStatus !== 'CANCELLED');
    const pendingReceivablesINR = activeBookings.reduce(
      (sum, b) => sum + toNumber(b.balanceAmountINR),
      0
    );
    const overdueBookings = activeBookings.filter(
      (b) =>
        b.paymentStatus === 'OVERDUE' ||
        (b.paymentDeadline && b.paymentDeadline < new Date() && toNumber(b.balanceAmountINR) > 0)
    );

    return {
      summary: {
        completedRevenueINR,
        netRevenueINR: completedRevenueINR - totalRefundedINR,
        pendingReceivablesINR,
        totalRefundedINR,
        overdueCount: overdueBookings.length,
        overdueAmountINR: overdueBookings.reduce((s, b) => s + toNumber(b.balanceAmountINR), 0),
      },
      payments: payments.map((p) => ({ ...p, amountINR: toNumber(p.amountINR) })),
      refunds: refunds.map((r) => ({ ...r, amountINR: toNumber(r.amountINR) })),
      overdueBookings: overdueBookings.map((b) => ({
        ...b,
        totalAmountINR: toNumber(b.totalAmountINR),
        balanceAmountINR: toNumber(b.balanceAmountINR),
      })),
    };
  },

  async renderInvoiceHtml(bookingId: string) {
    const [booking, siteConfig] = await Promise.all([
      this.getBookingById(bookingId),
      prisma.siteConfig.findUnique({ where: { id: 'default' } }),
    ]);
    return buildPrintableInvoiceHtml(booking, siteConfig);
  },
};
