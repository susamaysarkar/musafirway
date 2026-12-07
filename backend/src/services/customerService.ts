import { CustomerCategory, CustomerStatus, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { toNumber } from '../utils/decimal';
import { generateCode } from '../utils/reference';
import { recordActivity } from '../utils/activity';

export const customerService = {
  async listCustomers(query: { search?: string; category?: string; status?: string }) {
    const where: Prisma.CustomerWhereInput = {
      deletedAt: null,
      ...(query.category && query.category !== 'ALL'
        ? { category: query.category as CustomerCategory }
        : {}),
      ...(query.status && query.status !== 'ALL'
        ? { status: query.status as CustomerStatus }
        : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
              { customerCode: { contains: query.search, mode: 'insensitive' } },
              { city: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        bookings: {
          where: { deletedAt: null },
          orderBy: { departureDate: 'desc' },
          select: {
            id: true,
            bookingCode: true,
            bookingTitle: true,
            destinationName: true,
            departureDate: true,
            bookingStatus: true,
            totalAmountINR: true,
            amountPaidINR: true,
          },
        },
        payments: {
          where: { status: 'COMPLETED' },
          select: { amountINR: true },
        },
      },
    });

    const now = new Date();
    return customers.map((c) => {
      const validBookings = c.bookings.filter((b) => b.bookingStatus !== 'CANCELLED');
      const totalSpendingINR = c.payments.reduce((sum, p) => sum + toNumber(p.amountINR), 0);
      const lastBooking = validBookings[0] || null;
      const upcomingTrip =
        validBookings
          .filter((b) => b.departureDate >= now && b.bookingStatus === 'CONFIRMED')
          .sort((a, b) => a.departureDate.getTime() - b.departureDate.getTime())[0] || null;

      return {
        id: c.id,
        customerCode: c.customerCode,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        whatsapp: c.whatsapp,
        address: c.address,
        city: c.city,
        state: c.state,
        country: c.country,
        category: c.category,
        source: c.source,
        status: c.status,
        notes: c.notes,
        totalBookings: validBookings.length,
        totalSpendingINR,
        lastBooking: lastBooking
          ? {
              id: lastBooking.id,
              bookingCode: lastBooking.bookingCode,
              title: lastBooking.bookingTitle,
              departureDate: lastBooking.departureDate,
            }
          : null,
        upcomingTrip: upcomingTrip
          ? {
              id: upcomingTrip.id,
              bookingCode: upcomingTrip.bookingCode,
              destinationName: upcomingTrip.destinationName,
              departureDate: upcomingTrip.departureDate,
            }
          : null,
        createdAt: c.createdAt,
      };
    });
  },

  async getCustomerProfile(id: string) {
    const customer = await prisma.customer.findFirst({
      where: { id, deletedAt: null },
      include: {
        bookings: {
          where: { deletedAt: null },
          orderBy: { departureDate: 'desc' },
          include: {
            payments: true,
            travellers: true,
          },
        },
        payments: {
          orderBy: { paidAt: 'desc' },
          include: {
            booking: { select: { id: true, bookingCode: true, bookingTitle: true } },
            recordedBy: { select: { id: true, fullName: true } },
          },
        },
        leads: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
        },
        documents: {
          orderBy: { createdAt: 'desc' },
          include: { uploadedBy: { select: { id: true, fullName: true } } },
        },
        communications: {
          orderBy: { occurredAt: 'desc' },
          include: { loggedBy: { select: { id: true, fullName: true } } },
        },
        followUps: {
          orderBy: { scheduledAt: 'desc' },
          include: { assignedTo: { select: { id: true, fullName: true } } },
        },
      },
    });

    if (!customer) throw new AppError('Customer profile not found', 404);

    const activeBookings = customer.bookings.filter((b) => b.bookingStatus !== 'CANCELLED');
    const totalSpendingINR = customer.payments
      .filter((p) => p.status === 'COMPLETED')
      .reduce((sum, p) => sum + toNumber(p.amountINR), 0);
    const outstandingBalanceINR = activeBookings.reduce(
      (sum, b) => sum + toNumber(b.balanceAmountINR),
      0
    );

    return {
      ...customer,
      metrics: {
        totalBookings: activeBookings.length,
        totalSpendingINR,
        outstandingBalanceINR,
        totalEnquiries: customer.leads.length,
        documentsCount: customer.documents.length,
      },
      bookings: customer.bookings.map((b) => ({
        ...b,
        packageAmountINR: toNumber(b.packageAmountINR),
        additionalChargesINR: toNumber(b.additionalChargesINR),
        discountAmountINR: toNumber(b.discountAmountINR),
        taxAmountINR: toNumber(b.taxAmountINR),
        totalAmountINR: toNumber(b.totalAmountINR),
        amountPaidINR: toNumber(b.amountPaidINR),
        balanceAmountINR: toNumber(b.balanceAmountINR),
      })),
      payments: customer.payments.map((p) => ({
        ...p,
        amountINR: toNumber(p.amountINR),
      })),
    };
  },

  async createCustomer(data: any, actorId: string) {
    // Deduplication check by email or phone
    const duplicate = await prisma.customer.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { email: { equals: data.email.trim(), mode: 'insensitive' } },
          { phone: { equals: data.phone.trim() } },
        ],
      },
    });

    if (duplicate) {
      throw new AppError(
        `Customer already exists with matching email or phone (${duplicate.customerCode} — ${duplicate.fullName}).`,
        409,
        'DUPLICATE_CUSTOMER'
      );
    }

    const created = await prisma.customer.create({
      data: {
        customerCode: generateCode('CUS', false),
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        whatsapp: data.whatsapp || data.phone.trim(),
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        country: data.country || 'India',
        category: data.category || 'REGULAR',
        source: data.source || 'WALK_IN',
        status: data.status || 'ACTIVE',
        notes: data.notes || null,
      },
    });

    await recordActivity(prisma, {
      action: 'CUSTOMER_CREATED',
      module: 'Customers',
      entityType: 'Customer',
      entityId: created.id,
      customerId: created.id,
      actorId,
      summary: `Created customer record ${created.customerCode} (${created.fullName})`,
    });

    return created;
  },

  async updateCustomer(id: string, patch: any, actorId: string) {
    const updated = await prisma.customer.update({
      where: { id },
      data: {
        ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
        ...(patch.email !== undefined ? { email: patch.email.toLowerCase() } : {}),
        ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
        ...(patch.whatsapp !== undefined ? { whatsapp: patch.whatsapp } : {}),
        ...(patch.address !== undefined ? { address: patch.address } : {}),
        ...(patch.city !== undefined ? { city: patch.city } : {}),
        ...(patch.state !== undefined ? { state: patch.state } : {}),
        ...(patch.country !== undefined ? { country: patch.country } : {}),
        ...(patch.category !== undefined ? { category: patch.category } : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      },
    });

    await recordActivity(prisma, {
      action: 'CUSTOMER_UPDATED',
      module: 'Customers',
      entityType: 'Customer',
      entityId: updated.id,
      customerId: updated.id,
      actorId,
      summary: `Updated customer profile ${updated.customerCode} (${updated.fullName})`,
    });

    return updated;
  },
};
