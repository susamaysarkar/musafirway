import {
  BlogPost,
  Destination,
  FAQ,
  Lead,
  Review,
  SiteConfig,
  TourItinerary,
  TourPackage,
  TravelService,
} from '@prisma/client';
import { toNumber } from './decimal';

export function serializeDestination(d: Destination) {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    country: d.country,
    scope: d.scope === 'INTERNATIONAL' ? 'international' : 'domestic',
    indiaRegion: d.indiaRegion || undefined,
    stateOrTerritory: d.stateOrTerritory || undefined,
    region: d.region,
    coordinates: d.coordinates,
    tagline: d.tagline,
    shortDescription: d.shortDescription,
    overview: (d.overview as string[]) || [],
    heroImage: d.heroImage,
    gallery: (d.gallery as unknown[]) || [],
    bestTimeToVisit: d.bestTimeToVisit,
    idealSeasons: (d.idealSeasons as string[]) || [],
    suggestedDuration: d.suggestedDuration,
    minDays: d.minDays,
    maxDays: d.maxDays,
    startingPriceUSD: toNumber(d.startingPriceUSD),
    startingPriceINR: toNumber(d.startingPriceINR),
    budgetTier: d.budgetTier,
    travelStyles: (d.travelStyles as string[]) || [],
    popularAttractions: (d.popularAttractions as unknown[]) || [],
    thingsToDo: (d.thingsToDo as string[]) || [],
    localExperiences: (d.localExperiences as unknown[]) || [],
    travelTips: (d.travelTips as string[]) || [],
    seoTitle: d.seoTitle || undefined,
    seoDescription: d.seoDescription || undefined,
    featured: d.featured,
    isPublished: d.isPublished,
    createdAt: d.createdAt,
    updatedAt: d.updatedAt,
  };
}

export function serializeTourPackage(t: TourPackage & { itineraries?: TourItinerary[] }) {
  const sortedDays = [...(t.itineraries || [])].sort((a, b) => a.dayNumber - b.dayNumber);
  return {
    id: t.id,
    slug: t.slug,
    title: t.title,
    subtitle: t.subtitle,
    destinationSlug: t.destinationSlug,
    destinationName: t.destinationName,
    destinationId: t.destinationId || undefined,
    country: t.country,
    scope: t.scope === 'INTERNATIONAL' ? 'international' : 'domestic',
    indiaRegion: t.indiaRegion || undefined,
    region: t.region,
    category: t.category,
    packageCategories: (t.packageCategories as string[]) || [],
    travelStyles: (t.travelStyles as string[]) || [],
    durationDays: t.durationDays,
    durationLabel: t.durationLabel,
    startingPriceUSD: toNumber(t.startingPriceUSD),
    basePriceINR: toNumber(t.basePriceINR),
    discountPercent: toNumber(t.discountPercent),
    pricingNote: t.pricingNote || undefined,
    seasonalPricing: t.seasonalPricing || [],
    groupSize: t.groupSize,
    pace: t.pace,
    bestMonths: t.bestMonths,
    idealSeasons: (t.idealSeasons as string[]) || [],
    heroImage: t.heroImage,
    gallery: (t.gallery as unknown[]) || [],
    overview: (t.overview as string[]) || [],
    highlights: (t.highlights as string[]) || [],
    included: (t.included as string[]) || [],
    excluded: (t.excluded as string[]) || [],
    itinerary: sortedDays.map((day) => ({
      day: day.dayNumber,
      title: day.title,
      location: day.location,
      summary: day.summary,
      activities: (day.activities as string[]) || [],
      accommodation: day.accommodation,
      accommodationTier: day.accommodationTier,
      transport: day.transport,
      meals: day.meals,
      optionalUpgrade: day.optionalUpgrade || undefined,
    })),
    accommodationSummary: t.accommodationSummary,
    transportSummary: t.transportSummary,
    importantInfo: (t.importantInfo as string[]) || [],
    cancellationSummary: t.cancellationSummary,
    faqs: (t.faqs as unknown[]) || [],
    seoTitle: t.seoTitle || undefined,
    seoDescription: t.seoDescription || undefined,
    featured: t.featured,
    isPublished: t.isPublished,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

export function serializeService(s: TravelService) {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    shortDescription: s.shortDescription,
    fullDescription: (s.fullDescription as string[]) || [],
    iconName: s.iconName,
    heroImage: s.heroImage,
    scope: s.scope,
    keyBenefits: (s.keyBenefits as string[]) || [],
    idealFor: (s.idealFor as string[]) || [],
    processSteps: (s.processSteps as string[]) || [],
    relatedPackageCategory: s.relatedPackageCategory || undefined,
    ctaLabel: s.ctaLabel,
    availabilityNote: s.availabilityNote,
    enabled: s.enabled,
    featured: s.featured,
  };
}

export function serializeBlog(b: BlogPost) {
  return {
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    category: b.category,
    author: {
      name: b.authorName,
      role: b.authorRole,
    },
    publishedAt: b.publishedAt,
    readingTimeMinutes: b.readingTimeMinutes,
    coverImage: b.coverImage,
    relatedDestinationSlug: b.relatedDestinationSlug || undefined,
    tags: (b.tags as string[]) || [],
    featured: b.featured,
    isPublished: b.isPublished,
    seoTitle: b.seoTitle || undefined,
    seoDescription: b.seoDescription || undefined,
    sections: (b.sections as unknown[]) || [],
  };
}

export function serializeReview(r: Review) {
  return {
    id: r.id,
    reviewerName: r.reviewerName,
    reviewerLocation: r.reviewerLocation,
    tourSlug: r.tourSlug || undefined,
    tourTitle: r.tourTitle,
    destinationName: r.destinationName,
    travelMonth: r.travelMonth,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    bookingReferenceMasked: r.bookingReferenceMasked,
    verifiedBooking: r.verifiedBooking,
    moderationStatus: r.moderationStatus.toLowerCase() as 'pending' | 'approved' | 'rejected',
    isSampleSeed: r.isSampleSeed,
    createdAt: r.displayDate,
  };
}

export function serializeFaq(f: FAQ) {
  return {
    id: f.id,
    category: f.category,
    question: f.question,
    answer: f.answer,
    sortOrder: f.sortOrder,
    featuredOnHome: f.featuredOnHome,
    isPublished: f.isPublished,
  };
}

export function serializeSiteConfig(cfg: SiteConfig) {
  return {
    brandName: cfg.brandName,
    brandTagline: cfg.brandTagline,
    heroHeadline: cfg.heroHeadline,
    heroSubheadline: cfg.heroSubheadline,
    contactEmail: cfg.contactEmail,
    contactPhone: cfg.contactPhone,
    whatsappNumber: cfg.whatsappNumber,
    officeAddressPlaceholder: cfg.officeAddressPlaceholder,
    businessHours: cfg.businessHours,
    googleMapsEmbedUrl: cfg.googleMapsEmbedUrl,
    legalEntityPlaceholder: cfg.legalEntityPlaceholder,
    jurisdictionPlaceholder: cfg.jurisdictionPlaceholder,
    primaryCurrency: cfg.primaryCurrency,
    usdToInrRate: toNumber(cfg.usdToInrRate),
    showSampleSeedReviews: cfg.showSampleSeedReviews,
    socialLinks: cfg.socialLinks,
    stats: cfg.stats,
    seoDefaults: cfg.seoDefaults || {},
    legalPrivacyContent: cfg.legalPrivacyContent || '',
    legalTermsContent: cfg.legalTermsContent || '',
    legalCancellationContent: cfg.legalCancellationContent || '',
  };
}

export function serializeLeadAsPublicInquiry(lead: Lead) {
  const mappedStatus =
    lead.status === 'PROPOSAL_SENT' || lead.status === 'NEGOTIATION' || lead.status === 'CONVERTED'
      ? 'proposal-sent'
      : lead.status === 'CONTACTED' || lead.status === 'QUALIFIED'
      ? 'in-consultation'
      : 'new';

  return {
    id: lead.id,
    type:
      lead.enquirySource === 'CONTACT_FORM'
        ? 'contact'
        : lead.enquirySource === 'TRIP_PLANNER'
        ? 'custom-trip'
        : lead.enquirySource === 'SERVICE_INQUIRY'
        ? 'service-inquiry'
        : 'tour-inquiry',
    referenceCode: lead.referenceCode,
    leadCode: lead.leadCode,
    fullName: lead.fullName,
    email: lead.email,
    countryCode: lead.countryCode || undefined,
    phone: lead.phone,
    destinationOrTour: lead.interestedTourTitle || lead.destinationName || 'Custom Journey',
    travelScope: lead.travelScope.toLowerCase(),
    preferredDates: lead.preferredDatesText || undefined,
    travelers: lead.adults + lead.children + lead.infants,
    durationDays: lead.durationDays || undefined,
    budgetRange: lead.budgetRangeText || undefined,
    travelStyle: lead.travelStyle || undefined,
    customizedNotes: lead.customizedNotes || undefined,
    message: lead.additionalRequirements || '',
    currency: lead.currency,
    status: mappedStatus,
    createdAt: lead.createdAt.toISOString(),
  };
}
