import bcrypt from 'bcryptjs';
import { Prisma, RoleName } from '@prisma/client';
import { env } from '../config/env';
import { sendPlatformEmail } from '../config/mailer';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { toDecimal, toNumber } from '../utils/decimal';
import { generateCode } from '../utils/reference';
import { recordActivity } from '../utils/activity';
import { buildStaffRegistrationEmail } from '../utils/emailTemplates';

export const operationsEmployeeReportService = {
  // ================= TRAVEL OPERATIONS & DEPARTURES =================
  async listDepartures() {
    const items = await prisma.departure.findMany({
      orderBy: { startDate: 'asc' },
      include: {
        tourPackage: { select: { id: true, title: true, slug: true, durationLabel: true } },
        destination: { select: { id: true, name: true } },
        bookings: {
          where: { deletedAt: null, bookingStatus: { not: 'CANCELLED' } },
          include: {
            customer: { select: { id: true, fullName: true, phone: true } },
            travellers: true,
          },
        },
      },
    });

    return items.map((d) => ({
      ...d,
      bookedSeats: d.bookings.reduce((sum, b) => sum + b.totalTravellers, 0),
      bookings: d.bookings.map((b) => ({
        ...b,
        totalAmountINR: toNumber(b.totalAmountINR),
        balanceAmountINR: toNumber(b.balanceAmountINR),
      })),
    }));
  },

  async upsertDeparture(payload: any, actorId: string) {
    const existing = payload.id
      ? await prisma.departure.findUnique({ where: { id: payload.id } })
      : null;

    const dataObj = {
      title: payload.title,
      tourPackageId: payload.tourPackageId || null,
      destinationId: payload.destinationId || null,
      startDate: new Date(payload.startDate),
      endDate: new Date(payload.endDate),
      capacity: Number(payload.capacity || 14),
      status: payload.status || 'OPEN',
      hotelDetails: payload.hotelDetails || null,
      transportDetails: payload.transportDetails || null,
      pickupDropDetails: payload.pickupDropDetails || null,
      roomAllocationNotes: payload.roomAllocationNotes || null,
      tourGuideName: payload.tourGuideName || null,
      tourGuidePhone: payload.tourGuidePhone || null,
      emergencyContact: payload.emergencyContact || null,
      documentChecklist: (payload.documentChecklist || []) as Prisma.InputJsonValue,
      operationalNotes: payload.operationalNotes || null,
    };

    const saved = existing
      ? await prisma.departure.update({ where: { id: existing.id }, data: dataObj })
      : await prisma.departure.create({
          data: {
            ...dataObj,
            departureCode: generateCode('DEP'),
          },
        });

    await recordActivity(prisma, {
      action: existing ? 'DEPARTURE_UPDATED' : 'DEPARTURE_CREATED',
      module: 'Operations',
      entityType: 'Departure',
      entityId: saved.id,
      actorId,
      summary: `${existing ? 'Updated' : 'Scheduled'} departure ${saved.departureCode} (${saved.title})`,
    });

    return saved;
  },

  // ================= EMPLOYEES & RBAC =================
  async listEmployeesAndRoles() {
    const [users, roles] = await Promise.all([
      prisma.user.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'asc' },
        include: {
          role: { include: { permissions: { include: { permission: true } } } },
          employeeProfile: true,
          assignedLeads: { where: { deletedAt: null }, select: { id: true, status: true } },
          assignedBookings: {
            where: { deletedAt: null, bookingStatus: { not: 'CANCELLED' } },
            select: { id: true, totalAmountINR: true },
          },
          assignedFollowUps: { where: { status: 'PENDING' }, select: { id: true } },
        },
      }),
      prisma.role.findMany({
        include: { permissions: { include: { permission: true } } },
      }),
    ]);

    return {
      employees: users.map((u) => {
        const totalLeads = u.assignedLeads.length;
        const convertedLeads = u.assignedLeads.filter((l) => l.status === 'CONVERTED').length;
        const revenueManagedINR = u.assignedBookings.reduce(
          (sum, b) => sum + toNumber(b.totalAmountINR),
          0
        );

        return {
          id: u.id,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          isActive: u.isActive,
          lastLoginAt: u.lastLoginAt,
          role: u.role.name,
          roleLabel: u.role.label,
          permissions: u.role.permissions.map((rp) => rp.permission.code),
          employeeCode: u.employeeProfile?.employeeCode || 'EMP-NEW',
          department: u.employeeProfile?.department || 'Operations',
          designation: u.employeeProfile?.designation || u.role.label,
          monthlyTargetRevenueINR: u.employeeProfile
            ? toNumber(u.employeeProfile.monthlyTargetRevenueINR)
            : 0,
          metrics: {
            totalLeads,
            convertedLeads,
            conversionRate: totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0,
            bookingsCount: u.assignedBookings.length,
            revenueManagedINR,
            openFollowUps: u.assignedFollowUps.length,
          },
        };
      }),
      roles: roles.map((r) => ({
        id: r.id,
        name: r.name,
        label: r.label,
        description: r.description,
        permissions: r.permissions.map((rp) => rp.permission),
      })),
    };
  },

  async createEmployee(data: any, actorId: string) {
    const existing = await prisma.user.findUnique({
      where: { email: data.email.trim().toLowerCase() },
    });
    if (existing) throw new AppError('An employee with this email already exists.', 409);

    const role = await prisma.role.findUnique({
      where: { name: data.roleName as RoleName },
    });
    if (!role) throw new AppError('Invalid role selected.', 400);

    const passwordHash = await bcrypt.hash(data.password, 12);
    const empCount = await prisma.employeeProfile.count();

    const created = await prisma.user.create({
      data: {
        email: data.email.trim().toLowerCase(),
        passwordHash,
        fullName: data.fullName.trim(),
        phone: data.phone || null,
        isActive: data.isActive ?? true,
        roleId: role.id,
        employeeProfile: {
          create: {
            employeeCode: `EMP-${String(empCount + 1).padStart(3, '0')}`,
            department: data.department,
            designation: data.designation,
            monthlyTargetRevenueINR: toDecimal(data.monthlyTargetRevenueINR || 0),
          },
        },
      },
      include: { role: true, employeeProfile: true },
    });

    await recordActivity(prisma, {
      action: 'EMPLOYEE_CREATED',
      module: 'Employees',
      entityType: 'User',
      entityId: created.id,
      actorId,
      summary: `Added employee ${created.fullName} as ${created.role.label}`,
    });

    const primaryOrigin = env.FRONTEND_URL.split(',')[0].trim().replace(/\/+$/, '');
    const emailPayload = buildStaffRegistrationEmail({
      fullName: created.fullName,
      email: created.email,
      roleLabel: created.role.label,
      department: created.employeeProfile?.department || 'Operations',
      loginUrl: `${primaryOrigin}/admin/login`,
    });
    sendPlatformEmail({
      to: created.email,
      subject: emailPayload.subject,
      html: emailPayload.html,
    }).catch(() => undefined);

    return created;
  },

  async updateEmployee(id: string, patch: any, actorId: string) {
    let roleId: string | undefined;
    if (patch.roleName) {
      const r = await prisma.role.findUnique({ where: { name: patch.roleName as RoleName } });
      if (!r) throw new AppError('Role not found', 400);
      roleId = r.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
        ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
        ...(patch.isActive !== undefined ? { isActive: Boolean(patch.isActive) } : {}),
        ...(roleId ? { roleId } : {}),
        ...(patch.password ? { passwordHash: await bcrypt.hash(patch.password, 12) } : {}),
      },
      include: { role: true },
    });

    if (patch.department || patch.designation || patch.monthlyTargetRevenueINR !== undefined) {
      await prisma.employeeProfile.upsert({
        where: { userId: id },
        update: {
          ...(patch.department ? { department: patch.department } : {}),
          ...(patch.designation ? { designation: patch.designation } : {}),
          ...(patch.monthlyTargetRevenueINR !== undefined
            ? { monthlyTargetRevenueINR: toDecimal(patch.monthlyTargetRevenueINR) }
            : {}),
        },
        create: {
          userId: id,
          employeeCode: generateCode('EMP', false),
          department: patch.department || 'Operations',
          designation: patch.designation || updated.role.label,
          monthlyTargetRevenueINR: toDecimal(patch.monthlyTargetRevenueINR || 0),
        },
      });
    }

    await recordActivity(prisma, {
      action: 'EMPLOYEE_UPDATED',
      module: 'Employees',
      entityType: 'User',
      entityId: id,
      actorId,
      summary: `Updated employee ${updated.fullName} (Role: ${updated.role.label}, Active: ${updated.isActive})`,
    });

    return updated;
  },

  // ================= REPORTS & ANALYTICS =================
  async getComprehensiveReports(params: { from?: string; to?: string }) {
    const dateFilter =
      params.from || params.to
        ? {
            createdAt: {
              ...(params.from ? { gte: new Date(params.from) } : {}),
              ...(params.to ? { lte: new Date(params.to) } : {}),
            },
          }
        : {};

    const [bookings, leads, payments, refunds, customers, employeesData] = await Promise.all([
      prisma.booking.findMany({
        where: { deletedAt: null, ...dateFilter },
        include: { customer: { select: { fullName: true, customerCode: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.lead.findMany({
        where: { deletedAt: null, ...dateFilter },
        include: { assignedTo: { select: { fullName: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.findMany({
        where: params.from || params.to
          ? {
              paidAt: {
                ...(params.from ? { gte: new Date(params.from) } : {}),
                ...(params.to ? { lte: new Date(params.to) } : {}),
              },
            }
          : {},
        include: {
          booking: { select: { bookingCode: true, bookingTitle: true, destinationName: true } },
          customer: { select: { fullName: true } },
        },
        orderBy: { paidAt: 'desc' },
      }),
      prisma.refund.findMany({
        include: { booking: { select: { bookingCode: true, bookingTitle: true } } },
      }),
      customerServiceSummary(),
      this.listEmployeesAndRoles(),
    ]);

    // Destination Performance
    const destPerfMap = new Map<
      string,
      { destination: string; scope: string; enquiries: number; bookings: number; travellers: number; grossRevenueINR: number }
    >();
    for (const l of leads) {
      const key = l.destinationName || 'Custom';
      const row = destPerfMap.get(key) || {
        destination: key,
        scope: l.travelScope,
        enquiries: 0,
        bookings: 0,
        travellers: 0,
        grossRevenueINR: 0,
      };
      row.enquiries += 1;
      destPerfMap.set(key, row);
    }
    for (const b of bookings) {
      const key = b.destinationName || 'Custom';
      const row = destPerfMap.get(key) || {
        destination: key,
        scope: b.travelScope,
        enquiries: 0,
        bookings: 0,
        travellers: 0,
        grossRevenueINR: 0,
      };
      row.bookings += 1;
      if (b.bookingStatus !== 'CANCELLED') {
        row.travellers += b.totalTravellers;
        row.grossRevenueINR += toNumber(b.totalAmountINR);
      }
      destPerfMap.set(key, row);
    }

    // Package Performance
    const pkgPerfMap = new Map<
      string,
      { packageTitle: string; bookings: number; travellers: number; revenueINR: number }
    >();
    for (const b of bookings.filter((x) => x.bookingStatus !== 'CANCELLED')) {
      const row = pkgPerfMap.get(b.bookingTitle) || {
        packageTitle: b.bookingTitle,
        bookings: 0,
        travellers: 0,
        revenueINR: 0,
      };
      row.bookings += 1;
      row.travellers += b.totalTravellers;
      row.revenueINR += toNumber(b.totalAmountINR);
      pkgPerfMap.set(b.bookingTitle, row);
    }

    const cancelledBookings = bookings
      .filter((b) => b.bookingStatus === 'CANCELLED')
      .map((b) => ({
        bookingCode: b.bookingCode,
        customerName: b.customer.fullName,
        bookingTitle: b.bookingTitle,
        cancelledAt: b.cancelledAt,
        reason: b.cancellationReason,
        totalAmountINR: toNumber(b.totalAmountINR),
        cancellationChargeINR: toNumber(b.cancellationChargeINR),
      }));

    // Lead Conversion Funnel
    const conversionFunnel = [
      'NEW',
      'CONTACTED',
      'QUALIFIED',
      'PROPOSAL_SENT',
      'NEGOTIATION',
      'CONVERTED',
      'LOST',
    ].map((stage) => {
      const count = leads.filter((l) => l.status === stage).length;
      return {
        stage,
        leadsCount: count,
        sharePercent: leads.length > 0 ? Math.round((count / leads.length) * 100) : 0,
      };
    });

    // Monthly Financial Summary
    const monthlyMap = new Map<
      string,
      { month: string; bookingsCount: number; invoicedINR: number; collectedINR: number; refundedINR: number }
    >();
    for (const b of bookings.filter((x) => x.bookingStatus !== 'CANCELLED')) {
      const m = b.createdAt.toISOString().slice(0, 7);
      const row = monthlyMap.get(m) || {
        month: m,
        bookingsCount: 0,
        invoicedINR: 0,
        collectedINR: 0,
        refundedINR: 0,
      };
      row.bookingsCount += 1;
      row.invoicedINR += toNumber(b.totalAmountINR);
      monthlyMap.set(m, row);
    }
    for (const p of payments.filter((x) => x.status === 'COMPLETED' && x.paidAt)) {
      const m = p.paidAt!.toISOString().slice(0, 7);
      const row = monthlyMap.get(m) || {
        month: m,
        bookingsCount: 0,
        invoicedINR: 0,
        collectedINR: 0,
        refundedINR: 0,
      };
      row.collectedINR += toNumber(p.amountINR);
      monthlyMap.set(m, row);
    }
    for (const r of refunds) {
      const m = (r.processedAt || r.createdAt).toISOString().slice(0, 7);
      const row = monthlyMap.get(m) || {
        month: m,
        bookingsCount: 0,
        invoicedINR: 0,
        collectedINR: 0,
        refundedINR: 0,
      };
      row.refundedINR += toNumber(r.amountINR);
      monthlyMap.set(m, row);
    }

    return {
      enquiries: leads.map((l) => ({
        leadCode: l.leadCode,
        fullName: l.fullName,
        source: l.enquirySource,
        destination: l.destinationName || 'Custom',
        scope: l.travelScope,
        status: l.status,
        priority: l.priority,
        assignedTo: l.assignedTo?.fullName || 'Unassigned',
        estimatedBudgetINR: l.estimatedBudgetINR ? toNumber(l.estimatedBudgetINR) : 0,
        createdAt: l.createdAt.toISOString().slice(0, 10),
      })),
      conversion: conversionFunnel,
      employeePerformance: employeesData.employees.map((e) => ({
        fullName: e.fullName,
        roleLabel: e.roleLabel,
        department: e.department,
        ...e.metrics,
        monthlyTargetRevenueINR: e.monthlyTargetRevenueINR,
      })),
      bookings: bookings.map((b) => ({
        bookingCode: b.bookingCode,
        customerName: b.customer.fullName,
        packageTitle: b.bookingTitle,
        destination: b.destinationName || '—',
        travellers: b.totalTravellers,
        bookingStatus: b.bookingStatus,
        paymentStatus: b.paymentStatus,
        totalAmountINR: toNumber(b.totalAmountINR),
        paidAmountINR: toNumber(b.amountPaidINR),
        balanceAmountINR: toNumber(b.balanceAmountINR),
        departureDate: b.departureDate.toISOString().slice(0, 10),
      })),
      revenue: payments
        .filter((p) => p.status === 'COMPLETED')
        .map((p) => ({
          paymentCode: p.paymentCode,
          bookingCode: p.booking.bookingCode,
          customerName: p.customer.fullName,
          method: p.paymentMethod,
          amountINR: toNumber(p.amountINR),
          transactionRef: p.transactionReference || '—',
          paidAt: p.paidAt ? p.paidAt.toISOString().slice(0, 10) : '—',
        })),
      pendingPayments: bookings
        .filter((b) => b.bookingStatus !== 'CANCELLED' && toNumber(b.balanceAmountINR) > 0)
        .map((b) => ({
          bookingCode: b.bookingCode,
          customerName: b.customer.fullName,
          packageTitle: b.bookingTitle,
          paymentStatus: b.paymentStatus,
          paymentDeadline: b.paymentDeadline ? b.paymentDeadline.toISOString().slice(0, 10) : '—',
          totalAmountINR: toNumber(b.totalAmountINR),
          paidAmountINR: toNumber(b.amountPaidINR),
          balanceAmountINR: toNumber(b.balanceAmountINR),
        })),
      destinationPerformance: [...destPerfMap.values()].sort(
        (a, b) => b.grossRevenueINR - a.grossRevenueINR
      ),
      packagePerformance: [...pkgPerfMap.values()].sort((a, b) => b.revenueINR - a.revenueINR),
      cancelledBookings,
      monthlyFinancial: [...monthlyMap.values()].sort((a, b) => b.month.localeCompare(a.month)),
      customerGrowth: customers,
      paymentBreakdownByMethod: ['BANK_TRANSFER', 'UPI', 'CARD', 'CASH', 'ONLINE_GATEWAY'].map(
        (m) => ({
          method: m,
          count: payments.filter((p) => p.paymentMethod === m && p.status === 'COMPLETED').length,
          amountINR: payments
            .filter((p) => p.paymentMethod === m && p.status === 'COMPLETED')
            .reduce((s, p) => s + toNumber(p.amountINR), 0),
        })
      ),
      topCustomers: customers.slice(0, 10),
      refunds: refunds.map((r) => ({
        refundCode: r.refundCode,
        bookingCode: r.booking.bookingCode,
        amountINR: toNumber(r.amountINR),
        reason: r.reason,
        status: r.status,
        processedAt: r.processedAt,
      })),
    };
  },

  // ================= NOTIFICATIONS, AUDIT LOGS & GLOBAL SEARCH =================
  async listNotifications(userId: string) {
    const items = await prisma.notification.findMany({
      where: {
        OR: [{ recipientId: userId }, { recipientId: null }],
      },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
    const unreadCount = items.filter((n) => !n.isRead).length;
    return { items, unreadCount };
  },

  async markNotificationRead(id: string) {
    return prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  },

  async markAllNotificationsRead(userId: string) {
    await prisma.notification.updateMany({
      where: {
        isRead: false,
        OR: [{ recipientId: userId }, { recipientId: null }],
      },
      data: { isRead: true, readAt: new Date() },
    });
    return { success: true };
  },

  async listActivityLogs(moduleFilter?: string) {
    return prisma.activityLog.findMany({
      where: moduleFilter && moduleFilter !== 'ALL' ? { module: moduleFilter } : {},
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { actor: { select: { id: true, fullName: true, email: true } } },
    });
  },

  async attachDocument(params: {
    title: string;
    category: any;
    fileUrl: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    customerId?: string;
    bookingId?: string;
    departureId?: string;
    uploadedById: string;
  }) {
    const doc = await prisma.document.create({
      data: {
        title: params.title,
        category: params.category || 'OTHER',
        fileUrl: params.fileUrl,
        fileName: params.fileName,
        mimeType: params.mimeType,
        fileSizeBytes: params.fileSizeBytes,
        customerId: params.customerId || null,
        bookingId: params.bookingId || null,
        departureId: params.departureId || null,
        uploadedById: params.uploadedById,
      },
    });
    await recordActivity(prisma, {
      action: 'DOCUMENT_UPLOADED',
      module: 'Documents',
      entityType: 'Document',
      entityId: doc.id,
      customerId: params.customerId,
      bookingId: params.bookingId,
      actorId: params.uploadedById,
      summary: `Uploaded document "${doc.title}" (${doc.category})`,
    });
    return doc;
  },

  async globalSearch(q: string) {
    const term = q.trim();
    if (!term) return { leads: [], customers: [], bookings: [], destinations: [], tours: [] };

    const [leads, customers, bookings, destinations, tours] = await Promise.all([
      prisma.lead.findMany({
        where: {
          deletedAt: null,
          OR: [
            { fullName: { contains: term, mode: 'insensitive' } },
            { leadCode: { contains: term, mode: 'insensitive' } },
            { referenceCode: { contains: term, mode: 'insensitive' } },
            { destinationName: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, leadCode: true, fullName: true, status: true, destinationName: true },
      }),
      prisma.customer.findMany({
        where: {
          deletedAt: null,
          OR: [
            { fullName: { contains: term, mode: 'insensitive' } },
            { customerCode: { contains: term, mode: 'insensitive' } },
            { email: { contains: term, mode: 'insensitive' } },
            { phone: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, customerCode: true, fullName: true, email: true, category: true },
      }),
      prisma.booking.findMany({
        where: {
          deletedAt: null,
          OR: [
            { bookingCode: { contains: term, mode: 'insensitive' } },
            { invoiceNumber: { contains: term, mode: 'insensitive' } },
            { bookingTitle: { contains: term, mode: 'insensitive' } },
          ],
        },
        take: 5,
        select: { id: true, bookingCode: true, bookingTitle: true, bookingStatus: true },
      }),
      prisma.destination.findMany({
        where: { deletedAt: null, name: { contains: term, mode: 'insensitive' } },
        take: 5,
        select: { id: true, slug: true, name: true, country: true },
      }),
      prisma.tourPackage.findMany({
        where: { deletedAt: null, title: { contains: term, mode: 'insensitive' } },
        take: 5,
        select: { id: true, slug: true, title: true, durationLabel: true },
      }),
    ]);

    return { leads, customers, bookings, destinations, tours };
  },
};

async function customerServiceSummary() {
  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
    include: {
      payments: { where: { status: 'COMPLETED' }, select: { amountINR: true } },
      bookings: { where: { deletedAt: null, bookingStatus: { not: 'CANCELLED' } }, select: { id: true } },
    },
  });
  return customers
    .map((c) => ({
      id: c.id,
      customerCode: c.customerCode,
      fullName: c.fullName,
      city: c.city || '—',
      category: c.category,
      bookingsCount: c.bookings.length,
      totalSpentINR: c.payments.reduce((s, p) => s + toNumber(p.amountINR), 0),
    }))
    .sort((a, b) => b.totalSpentINR - a.totalSpentINR);
}
