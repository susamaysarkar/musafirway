import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../utils/errors';
import { toDecimal } from '../utils/decimal';
import { recordActivity } from '../utils/activity';
import {
  serializeBlog,
  serializeDestination,
  serializeFaq,
  serializeReview,
  serializeService,
  serializeSiteConfig,
  serializeTourPackage,
} from '../utils/serializers';

const USD_INR = 84.5;

export const catalogCmsService = {
  // ================= DESTINATIONS =================
  async listDestinations(includeUnpublished = false) {
    const items = await prisma.destination.findMany({
      where: {
        deletedAt: null,
        ...(includeUnpublished ? {} : { isPublished: true }),
      },
      orderBy: [{ featured: 'desc' }, { name: 'asc' }],
    });
    return items.map(serializeDestination);
  },

  async getDestinationBySlug(slug: string, includeUnpublished = false) {
    const dest = await prisma.destination.findFirst({
      where: {
        slug,
        deletedAt: null,
        ...(includeUnpublished ? {} : { isPublished: true }),
      },
    });
    return dest ? serializeDestination(dest) : null;
  },

  async upsertDestination(payload: any, actorId?: string) {
    const slug = (
      payload.slug ||
      payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ).trim();

    const scopeEnum =
      String(payload.scope).toLowerCase() === 'international' ? 'INTERNATIONAL' : 'DOMESTIC';
    const priceUSD = Number(payload.startingPriceUSD || 500);
    const priceINR = Number(payload.startingPriceINR || Math.round(priceUSD * USD_INR));

    const existing = await prisma.destination.findFirst({
      where: { OR: [{ id: payload.id || '' }, { slug }] },
    });

    const dataObj = {
      slug,
      name: payload.name,
      country: payload.country || (scopeEnum === 'DOMESTIC' ? 'India' : 'International'),
      scope: scopeEnum as 'DOMESTIC' | 'INTERNATIONAL',
      indiaRegion: payload.indiaRegion || null,
      stateOrTerritory: payload.stateOrTerritory || null,
      region: payload.region || 'Asia',
      coordinates: payload.coordinates || '20.5937° N, 78.9629° E',
      tagline: payload.tagline || `Curated journeys across ${payload.name}`,
      shortDescription: payload.shortDescription || `Explore ${payload.name}.`,
      overview: (payload.overview || [payload.shortDescription || `Explore ${payload.name}.`]) as Prisma.InputJsonValue,
      heroImage: (payload.heroImage || { key: 'kashmir-dal', alt: payload.name }) as Prisma.InputJsonValue,
      gallery: (payload.gallery || [payload.heroImage || { key: 'kashmir-dal', alt: payload.name }]) as Prisma.InputJsonValue,
      bestTimeToVisit: payload.bestTimeToVisit || 'October – March',
      idealSeasons: (payload.idealSeasons || ['Autumn', 'Winter', 'Spring']) as Prisma.InputJsonValue,
      suggestedDuration: payload.suggestedDuration || '5 to 7 Days',
      minDays: Number(payload.minDays || 4),
      maxDays: Number(payload.maxDays || 8),
      startingPriceUSD: toDecimal(priceUSD),
      startingPriceINR: toDecimal(priceINR),
      budgetTier: payload.budgetTier || 'signature',
      travelStyles: (payload.travelStyles || ['Cultural & Heritage']) as Prisma.InputJsonValue,
      popularAttractions: (payload.popularAttractions || []) as Prisma.InputJsonValue,
      thingsToDo: (payload.thingsToDo || []) as Prisma.InputJsonValue,
      localExperiences: (payload.localExperiences || []) as Prisma.InputJsonValue,
      travelTips: (payload.travelTips || []) as Prisma.InputJsonValue,
      seoTitle: payload.seoTitle || `${payload.name} Tour Packages & Guide | MusafirWay`,
      seoDescription: payload.seoDescription || payload.shortDescription || '',
      featured: Boolean(payload.featured),
      isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
      deletedAt: null,
    };

    const saved = existing
      ? await prisma.destination.update({ where: { id: existing.id }, data: dataObj })
      : await prisma.destination.create({ data: dataObj });

    if (actorId) {
      await recordActivity(prisma, {
        action: existing ? 'DESTINATION_UPDATED' : 'DESTINATION_CREATED',
        module: 'Catalog',
        entityType: 'Destination',
        entityId: saved.id,
        actorId,
        summary: `${existing ? 'Updated' : 'Created'} destination "${saved.name}" (${saved.isPublished ? 'Published' : 'Draft'})`,
      });
    }

    return serializeDestination(saved);
  },

  async deleteDestination(id: string, actorId?: string) {
    await prisma.destination.update({
      where: { id },
      data: { deletedAt: new Date(), isPublished: false },
    });
    if (actorId) {
      await recordActivity(prisma, {
        action: 'DESTINATION_DELETED',
        module: 'Catalog',
        entityType: 'Destination',
        entityId: id,
        actorId,
        summary: `Removed destination ${id}`,
      });
    }
  },

  // ================= TOUR PACKAGES =================
  async listTours(includeUnpublished = false) {
    const items = await prisma.tourPackage.findMany({
      where: {
        deletedAt: null,
        ...(includeUnpublished ? {} : { isPublished: true }),
      },
      include: { itineraries: true },
      orderBy: [{ featured: 'desc' }, { title: 'asc' }],
    });
    return items.map(serializeTourPackage);
  },

  async getTourBySlug(slug: string, includeUnpublished = false) {
    const tour = await prisma.tourPackage.findFirst({
      where: {
        slug,
        deletedAt: null,
        ...(includeUnpublished ? {} : { isPublished: true }),
      },
      include: { itineraries: true },
    });
    return tour ? serializeTourPackage(tour) : null;
  },

  async upsertTour(payload: any, actorId?: string) {
    const slug = (
      payload.slug ||
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ).trim();

    const scopeEnum =
      String(payload.scope).toLowerCase() === 'international' ||
      (payload.country && payload.country !== 'India')
        ? 'INTERNATIONAL'
        : 'DOMESTIC';

    const priceUSD = Number(payload.startingPriceUSD || 650);
    const baseINR = Number(payload.basePriceINR || Math.round(priceUSD * USD_INR));

    const matchedDest = payload.destinationSlug
      ? await prisma.destination.findFirst({ where: { slug: payload.destinationSlug } })
      : null;

    const existing = await prisma.tourPackage.findFirst({
      where: { OR: [{ id: payload.id || '' }, { slug }] },
    });

    const dataObj = {
      slug,
      title: payload.title,
      subtitle: payload.subtitle || `Tailored journey through ${payload.destinationName || 'featured region'}`,
      destinationSlug: payload.destinationSlug || matchedDest?.slug || 'kashmir',
      destinationName: payload.destinationName || matchedDest?.name || 'Kashmir',
      destinationId: payload.destinationId || matchedDest?.id || null,
      country: payload.country || matchedDest?.country || 'India',
      scope: scopeEnum as 'DOMESTIC' | 'INTERNATIONAL',
      indiaRegion: payload.indiaRegion || matchedDest?.indiaRegion || null,
      region: payload.region || matchedDest?.region || 'Asia',
      category: payload.category || 'Cultural & Heritage',
      packageCategories: (payload.packageCategories || [
        scopeEnum === 'DOMESTIC' ? 'Domestic Tour Packages' : 'International Tour Packages',
      ]) as Prisma.InputJsonValue,
      travelStyles: (payload.travelStyles || [payload.category || 'Cultural & Heritage']) as Prisma.InputJsonValue,
      durationDays: Number(payload.durationDays || 6),
      durationLabel: payload.durationLabel || `${payload.durationDays || 6} Days / ${(payload.durationDays || 6) - 1} Nights`,
      startingPriceUSD: toDecimal(priceUSD),
      basePriceINR: toDecimal(baseINR),
      discountPercent: toDecimal(payload.discountPercent || 0),
      pricingNote:
        payload.pricingNote ||
        'Indicative per-person starting rate based on twin sharing; customizable to dates and hotel tier.',
      seasonalPricing: (payload.seasonalPricing || []) as Prisma.InputJsonValue,
      groupSize: payload.groupSize || 'Private (2–10 Guests)',
      pace: payload.pace || 'Unhurried',
      bestMonths: payload.bestMonths || 'October – April',
      idealSeasons: (payload.idealSeasons || ['Autumn', 'Winter', 'Spring']) as Prisma.InputJsonValue,
      heroImage: (payload.heroImage || { key: 'kashmir-dal', alt: payload.title }) as Prisma.InputJsonValue,
      gallery: (payload.gallery || [payload.heroImage || { key: 'kashmir-dal', alt: payload.title }]) as Prisma.InputJsonValue,
      overview: (payload.overview || [payload.subtitle || payload.title]) as Prisma.InputJsonValue,
      highlights: (payload.highlights || []) as Prisma.InputJsonValue,
      included: (payload.included || []) as Prisma.InputJsonValue,
      excluded: (payload.excluded || []) as Prisma.InputJsonValue,
      accommodationSummary: (payload.accommodationSummary || {
        propertyStyle: 'Curated Heritage & Boutique Stays',
        sampleStays: [],
        upgradeNote: 'Luxury sanctuary upgrades available on request.',
      }) as Prisma.InputJsonValue,
      transportSummary: payload.transportSummary || 'Private chauffeured AC vehicle & airport transfers',
      importantInfo: (payload.importantInfo || []) as Prisma.InputJsonValue,
      cancellationSummary:
        payload.cancellationSummary || 'Flexible date changes up to 30 days prior to departure.',
      faqs: (payload.faqs || []) as Prisma.InputJsonValue,
      seoTitle: payload.seoTitle || `${payload.title} | MusafirWay`,
      seoDescription: payload.seoDescription || payload.subtitle || '',
      featured: Boolean(payload.featured),
      isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
      deletedAt: null,
    };

    const saved = await prisma.$transaction(async (tx) => {
      const tour = existing
        ? await tx.tourPackage.update({ where: { id: existing.id }, data: dataObj })
        : await tx.tourPackage.create({ data: dataObj });

      if (Array.isArray(payload.itinerary)) {
        await tx.tourItinerary.deleteMany({ where: { tourPackageId: tour.id } });
        if (payload.itinerary.length > 0) {
          await tx.tourItinerary.createMany({
            data: payload.itinerary.map((d: any, idx: number) => ({
              tourPackageId: tour.id,
              dayNumber: Number(d.day || d.dayNumber || idx + 1),
              title: d.title || `Day ${idx + 1}`,
              location: d.location || tour.destinationName,
              summary: d.summary || '',
              activities: (d.activities || []) as Prisma.InputJsonValue,
              accommodation: d.accommodation || 'Boutique Stay',
              accommodationTier: d.accommodationTier || '4-Star Boutique',
              transport: d.transport || 'Private Vehicle',
              meals: d.meals || 'Breakfast',
              optionalUpgrade: d.optionalUpgrade
                ? (d.optionalUpgrade as Prisma.InputJsonValue)
                : Prisma.JsonNull,
            })),
          });
        }
      }

      return tx.tourPackage.findUniqueOrThrow({
        where: { id: tour.id },
        include: { itineraries: true },
      });
    });

    if (actorId) {
      await recordActivity(prisma, {
        action: existing ? 'TOUR_PACKAGE_UPDATED' : 'TOUR_PACKAGE_CREATED',
        module: 'Catalog',
        entityType: 'TourPackage',
        entityId: saved.id,
        actorId,
        summary: `${existing ? 'Updated' : 'Created'} tour package "${saved.title}"`,
      });
    }

    return serializeTourPackage(saved);
  },

  async deleteTour(id: string, actorId?: string) {
    await prisma.tourPackage.update({
      where: { id },
      data: { deletedAt: new Date(), isPublished: false },
    });
    if (actorId) {
      await recordActivity(prisma, {
        action: 'TOUR_PACKAGE_DELETED',
        module: 'Catalog',
        entityType: 'TourPackage',
        entityId: id,
        actorId,
        summary: `Archived tour package ${id}`,
      });
    }
  },

  // ================= SERVICES, BLOGS, REVIEWS, FAQS, SITE CONFIG, NEWSLETTER =================
  async listServices(includeDisabled = false) {
    const items = await prisma.travelService.findMany({
      where: includeDisabled ? {} : { enabled: true },
      orderBy: [{ featured: 'desc' }, { title: 'asc' }],
    });
    return items.map(serializeService);
  },

  async getServiceBySlug(slug: string) {
    const s = await prisma.travelService.findUnique({ where: { slug } });
    return s ? serializeService(s) : null;
  },

  async upsertService(payload: any, actorId?: string) {
    const slug = (
      payload.slug ||
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ).trim();

    const existing = await prisma.travelService.findFirst({
      where: { OR: [{ id: payload.id || '' }, { slug }] },
    });

    const dataObj = {
      slug,
      title: payload.title,
      shortDescription: payload.shortDescription || '',
      fullDescription: (payload.fullDescription || [payload.shortDescription || '']) as Prisma.InputJsonValue,
      iconName: payload.iconName || 'Compass',
      heroImage: (payload.heroImage || { key: 'kashmir-dal', alt: payload.title }) as Prisma.InputJsonValue,
      scope: payload.scope || 'both',
      keyBenefits: (payload.keyBenefits || []) as Prisma.InputJsonValue,
      idealFor: (payload.idealFor || []) as Prisma.InputJsonValue,
      processSteps: (payload.processSteps || []) as Prisma.InputJsonValue,
      relatedPackageCategory: payload.relatedPackageCategory || null,
      ctaLabel: payload.ctaLabel || 'Request Consultation',
      availabilityNote: payload.availabilityNote || 'Available on inquiry.',
      enabled: payload.enabled !== undefined ? Boolean(payload.enabled) : true,
      featured: Boolean(payload.featured),
    };

    const saved = existing
      ? await prisma.travelService.update({ where: { id: existing.id }, data: dataObj })
      : await prisma.travelService.create({ data: dataObj });

    if (actorId) {
      await recordActivity(prisma, {
        action: 'SERVICE_UPDATED',
        module: 'CMS',
        entityType: 'TravelService',
        entityId: saved.id,
        actorId,
        summary: `Saved travel service "${saved.title}" (${saved.enabled ? 'Enabled' : 'Paused'})`,
      });
    }
    return serializeService(saved);
  },

  async deleteService(id: string) {
    await prisma.travelService.delete({ where: { id } });
  },

  async listBlogs(includeUnpublished = false) {
    const items = await prisma.blogPost.findMany({
      where: includeUnpublished ? {} : { isPublished: true },
      orderBy: { publishedAt: 'desc' },
    });
    return items.map(serializeBlog);
  },

  async getBlogBySlug(slug: string, includeUnpublished = false) {
    const b = await prisma.blogPost.findFirst({
      where: { slug, ...(includeUnpublished ? {} : { isPublished: true }) },
    });
    return b ? serializeBlog(b) : null;
  },

  async upsertBlog(payload: any, actorId?: string) {
    const slug = (
      payload.slug ||
      payload.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    ).trim();

    const existing = await prisma.blogPost.findFirst({
      where: { OR: [{ id: payload.id || '' }, { slug }] },
    });

    const dataObj = {
      slug,
      title: payload.title,
      excerpt: payload.excerpt || '',
      category: payload.category || 'Destination Guides',
      authorName: payload.author?.name || payload.authorName || 'MusafirWay Editorial',
      authorRole: payload.author?.role || payload.authorRole || 'Destination Specialist',
      publishedAt: payload.publishedAt || new Date().toISOString().slice(0, 10),
      readingTimeMinutes: Number(payload.readingTimeMinutes || 5),
      coverImage: (payload.coverImage || { key: 'kyoto', alt: payload.title }) as Prisma.InputJsonValue,
      relatedDestinationSlug: payload.relatedDestinationSlug || null,
      tags: (payload.tags || []) as Prisma.InputJsonValue,
      sections: (payload.sections || []) as Prisma.InputJsonValue,
      seoTitle: payload.seoTitle || payload.title,
      seoDescription: payload.seoDescription || payload.excerpt || '',
      featured: Boolean(payload.featured),
      isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
    };

    const saved = existing
      ? await prisma.blogPost.update({ where: { id: existing.id }, data: dataObj })
      : await prisma.blogPost.create({ data: dataObj });

    if (actorId) {
      await recordActivity(prisma, {
        action: existing ? 'BLOG_UPDATED' : 'BLOG_PUBLISHED',
        module: 'CMS',
        entityType: 'BlogPost',
        entityId: saved.id,
        actorId,
        summary: `${existing ? 'Updated' : 'Published'} journal article "${saved.title}"`,
      });
    }
    return serializeBlog(saved);
  },

  async deleteBlog(id: string) {
    await prisma.blogPost.delete({ where: { id } });
  },

  async listReviews(includeUnmoderated = false) {
    const cfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
    const showSeed = cfg?.showSampleSeedReviews ?? true;

    const items = await prisma.review.findMany({
      where: {
        ...(showSeed ? {} : { isSampleSeed: false }),
        ...(includeUnmoderated ? {} : { moderationStatus: 'APPROVED', verifiedBooking: true }),
      },
      orderBy: { createdAt: 'desc' },
    });
    return items.map(serializeReview);
  },

  async submitPublicReview(payload: any) {
    const codeUpper = String(payload.bookingReference || '').trim().toUpperCase();
    const matchedBooking = codeUpper
      ? await prisma.booking.findFirst({
          where: { bookingCode: { equals: codeUpper, mode: 'insensitive' } },
        })
      : null;

    const verified =
      Boolean(matchedBooking) ||
      /^MW-\d{4,6}$/.test(codeUpper) ||
      /^AV-\d{4,6}$/.test(codeUpper) ||
      /^BK-\d{4}-[A-Z0-9]{4,8}$/.test(codeUpper);
    const masked = codeUpper ? `${codeUpper.slice(0, 6)}••` : 'UNVERIFIED';

    const created = await prisma.review.create({
      data: {
        reviewerName: payload.reviewerName,
        reviewerLocation: payload.reviewerLocation,
        tourSlug: payload.tourSlug || null,
        tourTitle: payload.tourTitle,
        destinationName: payload.destinationName,
        travelMonth: payload.travelMonth,
        rating: Math.min(5, Math.max(1, Number(payload.rating || 5))),
        title: payload.title,
        comment: payload.comment,
        bookingReferenceMasked: masked,
        bookingReferenceRaw: codeUpper || null,
        verifiedBooking: verified,
        moderationStatus: 'PENDING',
        isSampleSeed: false,
        displayDate: new Date().toISOString().slice(0, 10),
      },
    });
    return serializeReview(created);
  },

  async moderateReview(id: string, status: 'approved' | 'rejected', actorId?: string) {
    const upper = status.toUpperCase() as 'APPROVED' | 'REJECTED';
    const updated = await prisma.review.update({
      where: { id },
      data: {
        moderationStatus: upper,
        ...(upper === 'APPROVED' ? { verifiedBooking: true } : {}),
      },
    });
    if (actorId) {
      await recordActivity(prisma, {
        action: 'REVIEW_MODERATED',
        module: 'CMS',
        entityType: 'Review',
        entityId: id,
        actorId,
        summary: `Marked review by ${updated.reviewerName} as ${upper}`,
      });
    }
    return serializeReview(updated);
  },

  async listFaqs(includeUnpublished = false) {
    const items = await prisma.fAQ.findMany({
      where: includeUnpublished ? {} : { isPublished: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return items.map(serializeFaq);
  },

  async upsertFaq(payload: any, actorId?: string) {
    const existing = payload.id ? await prisma.fAQ.findUnique({ where: { id: payload.id } }) : null;
    const dataObj = {
      category: payload.category || 'Booking',
      question: payload.question,
      answer: payload.answer,
      sortOrder: Number(payload.sortOrder ?? 10),
      featuredOnHome: Boolean(payload.featuredOnHome),
      isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
    };
    const saved = existing
      ? await prisma.fAQ.update({ where: { id: existing.id }, data: dataObj })
      : await prisma.fAQ.create({ data: dataObj });

    if (actorId) {
      await recordActivity(prisma, {
        action: 'FAQ_SAVED',
        module: 'CMS',
        entityType: 'FAQ',
        entityId: saved.id,
        actorId,
        summary: `Saved FAQ "${saved.question.slice(0, 50)}"`,
      });
    }
    return serializeFaq(saved);
  },

  async deleteFaq(id: string) {
    await prisma.fAQ.delete({ where: { id } });
  },

  async getSiteConfig() {
    const cfg = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
    if (!cfg) throw new AppError('Site configuration missing', 404);
    return serializeSiteConfig(cfg);
  },

  async updateSiteConfig(patch: any, actorId?: string) {
    const updated = await prisma.siteConfig.update({
      where: { id: 'default' },
      data: {
        ...(patch.brandName !== undefined ? { brandName: patch.brandName } : {}),
        ...(patch.brandTagline !== undefined ? { brandTagline: patch.brandTagline } : {}),
        ...(patch.heroHeadline !== undefined ? { heroHeadline: patch.heroHeadline } : {}),
        ...(patch.heroSubheadline !== undefined ? { heroSubheadline: patch.heroSubheadline } : {}),
        ...(patch.contactEmail !== undefined ? { contactEmail: patch.contactEmail } : {}),
        ...(patch.contactPhone !== undefined ? { contactPhone: patch.contactPhone } : {}),
        ...(patch.whatsappNumber !== undefined ? { whatsappNumber: patch.whatsappNumber } : {}),
        ...(patch.officeAddressPlaceholder !== undefined
          ? { officeAddressPlaceholder: patch.officeAddressPlaceholder }
          : {}),
        ...(patch.businessHours !== undefined ? { businessHours: patch.businessHours } : {}),
        ...(patch.googleMapsEmbedUrl !== undefined
          ? { googleMapsEmbedUrl: patch.googleMapsEmbedUrl }
          : {}),
        ...(patch.legalEntityPlaceholder !== undefined
          ? { legalEntityPlaceholder: patch.legalEntityPlaceholder }
          : {}),
        ...(patch.jurisdictionPlaceholder !== undefined
          ? { jurisdictionPlaceholder: patch.jurisdictionPlaceholder }
          : {}),
        ...(patch.showSampleSeedReviews !== undefined
          ? { showSampleSeedReviews: Boolean(patch.showSampleSeedReviews) }
          : {}),
        ...(patch.socialLinks !== undefined
          ? { socialLinks: patch.socialLinks as Prisma.InputJsonValue }
          : {}),
        ...(patch.stats !== undefined ? { stats: patch.stats as Prisma.InputJsonValue } : {}),
        ...(patch.seoDefaults !== undefined
          ? { seoDefaults: patch.seoDefaults as Prisma.InputJsonValue }
          : {}),
        ...(patch.legalPrivacyContent !== undefined
          ? { legalPrivacyContent: patch.legalPrivacyContent }
          : {}),
        ...(patch.legalTermsContent !== undefined
          ? { legalTermsContent: patch.legalTermsContent }
          : {}),
        ...(patch.legalCancellationContent !== undefined
          ? { legalCancellationContent: patch.legalCancellationContent }
          : {}),
      },
    });
    if (actorId) {
      await recordActivity(prisma, {
        action: 'SITE_CONFIG_UPDATED',
        module: 'CMS',
        entityType: 'SiteConfig',
        entityId: 'default',
        actorId,
        summary: 'Updated website brand, contact, legal, or SEO configuration',
      });
    }
    return serializeSiteConfig(updated);
  },

  async subscribeNewsletter(email: string, source = 'WEBSITE_FOOTER') {
    const clean = email.trim().toLowerCase();
    await prisma.newsletterSubscriber.upsert({
      where: { email: clean },
      update: { status: 'ACTIVE' },
      create: { email: clean, source, status: 'ACTIVE' },
    });
    return {
      subscribed: true,
      mode: 'Subscribed to PostgreSQL Dispatch List',
    };
  },

  async listNewsletterSubscribers() {
    return prisma.newsletterSubscriber.findMany({
      orderBy: { subscribedAt: 'desc' },
    });
  },
};
