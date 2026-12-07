import { EnquirySource, LeadPriority, LeadStatus, Prisma, TravelScopeEnum } from '@prisma/client';
import { prisma } from '../config/prisma';
import { sendPlatformEmail } from '../config/mailer';
import { AppError } from '../utils/errors';
import { calculateBookingTotals, toDecimal, toNumber } from '../utils/decimal';
import { generateCode, generatePublicInquiryRef } from '../utils/reference';
import { createSystemNotification, recordActivity } from '../utils/activity';
import { buildEnquiryConfirmationEmail } from '../utils/emailTemplates';

export const leadService = {
  /**
   * Public Website Enquiry -> Automatic CRM Lead Ingestion.
   * Never automatically creates a confirmed booking.
   */
  async createFromPublicInquiry(input: {
    type: string;
    fullName: string;
    email: string;
    countryCode?: string;
    phone: string;
    whatsapp?: string;
    destinationOrTour: string;
    travelScope?: string;
    preferredDates?: string;
    travelers?: number;
    adults?: number;
    children?: number;
    infants?: number;
    durationDays?: number;
    budgetRange?: string;
    travelStyle?: string;
    customizedNotes?: string;
    message: string;
    currency: string;
  }) {
    const sourceMap: Record<string, EnquirySource> = {
      'tour-inquiry': 'WEBSITE_INQUIRY',
      'destination-inquiry': 'WEBSITE_INQUIRY',
      'service-inquiry': 'SERVICE_INQUIRY',
      'custom-trip': 'TRIP_PLANNER',
      contact: 'CONTACT_FORM',
    };
    const enquirySource = sourceMap[input.type] || 'WEBSITE_INQUIRY';

    // Match existing destination or tour package if possible
    const [matchedTour, matchedDest, existingCustomer] = await Promise.all([
      prisma.tourPackage.findFirst({
        where: {
          deletedAt: null,
          OR: [
            { title: { equals: input.destinationOrTour, mode: 'insensitive' } },
            { slug: { equals: input.destinationOrTour.toLowerCase() } },
          ],
        },
      }),
      prisma.destination.findFirst({
        where: {
          deletedAt: null,
          OR: [
            { name: { contains: input.destinationOrTour.split('—')[0].trim(), mode: 'insensitive' } },
            { slug: { equals: input.destinationOrTour.toLowerCase() } },
          ],
        },
      }),
      prisma.customer.findFirst({
        where: {
          deletedAt: null,
          OR: [
            { email: { equals: input.email.trim(), mode: 'insensitive' } },
            { phone: { equals: input.phone.trim() } },
          ],
        },
      }),
    ]);

    const scopeEnum: TravelScopeEnum =
      input.travelScope?.toLowerCase() === 'international' ||
      matchedTour?.scope === 'INTERNATIONAL' ||
      matchedDest?.scope === 'INTERNATIONAL'
        ? 'INTERNATIONAL'
        : input.travelScope?.toLowerCase() === 'both'
        ? 'BOTH'
        : 'DOMESTIC';

    const leadCode = generateCode('LD');
    const referenceCode = generatePublicInquiryRef();

    const createdLead = await prisma.$transaction(async (tx) => {
      const lead = await tx.lead.create({
        data: {
          leadCode,
          referenceCode,
          fullName: input.fullName.trim(),
          email: input.email.trim().toLowerCase(),
          countryCode: input.countryCode || null,
          phone: input.phone.trim(),
          whatsapp: input.whatsapp || input.phone.trim(),
          destinationName: matchedDest?.name || matchedTour?.destinationName || input.destinationOrTour,
          destinationId: matchedDest?.id || matchedTour?.destinationId || null,
          interestedTourTitle: matchedTour?.title || input.destinationOrTour,
          tourPackageId: matchedTour?.id || null,
          travelScope: scopeEnum,
          travelStyle: input.travelStyle || null,
          preferredDatesText: input.preferredDates || null,
          durationDays: input.durationDays || matchedTour?.durationDays || null,
          adults: input.adults || input.travelers || 2,
          children: input.children || 0,
          infants: input.infants || 0,
          budgetRangeText: input.budgetRange || null,
          currency: input.currency || 'INR',
          customizedNotes: input.customizedNotes || null,
          additionalRequirements: input.message || null,
          enquirySource,
          priority: input.type === 'custom-trip' ? 'HIGH' : 'MEDIUM',
          status: 'NEW',
          customerId: existingCustomer?.id || null,
          nextFollowUpAt: new Date(Date.now() + 4 * 3600 * 1000),
        },
      });

      await createSystemNotification(tx, {
        type: 'NEW_ENQUIRY',
        title: `New Website Enquiry (${lead.referenceCode})`,
        message: `${lead.fullName} enquired about ${lead.interestedTourTitle || lead.destinationName}`,
        linkUrl: `/admin/leads/${lead.id}`,
        entityType: 'Lead',
        entityId: lead.id,
      });

      await recordActivity(tx, {
        action: 'PUBLIC_ENQUIRY_RECEIVED',
        module: 'CRM',
        entityType: 'Lead',
        entityId: lead.id,
        leadId: lead.id,
        customerId: existingCustomer?.id,
        summary: `Public enquiry ${lead.referenceCode} from ${lead.fullName} entered CRM as ${lead.leadCode}`,
      });

      return lead;
    });

    // Non-blocking MusafirWay enquiry confirmation email hook
    const emailPayload = buildEnquiryConfirmationEmail({
      fullName: createdLead.fullName,
      referenceCode: createdLead.referenceCode,
      interestedTourTitle:
        createdLead.interestedTourTitle || createdLead.destinationName || 'Bespoke Journey',
      preferredDatesText: createdLead.preferredDatesText,
      travelersSummary: `${createdLead.adults} Adult(s)${createdLead.children ? `, ${createdLead.children} Child(ren)` : ''}`,
    });
    sendPlatformEmail({
      to: createdLead.email,
      subject: emailPayload.subject,
      html: emailPayload.html,
    }).catch(() => undefined);

    return createdLead;
  },

  async listLeads(query: {
    search?: string;
    status?: string;
    priority?: string;
    source?: string;
    scope?: string;
    assignedToId?: string;
    page?: number;
    pageSize?: number;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(5, Number(query.pageSize) || 25));

    const where: Prisma.LeadWhereInput = {
      deletedAt: null,
      ...(query.status && query.status !== 'ALL' ? { status: query.status as LeadStatus } : {}),
      ...(query.priority && query.priority !== 'ALL' ? { priority: query.priority as LeadPriority } : {}),
      ...(query.source && query.source !== 'ALL' ? { enquirySource: query.source as EnquirySource } : {}),
      ...(query.scope && query.scope !== 'ALL' ? { travelScope: query.scope as TravelScopeEnum } : {}),
      ...(query.assignedToId && query.assignedToId !== 'ALL'
        ? query.assignedToId === 'UNASSIGNED'
          ? { assignedToId: null }
          : { assignedToId: query.assignedToId }
        : {}),
      ...(query.search
        ? {
            OR: [
              { fullName: { contains: query.search, mode: 'insensitive' } },
              { email: { contains: query.search, mode: 'insensitive' } },
              { phone: { contains: query.search, mode: 'insensitive' } },
              { leadCode: { contains: query.search, mode: 'insensitive' } },
              { referenceCode: { contains: query.search, mode: 'insensitive' } },
              { destinationName: { contains: query.search, mode: 'insensitive' } },
              { interestedTourTitle: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, items, statusCountsRaw] = await Promise.all([
      prisma.lead.count({ where }),
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          assignedTo: { select: { id: true, fullName: true, email: true } },
          customer: { select: { id: true, customerCode: true, fullName: true } },
          _count: { select: { notes: true, followUps: true, bookings: true } },
        },
      }),
      prisma.lead.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: { _all: true },
      }),
    ]);

    const pipelineCounts: Record<string, number> = {};
    for (const row of statusCountsRaw) {
      pipelineCounts[row.status] = row._count._all;
    }

    return {
      items: items.map((l) => ({
        ...l,
        estimatedBudgetINR: l.estimatedBudgetINR ? toNumber(l.estimatedBudgetINR) : null,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
      pipelineCounts,
    };
  },

  async getLeadById(id: string) {
    const lead = await prisma.lead.findFirst({
      where: { id, deletedAt: null },
      include: {
        assignedTo: { select: { id: true, fullName: true, email: true } },
        customer: true,
        destination: { select: { id: true, name: true, slug: true } },
        tourPackage: { select: { id: true, title: true, slug: true, basePriceINR: true, durationDays: true } },
        notes: {
          orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
          include: { author: { select: { id: true, fullName: true } } },
        },
        followUps: {
          orderBy: { scheduledAt: 'asc' },
          include: { assignedTo: { select: { id: true, fullName: true } } },
        },
        communications: {
          orderBy: { occurredAt: 'desc' },
          include: { loggedBy: { select: { id: true, fullName: true } } },
        },
        bookings: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!lead) throw new AppError('Lead not found', 404, 'LEAD_NOT_FOUND');
    return {
      ...lead,
      estimatedBudgetINR: lead.estimatedBudgetINR ? toNumber(lead.estimatedBudgetINR) : null,
      bookings: lead.bookings.map((b) => ({
        ...b,
        totalAmountINR: toNumber(b.totalAmountINR),
        amountPaidINR: toNumber(b.amountPaidINR),
        balanceAmountINR: toNumber(b.balanceAmountINR),
      })),
    };
  },

  async createLead(data: any, actorId: string) {
    const leadCode = generateCode('LD');
    const referenceCode = generatePublicInquiryRef();

    const created = await prisma.$transaction(async (tx) => {
      const lead = await tx.lead.create({
        data: {
          leadCode,
          referenceCode,
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          countryCode: data.countryCode || null,
          phone: data.phone,
          whatsapp: data.whatsapp || data.phone,
          destinationName: data.destinationName || null,
          destinationId: data.destinationId || null,
          interestedTourTitle: data.interestedTourTitle || null,
          tourPackageId: data.tourPackageId || null,
          travelScope: data.travelScope || 'DOMESTIC',
          travelStyle: data.travelStyle || null,
          departureDate: data.departureDate ? new Date(data.departureDate) : null,
          returnDate: data.returnDate ? new Date(data.returnDate) : null,
          preferredDatesText: data.preferredDatesText || null,
          durationDays: data.durationDays || null,
          adults: data.adults ?? 2,
          children: data.children ?? 0,
          infants: data.infants ?? 0,
          estimatedBudgetINR:
            data.estimatedBudgetINR !== undefined && data.estimatedBudgetINR !== null
              ? toDecimal(data.estimatedBudgetINR)
              : null,
          budgetRangeText: data.budgetRangeText || null,
          currency: data.currency || 'INR',
          accommodationPreference: data.accommodationPreference || null,
          additionalRequirements: data.additionalRequirements || null,
          customizedNotes: data.customizedNotes || null,
          enquirySource: data.enquirySource || 'PHONE_CALL',
          priority: data.priority || 'MEDIUM',
          status: data.status || 'NEW',
          nextFollowUpAt: data.nextFollowUpAt ? new Date(data.nextFollowUpAt) : null,
          assignedToId: data.assignedToId || actorId,
        },
      });

      await recordActivity(tx, {
        action: 'LEAD_CREATED',
        module: 'CRM',
        entityType: 'Lead',
        entityId: lead.id,
        leadId: lead.id,
        actorId,
        summary: `Created CRM Lead ${lead.leadCode} (${lead.fullName})`,
      });

      return lead;
    });

    return created;
  },

  async updateLead(id: string, patch: any, actorId: string) {
    const existing = await prisma.lead.findFirst({ where: { id, deletedAt: null } });
    if (!existing) throw new AppError('Lead not found', 404, 'LEAD_NOT_FOUND');

    const updated = await prisma.$transaction(async (tx) => {
      const lead = await tx.lead.update({
        where: { id },
        data: {
          ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
          ...(patch.email !== undefined ? { email: patch.email.toLowerCase() } : {}),
          ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
          ...(patch.whatsapp !== undefined ? { whatsapp: patch.whatsapp } : {}),
          ...(patch.destinationName !== undefined ? { destinationName: patch.destinationName } : {}),
          ...(patch.destinationId !== undefined ? { destinationId: patch.destinationId || null } : {}),
          ...(patch.interestedTourTitle !== undefined
            ? { interestedTourTitle: patch.interestedTourTitle }
            : {}),
          ...(patch.tourPackageId !== undefined ? { tourPackageId: patch.tourPackageId || null } : {}),
          ...(patch.travelScope !== undefined ? { travelScope: patch.travelScope } : {}),
          ...(patch.travelStyle !== undefined ? { travelStyle: patch.travelStyle } : {}),
          ...(patch.departureDate !== undefined
            ? { departureDate: patch.departureDate ? new Date(patch.departureDate) : null }
            : {}),
          ...(patch.returnDate !== undefined
            ? { returnDate: patch.returnDate ? new Date(patch.returnDate) : null }
            : {}),
          ...(patch.durationDays !== undefined ? { durationDays: patch.durationDays } : {}),
          ...(patch.adults !== undefined ? { adults: Number(patch.adults) } : {}),
          ...(patch.children !== undefined ? { children: Number(patch.children) } : {}),
          ...(patch.infants !== undefined ? { infants: Number(patch.infants) } : {}),
          ...(patch.estimatedBudgetINR !== undefined
            ? {
                estimatedBudgetINR:
                  patch.estimatedBudgetINR !== null ? toDecimal(patch.estimatedBudgetINR) : null,
              }
            : {}),
          ...(patch.accommodationPreference !== undefined
            ? { accommodationPreference: patch.accommodationPreference }
            : {}),
          ...(patch.additionalRequirements !== undefined
            ? { additionalRequirements: patch.additionalRequirements }
            : {}),
          ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.lostReason !== undefined ? { lostReason: patch.lostReason } : {}),
          ...(patch.nextFollowUpAt !== undefined
            ? { nextFollowUpAt: patch.nextFollowUpAt ? new Date(patch.nextFollowUpAt) : null }
            : {}),
          ...(patch.assignedToId !== undefined ? { assignedToId: patch.assignedToId || null } : {}),
        },
      });

      await recordActivity(tx, {
        action: 'LEAD_UPDATED',
        module: 'CRM',
        entityType: 'Lead',
        entityId: lead.id,
        leadId: lead.id,
        actorId,
        summary: `Updated lead ${lead.leadCode} (Status: ${lead.status}, Priority: ${lead.priority})`,
      });

      return lead;
    });

    return updated;
  },

  async bulkUpdateLeads(
    ids: string[],
    patch: { status?: LeadStatus; priority?: LeadPriority; assignedToId?: string | null },
    actorId: string
  ) {
    if (!ids.length) throw new AppError('Select at least one lead for bulk update.', 400);
    await prisma.lead.updateMany({
      where: { id: { in: ids }, deletedAt: null },
      data: {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.priority ? { priority: patch.priority } : {}),
        ...(patch.assignedToId !== undefined ? { assignedToId: patch.assignedToId || null } : {}),
      },
    });
    await recordActivity(prisma, {
      action: 'LEADS_BULK_UPDATED',
      module: 'CRM',
      entityType: 'Lead',
      actorId,
      summary: `Bulk updated ${ids.length} lead(s)`,
    });
    return { updatedCount: ids.length };
  },

  async deleteLead(id: string, actorId: string) {
    await prisma.lead.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await recordActivity(prisma, {
      action: 'LEAD_ARCHIVED',
      module: 'CRM',
      entityType: 'Lead',
      entityId: id,
      actorId,
      summary: `Archived lead ${id}`,
    });
  },

  async addLeadNote(leadId: string, content: string, isPinned: boolean, authorId: string) {
    return prisma.leadNote.create({
      data: { leadId, content, isPinned, authorId },
      include: { author: { select: { id: true, fullName: true } } },
    });
  },

  /**
   * Convert Lead into Customer (deduplicates by email/phone automatically!).
   */
  async convertLeadToCustomer(leadId: string, actorId: string) {
    return prisma.$transaction(async (tx) => {
      const lead = await tx.lead.findFirst({ where: { id: leadId, deletedAt: null } });
      if (!lead) throw new AppError('Lead not found', 404);

      let customer = await tx.customer.findFirst({
        where: {
          deletedAt: null,
          OR: [
            { email: { equals: lead.email, mode: 'insensitive' } },
            { phone: { equals: lead.phone } },
          ],
        },
      });

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            customerCode: generateCode('CUS', false),
            fullName: lead.fullName,
            email: lead.email,
            phone: lead.phone,
            whatsapp: lead.whatsapp || lead.phone,
            country: lead.countryCode === '+91' || !lead.countryCode ? 'India' : 'International',
            category:
              lead.travelStyle?.includes('Honeymoon')
                ? 'HONEYMOON'
                : lead.children > 0
                ? 'FAMILY'
                : 'REGULAR',
            source: lead.enquirySource,
            notes: lead.additionalRequirements || null,
          },
        });
      }

      const updatedLead = await tx.lead.update({
        where: { id: lead.id },
        data: {
          customerId: customer.id,
          status: lead.status === 'NEW' || lead.status === 'CONTACTED' ? 'QUALIFIED' : lead.status,
          convertedAt: lead.convertedAt || new Date(),
        },
      });

      // Link any existing lead communications/follow-ups to the customer too
      await tx.communication.updateMany({
        where: { leadId: lead.id, customerId: null },
        data: { customerId: customer.id },
      });
      await tx.followUp.updateMany({
        where: { leadId: lead.id, customerId: null },
        data: { customerId: customer.id },
      });

      await recordActivity(tx, {
        action: 'LEAD_CONVERTED_TO_CUSTOMER',
        module: 'CRM',
        entityType: 'Customer',
        entityId: customer.id,
        leadId: lead.id,
        customerId: customer.id,
        actorId,
        summary: `Linked/converted Lead ${lead.leadCode} to Customer ${customer.customerCode} (${customer.fullName})`,
      });

      return { customer, lead: updatedLead };
    });
  },

  /**
   * Convert Qualified Lead into a Pending Confirmation Booking (transactional).
   */
  async convertLeadToBooking(
    leadId: string,
    options: {
      departureDate?: string;
      returnDate?: string;
      packageAmountINR?: number;
      discountAmountINR?: number;
      taxPercent?: number;
      advanceRequiredINR?: number;
    },
    actorId: string
  ) {
    const { customer } = await this.convertLeadToCustomer(leadId, actorId);

    return prisma.$transaction(async (tx) => {
      const lead = await tx.lead.findUnique({
        where: { id: leadId },
        include: { tourPackage: true },
      });
      if (!lead) throw new AppError('Lead not found', 404);

      const depDate = options.departureDate
        ? new Date(options.departureDate)
        : lead.departureDate || new Date(Date.now() + 30 * 86400 * 1000);
      const days = lead.durationDays || lead.tourPackage?.durationDays || 6;
      const retDate = options.returnDate
        ? new Date(options.returnDate)
        : lead.returnDate || new Date(depDate.getTime() + days * 86400 * 1000);

      const totalPax = lead.adults + lead.children + lead.infants;
      const defaultBaseINR =
        options.packageAmountINR ??
        (lead.estimatedBudgetINR
          ? toNumber(lead.estimatedBudgetINR)
          : lead.tourPackage
          ? toNumber(lead.tourPackage.basePriceINR) * Math.max(1, lead.adults)
          : 120000);

      const calc = calculateBookingTotals({
        packageAmountINR: defaultBaseINR,
        discountAmountINR: options.discountAmountINR ?? 0,
        taxPercent: options.taxPercent ?? 5,
      });

      const booking = await tx.booking.create({
        data: {
          bookingCode: generateCode('BK'),
          invoiceNumber: generateCode('INV'),
          customerId: customer.id,
          leadId: lead.id,
          tourPackageId: lead.tourPackageId,
          destinationId: lead.destinationId,
          assignedToId: lead.assignedToId || actorId,
          bookingTitle: lead.interestedTourTitle || `${lead.destinationName || 'Custom'} Tailored Holiday`,
          destinationName: lead.destinationName || 'India / International',
          travelScope: lead.travelScope,
          departureDate: depDate,
          returnDate: retDate,
          adults: lead.adults,
          children: lead.children,
          infants: lead.infants,
          totalTravellers: totalPax,
          currency: 'INR',
          packageAmountINR: calc.packageAmountINR,
          additionalChargesINR: calc.additionalChargesINR,
          discountAmountINR: calc.discountAmountINR,
          taxPercent: calc.taxPercent,
          taxAmountINR: calc.taxAmountINR,
          totalAmountINR: calc.totalAmountINR,
          advanceRequiredINR: toDecimal(
            options.advanceRequiredINR ?? Math.round(toNumber(calc.totalAmountINR) * 0.3)
          ),
          amountPaidINR: new Prisma.Decimal(0),
          balanceAmountINR: calc.totalAmountINR,
          bookingStatus: 'PENDING_CONFIRMATION',
          paymentStatus: 'UNPAID',
          specialRequirements: lead.additionalRequirements,
          travellers: {
            create: [
              {
                fullName: customer.fullName,
                travellerType: 'ADULT',
              },
            ],
          },
        },
      });

      await tx.lead.update({
        where: { id: lead.id },
        data: { status: 'CONVERTED', convertedAt: new Date() },
      });

      await createSystemNotification(tx, {
        type: 'NEW_BOOKING',
        title: `Lead Converted to Booking (${booking.bookingCode})`,
        message: `${customer.fullName} — ${booking.bookingTitle}`,
        linkUrl: `/admin/bookings/${booking.id}`,
        entityType: 'Booking',
        entityId: booking.id,
      });

      await recordActivity(tx, {
        action: 'LEAD_CONVERTED_TO_BOOKING',
        module: 'Bookings',
        entityType: 'Booking',
        entityId: booking.id,
        leadId: lead.id,
        customerId: customer.id,
        bookingId: booking.id,
        actorId,
        summary: `Converted Lead ${lead.leadCode} into Booking ${booking.bookingCode}`,
      });

      return {
        ...booking,
        packageAmountINR: toNumber(booking.packageAmountINR),
        additionalChargesINR: toNumber(booking.additionalChargesINR),
        discountAmountINR: toNumber(booking.discountAmountINR),
        taxPercent: toNumber(booking.taxPercent),
        taxAmountINR: toNumber(booking.taxAmountINR),
        totalAmountINR: toNumber(booking.totalAmountINR),
        advanceRequiredINR: toNumber(booking.advanceRequiredINR),
        amountPaidINR: toNumber(booking.amountPaidINR),
        balanceAmountINR: toNumber(booking.balanceAmountINR),
      };
    });
  },

  async exportLeadsCsv() {
    const leads = await prisma.lead.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { assignedTo: { select: { fullName: true } } },
    });

    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = [
      'Lead Code',
      'Ref Code',
      'Customer Name',
      'Email',
      'Phone',
      'Destination',
      'Package',
      'Scope',
      'Adults',
      'Children',
      'Budget INR',
      'Source',
      'Priority',
      'Status',
      'Assigned Employee',
      'Created Date',
    ].join(',');

    const rows = leads.map((l) =>
      [
        l.leadCode,
        l.referenceCode,
        l.fullName,
        l.email,
        l.phone,
        l.destinationName || '',
        l.interestedTourTitle || '',
        l.travelScope,
        l.adults,
        l.children,
        l.estimatedBudgetINR ? toNumber(l.estimatedBudgetINR) : '',
        l.enquirySource,
        l.priority,
        l.status,
        l.assignedTo?.fullName || 'Unassigned',
        l.createdAt.toISOString().slice(0, 10),
      ]
        .map(escape)
        .join(',')
    );

    return [header, ...rows].join('\n');
  },

  // Follow-ups & Communications
  async listFollowUps(filter?: { bucket?: 'overdue' | 'today' | 'upcoming' | 'completed' | 'all'; assignedToId?: string }) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const where: Prisma.FollowUpWhereInput = {
      ...(filter?.assignedToId && filter.assignedToId !== 'ALL' ? { assignedToId: filter.assignedToId } : {}),
      ...(filter?.bucket === 'overdue'
        ? { status: 'PENDING', scheduledAt: { lt: startOfToday } }
        : filter?.bucket === 'today'
        ? { status: 'PENDING', scheduledAt: { gte: startOfToday, lte: endOfToday } }
        : filter?.bucket === 'upcoming'
        ? { status: 'PENDING', scheduledAt: { gt: endOfToday } }
        : filter?.bucket === 'completed'
        ? { status: 'COMPLETED' }
        : {}),
    };

    const items = await prisma.followUp.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
      include: {
        lead: { select: { id: true, leadCode: true, fullName: true, phone: true, destinationName: true, status: true } },
        customer: { select: { id: true, customerCode: true, fullName: true, phone: true } },
        assignedTo: { select: { id: true, fullName: true } },
      },
    });

    return items;
  },

  async createFollowUp(data: any, creatorId: string) {
    const fu = await prisma.followUp.create({
      data: {
        title: data.title,
        notes: data.notes || null,
        scheduledAt: new Date(data.scheduledAt),
        channel: data.channel || 'PHONE',
        leadId: data.leadId || null,
        customerId: data.customerId || null,
        assignedToId: data.assignedToId,
        createdById: creatorId,
      },
    });
    if (data.leadId) {
      await prisma.lead.update({
        where: { id: data.leadId },
        data: { nextFollowUpAt: new Date(data.scheduledAt) },
      });
    }
    await createSystemNotification(prisma, {
      type: 'FOLLOW_UP_REMINDER',
      title: `Follow-Up Scheduled: ${fu.title}`,
      message: `Scheduled for ${new Date(data.scheduledAt).toLocaleString('en-IN')}`,
      linkUrl: '/admin/follow-ups',
      recipientId: data.assignedToId,
      entityType: 'FollowUp',
      entityId: fu.id,
    });
    return fu;
  },

  async updateFollowUp(
    id: string,
    patch: { status?: 'PENDING' | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED'; scheduledAt?: string; outcome?: string; notes?: string },
    actorId: string
  ) {
    const existing = await prisma.followUp.findUnique({ where: { id } });
    if (!existing) throw new AppError('Follow-up not found', 404);

    const updated = await prisma.followUp.update({
      where: { id },
      data: {
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
        ...(patch.scheduledAt ? { scheduledAt: new Date(patch.scheduledAt), status: 'RESCHEDULED' } : {}),
        ...(patch.outcome !== undefined ? { outcome: patch.outcome } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      },
    });

    if (patch.status === 'COMPLETED' && (existing.leadId || existing.customerId)) {
      await prisma.communication.create({
        data: {
          type: 'FOLLOW_UP',
          direction: 'OUTBOUND',
          subject: existing.title,
          summary: patch.outcome || existing.notes || 'Completed scheduled follow-up task.',
          loggedById: actorId,
          leadId: existing.leadId,
          customerId: existing.customerId,
        },
      });
    }

    return updated;
  },

  async createCommunication(data: any, actorId: string) {
    return prisma.communication.create({
      data: {
        type: data.type,
        direction: data.direction || 'OUTBOUND',
        subject: data.subject || null,
        summary: data.summary,
        occurredAt: data.occurredAt ? new Date(data.occurredAt) : new Date(),
        loggedById: actorId,
        leadId: data.leadId || null,
        customerId: data.customerId || null,
        bookingId: data.bookingId || null,
      },
      include: { loggedBy: { select: { id: true, fullName: true } } },
    });
  },
};
