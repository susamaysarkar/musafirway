import { prisma } from '../config/prisma';
import { toNumber } from '../utils/decimal';

export const dashboardService = {
  async getOverview(params: { from?: string; to?: string }) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const dateFilter =
      params.from || params.to
        ? {
            createdAt: {
              ...(params.from ? { gte: new Date(params.from) } : {}),
              ...(params.to ? { lte: new Date(params.to) } : {}),
            },
          }
        : {};

    const [
      allLeads,
      totalCustomers,
      allBookings,
      completedPayments,
      recentLeads,
      recentBookings,
      upcomingDepartures,
      todaysFollowUps,
      overdueFollowUps,
      recentActivities,
    ] = await Promise.all([
      prisma.lead.findMany({
        where: { deletedAt: null, ...dateFilter },
        select: {
          id: true,
          status: true,
          enquirySource: true,
          destinationName: true,
          interestedTourTitle: true,
          createdAt: true,
        },
      }),
      prisma.customer.count({ where: { deletedAt: null } }),
      prisma.booking.findMany({
        where: { deletedAt: null, ...dateFilter },
        include: {
          customer: { select: { id: true, fullName: true, customerCode: true } },
        },
      }),
      prisma.payment.findMany({
        where: { status: 'COMPLETED' },
        select: { amountINR: true, paidAt: true, paymentMethod: true },
      }),
      prisma.lead.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { assignedTo: { select: { id: true, fullName: true } } },
      }),
      prisma.booking.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { customer: { select: { id: true, fullName: true, email: true } } },
      }),
      prisma.departure.findMany({
        where: { startDate: { gte: startOfToday }, status: { not: 'CANCELLED' } },
        orderBy: { startDate: 'asc' },
        take: 5,
        include: {
          bookings: {
            where: { bookingStatus: { not: 'CANCELLED' }, deletedAt: null },
            select: { totalTravellers: true },
          },
        },
      }),
      prisma.followUp.findMany({
        where: {
          status: 'PENDING',
          scheduledAt: { gte: startOfToday, lte: endOfToday },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 8,
        include: {
          lead: { select: { id: true, fullName: true, leadCode: true, destinationName: true } },
          customer: { select: { id: true, fullName: true } },
          assignedTo: { select: { id: true, fullName: true } },
        },
      }),
      prisma.followUp.findMany({
        where: {
          status: 'PENDING',
          scheduledAt: { lt: startOfToday },
        },
        orderBy: { scheduledAt: 'asc' },
        take: 8,
        include: {
          lead: { select: { id: true, fullName: true, leadCode: true, destinationName: true } },
          customer: { select: { id: true, fullName: true } },
          assignedTo: { select: { id: true, fullName: true } },
        },
      }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { actor: { select: { id: true, fullName: true } } },
      }),
    ]);

    const totalEnquiries = allLeads.length;
    const newLeads = allLeads.filter((l) => l.status === 'NEW').length;
    const activeLeads = allLeads.filter((l) =>
      ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL_SENT', 'NEGOTIATION'].includes(l.status)
    ).length;

    const totalBookings = allBookings.length;
    const confirmedBookings = allBookings.filter((b) =>
      ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(b.bookingStatus)
    ).length;
    const cancelledBookings = allBookings.filter((b) => b.bookingStatus === 'CANCELLED').length;
    const upcomingTrips = allBookings.filter(
      (b) => b.bookingStatus === 'CONFIRMED' && b.departureDate >= startOfToday
    ).length;

    const totalRevenueINR = completedPayments.reduce((sum, p) => sum + toNumber(p.amountINR), 0);
    const monthlyRevenueINR = completedPayments
      .filter((p) => p.paidAt >= startOfMonth)
      .reduce((sum, p) => sum + toNumber(p.amountINR), 0);

    const activeNonCancelledBookings = allBookings.filter((b) => b.bookingStatus !== 'CANCELLED');
    const outstandingBalancesINR = activeNonCancelledBookings.reduce(
      (sum, b) => sum + toNumber(b.balanceAmountINR),
      0
    );
    const pendingPaymentsCount = activeNonCancelledBookings.filter(
      (b) => toNumber(b.balanceAmountINR) > 0
    ).length;

    // 1. Monthly Revenue & Booking Trends (last 6 months)
    const monthsMap = new Map<string, { month: string; revenueINR: number; bookings: number; enquiries: number }>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      monthsMap.set(key, { month: label, revenueINR: 0, bookings: 0, enquiries: 0 });
    }

    for (const p of completedPayments) {
      const key = `${p.paidAt.getFullYear()}-${String(p.paidAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthsMap.has(key)) {
        monthsMap.get(key)!.revenueINR += toNumber(p.amountINR);
      }
    }
    for (const b of allBookings) {
      const key = `${b.createdAt.getFullYear()}-${String(b.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthsMap.has(key)) {
        monthsMap.get(key)!.bookings += 1;
      }
    }
    for (const l of allLeads) {
      const key = `${l.createdAt.getFullYear()}-${String(l.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthsMap.has(key)) {
        monthsMap.get(key)!.enquiries += 1;
      }
    }

    // 2. Enquiry Conversion Funnel
    const funnelStages = [
      'NEW',
      'CONTACTED',
      'QUALIFIED',
      'PROPOSAL_SENT',
      'NEGOTIATION',
      'CONVERTED',
      'LOST',
    ];
    const conversionFunnel = funnelStages.map((stage) => ({
      stage: stage.replace(/_/g, ' '),
      count: allLeads.filter((l) => l.status === stage).length,
    }));

    // 3. Booking Status Distribution
    const bookingStatuses = [
      'CONFIRMED',
      'PENDING_CONFIRMATION',
      'COMPLETED',
      'IN_PROGRESS',
      'DRAFT',
      'CANCELLED',
    ];
    const bookingStatusDistribution = bookingStatuses
      .map((status) => ({
        status: status.replace(/_/g, ' '),
        count: allBookings.filter((b) => b.bookingStatus === status).length,
      }))
      .filter((item) => item.count > 0);

    // 4. Popular Destinations
    const destCounts = new Map<string, { name: string; bookings: number; enquiries: number; revenueINR: number }>();
    for (const b of allBookings) {
      const name = b.destinationName || 'Custom';
      const entry = destCounts.get(name) || { name, bookings: 0, enquiries: 0, revenueINR: 0 };
      entry.bookings += 1;
      if (b.bookingStatus !== 'CANCELLED') {
        entry.revenueINR += toNumber(b.totalAmountINR);
      }
      destCounts.set(name, entry);
    }
    for (const l of allLeads) {
      const name = l.destinationName || 'Custom';
      const entry = destCounts.get(name) || { name, bookings: 0, enquiries: 0, revenueINR: 0 };
      entry.enquiries += 1;
      destCounts.set(name, entry);
    }
    const popularDestinations = [...destCounts.values()]
      .sort((a, b) => b.revenueINR - a.revenueINR || b.enquiries - a.enquiries)
      .slice(0, 6);

    // 5. Popular Tour Packages
    const pkgCounts = new Map<string, { title: string; bookings: number; revenueINR: number }>();
    for (const b of activeNonCancelledBookings) {
      const title = b.bookingTitle;
      const entry = pkgCounts.get(title) || { title, bookings: 0, revenueINR: 0 };
      entry.bookings += 1;
      entry.revenueINR += toNumber(b.totalAmountINR);
      pkgCounts.set(title, entry);
    }
    const popularPackages = [...pkgCounts.values()]
      .sort((a, b) => b.revenueINR - a.revenueINR)
      .slice(0, 6);

    // 6. Lead Acquisition Sources
    const sourceCounts = new Map<string, number>();
    for (const l of allLeads) {
      sourceCounts.set(l.enquirySource, (sourceCounts.get(l.enquirySource) || 0) + 1);
    }
    const leadSources = [...sourceCounts.entries()].map(([source, count]) => ({
      source: source.replace(/_/g, ' '),
      count,
    }));

    return {
      stats: {
        totalEnquiries,
        newLeads,
        activeLeads,
        totalCustomers,
        totalBookings,
        confirmedBookings,
        upcomingTrips,
        monthlyRevenueINR,
        totalRevenueINR,
        pendingPaymentsCount,
        outstandingBalancesINR,
        cancelledBookings,
      },
      charts: {
        monthlyTrends: [...monthsMap.values()],
        conversionFunnel,
        bookingStatusDistribution,
        popularDestinations,
        popularPackages,
        leadSources,
      },
      widgets: {
        recentEnquiries: recentLeads.map((l) => ({
          id: l.id,
          leadCode: l.leadCode,
          referenceCode: l.referenceCode,
          fullName: l.fullName,
          destinationName: l.destinationName || l.interestedTourTitle || 'Custom Trip',
          status: l.status,
          priority: l.priority,
          source: l.enquirySource,
          assignedTo: l.assignedTo?.fullName || 'Unassigned',
          createdAt: l.createdAt,
        })),
        recentBookings: recentBookings.map((b) => ({
          id: b.id,
          bookingCode: b.bookingCode,
          customerName: b.customer.fullName,
          bookingTitle: b.bookingTitle,
          destinationName: b.destinationName,
          departureDate: b.departureDate,
          totalAmountINR: toNumber(b.totalAmountINR),
          amountPaidINR: toNumber(b.amountPaidINR),
          balanceAmountINR: toNumber(b.balanceAmountINR),
          bookingStatus: b.bookingStatus,
          paymentStatus: b.paymentStatus,
        })),
        upcomingDepartures: upcomingDepartures.map((d) => ({
          id: d.id,
          departureCode: d.departureCode,
          title: d.title,
          startDate: d.startDate,
          endDate: d.endDate,
          capacity: d.capacity,
          bookedSeats: d.bookings.reduce((sum, bk) => sum + bk.totalTravellers, 0),
          status: d.status,
          tourGuideName: d.tourGuideName,
        })),
        todaysFollowUps,
        overdueFollowUps,
        recentActivities,
      },
    };
  },
};
