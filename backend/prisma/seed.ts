import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Prisma, PrismaClient, RoleName } from '@prisma/client';
import { INITIAL_DESTINATIONS } from '../../src/data/destinations';
import { INITIAL_TOURS } from '../../src/data/tours';
import { INITIAL_SERVICES } from '../../src/data/services';
import { INITIAL_BLOGS } from '../../src/data/blogs';
import { INITIAL_REVIEWS } from '../../src/data/reviews';
import { INITIAL_FAQS } from '../../src/data/faqs';

const prisma = new PrismaClient();
const USD_TO_INR = 84.5;

const PERMISSIONS = [
  { code: 'dashboard:view', module: 'Dashboard', description: 'View executive analytics and KPIs' },
  { code: 'leads:view', module: 'CRM Leads', description: 'View CRM leads and enquiries' },
  { code: 'leads:manage', module: 'CRM Leads', description: 'Create, edit, assign, and convert leads' },
  { code: 'leads:delete', module: 'CRM Leads', description: 'Archive or delete leads' },
  { code: 'customers:view', module: 'Customers', description: 'View customer profiles and history' },
  { code: 'customers:manage', module: 'Customers', description: 'Create and update customer profiles' },
  { code: 'followups:view', module: 'Follow-Ups', description: 'View scheduled follow-ups and tasks' },
  { code: 'followups:manage', module: 'Follow-Ups', description: 'Schedule, complete, and reschedule follow-ups' },
  { code: 'bookings:view', module: 'Bookings', description: 'View bookings, travellers, and invoices' },
  { code: 'bookings:manage', module: 'Bookings', description: 'Create and update bookings' },
  { code: 'bookings:cancel', module: 'Bookings', description: 'Cancel bookings and record cancellation terms' },
  { code: 'payments:view', module: 'Finance', description: 'View payment ledger and invoices' },
  { code: 'payments:manage', module: 'Finance', description: 'Record payments and verify transactions' },
  { code: 'refunds:manage', module: 'Finance', description: 'Process refunds and credit notes' },
  { code: 'operations:view', module: 'Operations', description: 'View group departures and manifests' },
  { code: 'operations:manage', module: 'Operations', description: 'Manage departures, rooming, guides, and checklists' },
  { code: 'destinations:manage', module: 'Catalog', description: 'Create, edit, and publish destinations' },
  { code: 'tours:manage', module: 'Catalog', description: 'Create, edit, and publish tour packages & itineraries' },
  { code: 'cms:manage', module: 'CMS', description: 'Manage services, blogs, reviews, FAQs, legal, and site config' },
  { code: 'employees:view', module: 'Employees', description: 'View employee directory and performance' },
  { code: 'employees:manage', module: 'Employees', description: 'Add, edit, activate, and assign employee roles' },
  { code: 'reports:view', module: 'Reports', description: 'Access financial, sales, and operational reports' },
];

const ROLE_DEFINITIONS: {
  name: RoleName;
  label: string;
  description: string;
  permissions: string[];
}[] = [
  {
    name: 'SUPER_ADMIN',
    label: 'Super Admin',
    description: 'Full unrestricted control over platform settings, RBAC, finance, CRM, operations, and CMS.',
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    name: 'ADMIN',
    label: 'Admin',
    description: 'Administrative access across CRM, bookings, payments, operations, catalog, CMS, and team management.',
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    name: 'MANAGER',
    label: 'Manager',
    description: 'Oversees sales pipeline, bookings, travel operations, customer experience, and performance reports.',
    permissions: [
      'dashboard:view',
      'leads:view',
      'leads:manage',
      'customers:view',
      'customers:manage',
      'followups:view',
      'followups:manage',
      'bookings:view',
      'bookings:manage',
      'bookings:cancel',
      'payments:view',
      'operations:view',
      'operations:manage',
      'destinations:manage',
      'tours:manage',
      'employees:view',
      'reports:view',
    ],
  },
  {
    name: 'SALES_EXECUTIVE',
    label: 'Sales Executive',
    description: 'Manages inbound travel enquiries, lead qualification, proposals, follow-ups, and customer conversion.',
    permissions: [
      'dashboard:view',
      'leads:view',
      'leads:manage',
      'customers:view',
      'customers:manage',
      'followups:view',
      'followups:manage',
      'bookings:view',
      'bookings:manage',
    ],
  },
  {
    name: 'BOOKING_EXECUTIVE',
    label: 'Booking Executive',
    description: 'Handles booking confirmations, traveller manifests, departures, hotel/transport vouchers, and operations.',
    permissions: [
      'dashboard:view',
      'customers:view',
      'customers:manage',
      'bookings:view',
      'bookings:manage',
      'bookings:cancel',
      'payments:view',
      'operations:view',
      'operations:manage',
    ],
  },
  {
    name: 'ACCOUNTANT',
    label: 'Accountant',
    description: 'Manages payment collection, bank/UPI reconciliations, GST invoices, refunds, and financial reports.',
    permissions: [
      'dashboard:view',
      'customers:view',
      'bookings:view',
      'payments:view',
      'payments:manage',
      'refunds:manage',
      'reports:view',
    ],
  },
  {
    name: 'CONTENT_MANAGER',
    label: 'Content Manager',
    description: 'Curates destinations, tour packages, travel services, editorial journal, reviews, FAQs, and SEO.',
    permissions: [
      'dashboard:view',
      'destinations:manage',
      'tours:manage',
      'cms:manage',
    ],
  },
];

async function main() {
  console.log('🌱 Seeding MusafirWay Tour & Travel Management Platform...');

  // 1. Permissions & Roles
  const permMap = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const saved = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module, description: perm.description },
      create: perm,
    });
    permMap.set(perm.code, saved.id);
  }

  const roleMap = new Map<RoleName, string>();
  for (const r of ROLE_DEFINITIONS) {
    const savedRole = await prisma.role.upsert({
      where: { name: r.name },
      update: { label: r.label, description: r.description },
      create: { name: r.name, label: r.label, description: r.description },
    });
    roleMap.set(r.name, savedRole.id);

    await prisma.rolePermission.deleteMany({ where: { roleId: savedRole.id } });
    await prisma.rolePermission.createMany({
      data: r.permissions.map((code) => ({
        roleId: savedRole.id,
        permissionId: permMap.get(code)!,
      })),
    });
  }

  // 2. Super Admin & Staff Team
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@musafirway.com').toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'MusafirWay@2026!';
  const adminName = process.env.ADMIN_SEED_NAME || 'Aarav Mehta';
  const defaultStaffHash = await bcrypt.hash(adminPassword, 12);

  const staffSeed = [
    {
      email: adminEmail,
      fullName: adminName,
      phone: '+91 98201 44100',
      role: 'SUPER_ADMIN' as RoleName,
      code: 'EMP-001',
      dept: 'Executive Leadership',
      designation: 'Founder & Managing Director',
      targetINR: 5000000,
    },
    {
      email: 'priya.nair@musafirway.com',
      fullName: 'Priya Nair',
      phone: '+91 98201 44102',
      role: 'MANAGER' as RoleName,
      code: 'EMP-002',
      dept: 'Sales & Operations',
      designation: 'Head of Domestic & International Holidays',
      targetINR: 3500000,
    },
    {
      email: 'kabir.sharma@musafirway.com',
      fullName: 'Kabir Sharma',
      phone: '+91 98201 44103',
      role: 'SALES_EXECUTIVE' as RoleName,
      code: 'EMP-003',
      dept: 'Consultative Sales',
      designation: 'Senior Travel Specialist — India & Himalaya',
      targetINR: 1800000,
    },
    {
      email: 'ananya.sen@musafirway.com',
      fullName: 'Ananya Sen',
      phone: '+91 98201 44104',
      role: 'SALES_EXECUTIVE' as RoleName,
      code: 'EMP-004',
      dept: 'Consultative Sales',
      designation: 'Senior Travel Specialist — Europe & Asia',
      targetINR: 2200000,
    },
    {
      email: 'vikram.rao@musafirway.com',
      fullName: 'Vikram Rao',
      phone: '+91 98201 44105',
      role: 'BOOKING_EXECUTIVE' as RoleName,
      code: 'EMP-005',
      dept: 'Travel Operations',
      designation: 'Lead Reservations & Departure Coordinator',
      targetINR: 0,
    },
    {
      email: 'neha.kulkarni@musafirway.com',
      fullName: 'Neha Kulkarni',
      phone: '+91 98201 44106',
      role: 'ACCOUNTANT' as RoleName,
      code: 'EMP-006',
      dept: 'Finance & Accounts',
      designation: 'Senior Travel Accountant',
      targetINR: 0,
    },
    {
      email: 'clara.conti@musafirway.com',
      fullName: 'Clara Conti',
      phone: '+91 98201 44107',
      role: 'CONTENT_MANAGER' as RoleName,
      code: 'EMP-007',
      dept: 'Editorial & Product',
      designation: 'Destination & Content Curator',
      targetINR: 0,
    },
  ];

  const usersByEmail = new Map<string, string>();
  for (const emp of staffSeed) {
    const user = await prisma.user.upsert({
      where: { email: emp.email },
      update: {
        fullName: emp.fullName,
        phone: emp.phone,
        roleId: roleMap.get(emp.role)!,
        isActive: true,
      },
      create: {
        email: emp.email,
        passwordHash: defaultStaffHash,
        fullName: emp.fullName,
        phone: emp.phone,
        roleId: roleMap.get(emp.role)!,
        isActive: true,
      },
    });
    usersByEmail.set(emp.email, user.id);

    await prisma.employeeProfile.upsert({
      where: { userId: user.id },
      update: {
        department: emp.dept,
        designation: emp.designation,
        monthlyTargetRevenueINR: new Prisma.Decimal(emp.targetINR),
      },
      create: {
        userId: user.id,
        employeeCode: emp.code,
        department: emp.dept,
        designation: emp.designation,
        monthlyTargetRevenueINR: new Prisma.Decimal(emp.targetINR),
      },
    });
  }

  // 3. SiteConfig & Legal Pages
  await prisma.siteConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      brandName: 'MusafirWay',
      brandTagline: 'Every Journey Has a Story.',
      heroHeadline: 'Discover India & The World. Every Journey Has a Story.',
      heroSubheadline:
        'Thoughtfully paced journeys across North, South, East & West India and curated international destinations—designed around authentic stays, transparent planning, and responsive personal support.',
      contactEmail: 'concierge@musafirway.com',
      contactPhone: '+91 98765 43210 (Editable Placeholder)',
      whatsappNumber: '919876543210',
      officeAddressPlaceholder:
        '[Editable Office Address Placeholder — Configure your verified physical address & Google Maps embed URL in Admin CMS → Brand & Legal]',
      businessHours: 'Monday – Saturday: 09:30 – 19:00 IST · Sunday: By Prior Appointment',
      googleMapsEmbedUrl: '',
      legalEntityPlaceholder: 'MusafirWay Journeys Pvt. Ltd. (Editable Registration Placeholder)',
      jurisdictionPlaceholder: 'Courts of Mumbai / Kolkata, India (Editable Placeholder)',
      primaryCurrency: 'INR',
      usdToInrRate: new Prisma.Decimal(USD_TO_INR),
      showSampleSeedReviews: true,
      socialLinks: {
        instagram: 'https://instagram.com',
        linkedin: 'https://linkedin.com',
        pinterest: 'https://pinterest.com',
        youtube: 'https://youtube.com',
      },
      stats: [
        {
          label: 'India & Global Scope',
          value: '71',
          note: 'Curated destination guides across 4 Indian zones & 6 continents',
        },
        {
          label: 'Tailored Pacing',
          value: '100%',
          note: 'Itineraries customized around your dates, family & comfort',
        },
        {
          label: 'Travel Services',
          value: '12',
          note: 'Configurable domestic, international, honeymoon, family & custom offerings',
        },
        {
          label: 'Pricing Clarity',
          value: 'Open',
          note: 'Clearly itemized inclusions & indicative tariffs with zero hidden fees',
        },
      ],
      seoDefaults: {
        defaultTitle: 'MusafirWay — Every Journey Has a Story. | Indian & International Tour Packages',
        defaultDescription:
          'MusafirWay — Every Journey Has a Story. Explore 71 curated Indian and international destinations, customizable tour packages, honeymoon escapes, family holidays, and end-to-end travel planning.',
      },
      legalPrivacyContent:
        'MusafirWay collects inquiry, booking, and travel preference details solely to prepare travel proposals, manage confirmed reservations, and coordinate verified ground partners. Customer records are stored securely in PostgreSQL and are never sold to third parties.',
      legalTermsContent:
        'All website prices are indicative starting rates subject to seasonal hotel inventory, flight/transport availability, and final written itinerary confirmation. A booking is confirmed only upon issuance of a formal Booking Confirmation & deposit receipt.',
      legalCancellationContent:
        'Cancellation schedules vary by destination, airline rules, and boutique hotel policies. Standard land arrangements allow flexible date rescheduling or tiered refunds when requested 45+ days before departure, subject to non-refundable permits.',
    },
  });

  // 4. All 71 Destinations
  const destIdBySlug = new Map<string, string>();
  for (const dest of INITIAL_DESTINATIONS) {
    const scopeEnum = dest.scope === 'international' ? 'INTERNATIONAL' : 'DOMESTIC';
    const inrPrice = Math.round(dest.startingPriceUSD * USD_TO_INR);
    const saved = await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: {
        name: dest.name,
        country: dest.country,
        scope: scopeEnum,
        indiaRegion: dest.indiaRegion || null,
        stateOrTerritory: dest.stateOrTerritory || null,
        region: dest.region,
        coordinates: dest.coordinates,
        tagline: dest.tagline,
        shortDescription: dest.shortDescription,
        overview: dest.overview as unknown as Prisma.InputJsonValue,
        heroImage: dest.heroImage as unknown as Prisma.InputJsonValue,
        gallery: dest.gallery as unknown as Prisma.InputJsonValue,
        bestTimeToVisit: dest.bestTimeToVisit,
        idealSeasons: dest.idealSeasons as unknown as Prisma.InputJsonValue,
        suggestedDuration: dest.suggestedDuration,
        minDays: dest.minDays,
        maxDays: dest.maxDays,
        startingPriceUSD: new Prisma.Decimal(dest.startingPriceUSD),
        startingPriceINR: new Prisma.Decimal(inrPrice),
        budgetTier: dest.budgetTier,
        travelStyles: dest.travelStyles as unknown as Prisma.InputJsonValue,
        popularAttractions: dest.popularAttractions as unknown as Prisma.InputJsonValue,
        thingsToDo: dest.thingsToDo as unknown as Prisma.InputJsonValue,
        localExperiences: dest.localExperiences as unknown as Prisma.InputJsonValue,
        travelTips: dest.travelTips as unknown as Prisma.InputJsonValue,
        featured: dest.featured,
      },
      create: {
        id: dest.id,
        slug: dest.slug,
        name: dest.name,
        country: dest.country,
        scope: scopeEnum,
        indiaRegion: dest.indiaRegion || null,
        stateOrTerritory: dest.stateOrTerritory || null,
        region: dest.region,
        coordinates: dest.coordinates,
        tagline: dest.tagline,
        shortDescription: dest.shortDescription,
        overview: dest.overview as unknown as Prisma.InputJsonValue,
        heroImage: dest.heroImage as unknown as Prisma.InputJsonValue,
        gallery: dest.gallery as unknown as Prisma.InputJsonValue,
        bestTimeToVisit: dest.bestTimeToVisit,
        idealSeasons: dest.idealSeasons as unknown as Prisma.InputJsonValue,
        suggestedDuration: dest.suggestedDuration,
        minDays: dest.minDays,
        maxDays: dest.maxDays,
        startingPriceUSD: new Prisma.Decimal(dest.startingPriceUSD),
        startingPriceINR: new Prisma.Decimal(inrPrice),
        budgetTier: dest.budgetTier,
        travelStyles: dest.travelStyles as unknown as Prisma.InputJsonValue,
        popularAttractions: dest.popularAttractions as unknown as Prisma.InputJsonValue,
        thingsToDo: dest.thingsToDo as unknown as Prisma.InputJsonValue,
        localExperiences: dest.localExperiences as unknown as Prisma.InputJsonValue,
        travelTips: dest.travelTips as unknown as Prisma.InputJsonValue,
        seoTitle: `${dest.name} Tour Packages & Travel Guide | MusafirWay`,
        seoDescription: dest.shortDescription,
        featured: dest.featured,
        isPublished: true,
      },
    });
    destIdBySlug.set(dest.slug, saved.id);
  }

  // 5. All 22 Tour Packages + Normalized TourItinerary Rows
  const tourBySlug = new Map<string, { id: string; title: string; destId: string | null; inr: number; days: number }>();
  for (const tour of INITIAL_TOURS) {
    const scopeEnum =
      tour.scope === 'international' || tour.country !== 'India' ? 'INTERNATIONAL' : 'DOMESTIC';
    const baseINR = Math.round(tour.startingPriceUSD * USD_TO_INR);
    const destinationId = destIdBySlug.get(tour.destinationSlug) || null;
    const defaultPkgCats =
      tour.packageCategories && tour.packageCategories.length > 0
        ? tour.packageCategories
        : [
            scopeEnum === 'DOMESTIC' ? 'Domestic Tour Packages' : 'International Tour Packages',
            'Customized Packages',
          ];

    const savedTour = await prisma.tourPackage.upsert({
      where: { slug: tour.slug },
      update: {
        title: tour.title,
        subtitle: tour.subtitle,
        destinationSlug: tour.destinationSlug,
        destinationName: tour.destinationName,
        destinationId,
        country: tour.country,
        scope: scopeEnum,
        indiaRegion: tour.indiaRegion || null,
        region: tour.region,
        category: tour.category,
        packageCategories: defaultPkgCats as unknown as Prisma.InputJsonValue,
        travelStyles: tour.travelStyles as unknown as Prisma.InputJsonValue,
        durationDays: tour.durationDays,
        durationLabel: tour.durationLabel,
        startingPriceUSD: new Prisma.Decimal(tour.startingPriceUSD),
        basePriceINR: new Prisma.Decimal(baseINR),
        pricingNote:
          tour.pricingNote ||
          'Indicative per-person starting rate based on twin sharing; final quote tailored to travel dates and hotel tier.',
        groupSize: tour.groupSize,
        pace: tour.pace,
        bestMonths: tour.bestMonths,
        idealSeasons: tour.idealSeasons as unknown as Prisma.InputJsonValue,
        heroImage: tour.heroImage as unknown as Prisma.InputJsonValue,
        gallery: tour.gallery as unknown as Prisma.InputJsonValue,
        overview: tour.overview as unknown as Prisma.InputJsonValue,
        highlights: tour.highlights as unknown as Prisma.InputJsonValue,
        included: tour.included as unknown as Prisma.InputJsonValue,
        excluded: tour.excluded as unknown as Prisma.InputJsonValue,
        accommodationSummary: tour.accommodationSummary as unknown as Prisma.InputJsonValue,
        transportSummary: tour.transportSummary,
        importantInfo: tour.importantInfo as unknown as Prisma.InputJsonValue,
        cancellationSummary: tour.cancellationSummary,
        faqs: tour.faqs as unknown as Prisma.InputJsonValue,
        featured: tour.featured,
      },
      create: {
        id: tour.id,
        slug: tour.slug,
        title: tour.title,
        subtitle: tour.subtitle,
        destinationSlug: tour.destinationSlug,
        destinationName: tour.destinationName,
        destinationId,
        country: tour.country,
        scope: scopeEnum,
        indiaRegion: tour.indiaRegion || null,
        region: tour.region,
        category: tour.category,
        packageCategories: defaultPkgCats as unknown as Prisma.InputJsonValue,
        travelStyles: tour.travelStyles as unknown as Prisma.InputJsonValue,
        durationDays: tour.durationDays,
        durationLabel: tour.durationLabel,
        startingPriceUSD: new Prisma.Decimal(tour.startingPriceUSD),
        basePriceINR: new Prisma.Decimal(baseINR),
        discountPercent: new Prisma.Decimal(0),
        pricingNote:
          tour.pricingNote ||
          'Indicative per-person starting rate based on twin sharing; final quote tailored to travel dates and hotel tier.',
        seasonalPricing: [
          { season: 'Peak Season', multiplier: 1.15, months: tour.bestMonths },
          { season: 'Shoulder Season', multiplier: 1.0, months: 'Spring / Autumn' },
        ] as unknown as Prisma.InputJsonValue,
        groupSize: tour.groupSize,
        pace: tour.pace,
        bestMonths: tour.bestMonths,
        idealSeasons: tour.idealSeasons as unknown as Prisma.InputJsonValue,
        heroImage: tour.heroImage as unknown as Prisma.InputJsonValue,
        gallery: tour.gallery as unknown as Prisma.InputJsonValue,
        overview: tour.overview as unknown as Prisma.InputJsonValue,
        highlights: tour.highlights as unknown as Prisma.InputJsonValue,
        included: tour.included as unknown as Prisma.InputJsonValue,
        excluded: tour.excluded as unknown as Prisma.InputJsonValue,
        accommodationSummary: tour.accommodationSummary as unknown as Prisma.InputJsonValue,
        transportSummary: tour.transportSummary,
        importantInfo: tour.importantInfo as unknown as Prisma.InputJsonValue,
        cancellationSummary: tour.cancellationSummary,
        faqs: tour.faqs as unknown as Prisma.InputJsonValue,
        seoTitle: `${tour.title} (${tour.durationLabel}) | MusafirWay`,
        seoDescription: tour.subtitle,
        featured: tour.featured,
        isPublished: true,
      },
    });

    await prisma.tourItinerary.deleteMany({ where: { tourPackageId: savedTour.id } });
    if (tour.itinerary && tour.itinerary.length > 0) {
      await prisma.tourItinerary.createMany({
        data: tour.itinerary.map((day) => ({
          tourPackageId: savedTour.id,
          dayNumber: day.day,
          title: day.title,
          location: day.location,
          summary: day.summary,
          activities: day.activities as unknown as Prisma.InputJsonValue,
          accommodation: day.accommodation,
          accommodationTier: day.accommodationTier,
          transport: day.transport,
          meals: day.meals,
          optionalUpgrade: day.optionalUpgrade
            ? (day.optionalUpgrade as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        })),
      });
    }

    tourBySlug.set(tour.slug, {
      id: savedTour.id,
      title: savedTour.title,
      destId: destinationId,
      inr: baseINR,
      days: tour.durationDays,
    });
  }

  // 6. All 12 Travel Services
  for (const svc of INITIAL_SERVICES) {
    await prisma.travelService.upsert({
      where: { slug: svc.slug },
      update: {
        title: svc.title,
        shortDescription: svc.shortDescription,
        fullDescription: svc.fullDescription as unknown as Prisma.InputJsonValue,
        iconName: svc.iconName,
        heroImage: svc.heroImage as unknown as Prisma.InputJsonValue,
        scope: svc.scope,
        keyBenefits: svc.keyBenefits as unknown as Prisma.InputJsonValue,
        idealFor: svc.idealFor as unknown as Prisma.InputJsonValue,
        processSteps: svc.processSteps as unknown as Prisma.InputJsonValue,
        relatedPackageCategory: svc.relatedPackageCategory || null,
        ctaLabel: svc.ctaLabel,
        availabilityNote: svc.availabilityNote,
        enabled: svc.enabled,
        featured: svc.featured,
      },
      create: {
        id: svc.id,
        slug: svc.slug,
        title: svc.title,
        shortDescription: svc.shortDescription,
        fullDescription: svc.fullDescription as unknown as Prisma.InputJsonValue,
        iconName: svc.iconName,
        heroImage: svc.heroImage as unknown as Prisma.InputJsonValue,
        scope: svc.scope,
        keyBenefits: svc.keyBenefits as unknown as Prisma.InputJsonValue,
        idealFor: svc.idealFor as unknown as Prisma.InputJsonValue,
        processSteps: svc.processSteps as unknown as Prisma.InputJsonValue,
        relatedPackageCategory: svc.relatedPackageCategory || null,
        ctaLabel: svc.ctaLabel,
        availabilityNote: svc.availabilityNote,
        enabled: svc.enabled,
        featured: svc.featured,
      },
    });
  }

  // 7. Blogs, Reviews & FAQs
  for (const blog of INITIAL_BLOGS) {
    await prisma.blogPost.upsert({
      where: { slug: blog.slug },
      update: {
        title: blog.title,
        excerpt: blog.excerpt,
        category: blog.category,
        authorName: blog.author.name,
        authorRole: blog.author.role,
        publishedAt: blog.publishedAt,
        readingTimeMinutes: blog.readingTimeMinutes,
        coverImage: blog.coverImage as unknown as Prisma.InputJsonValue,
        relatedDestinationSlug: blog.relatedDestinationSlug || null,
        tags: blog.tags as unknown as Prisma.InputJsonValue,
        sections: blog.sections as unknown as Prisma.InputJsonValue,
        featured: blog.featured,
      },
      create: {
        id: blog.id,
        slug: blog.slug,
        title: blog.title,
        excerpt: blog.excerpt,
        category: blog.category,
        authorName: blog.author.name,
        authorRole: blog.author.role,
        publishedAt: blog.publishedAt,
        readingTimeMinutes: blog.readingTimeMinutes,
        coverImage: blog.coverImage as unknown as Prisma.InputJsonValue,
        relatedDestinationSlug: blog.relatedDestinationSlug || null,
        tags: blog.tags as unknown as Prisma.InputJsonValue,
        sections: blog.sections as unknown as Prisma.InputJsonValue,
        featured: blog.featured,
        isPublished: true,
      },
    });
  }

  for (const rev of INITIAL_REVIEWS) {
    await prisma.review.upsert({
      where: { id: rev.id },
      update: {},
      create: {
        id: rev.id,
        reviewerName: rev.reviewerName,
        reviewerLocation: rev.reviewerLocation,
        tourSlug: rev.tourSlug || null,
        tourTitle: rev.tourTitle,
        destinationName: rev.destinationName,
        travelMonth: rev.travelMonth,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        bookingReferenceMasked: rev.bookingReferenceMasked,
        verifiedBooking: rev.verifiedBooking,
        moderationStatus: rev.moderationStatus.toUpperCase() as 'APPROVED' | 'PENDING' | 'REJECTED',
        isSampleSeed: rev.isSampleSeed,
        displayDate: rev.createdAt,
      },
    });
  }

  for (let i = 0; i < INITIAL_FAQS.length; i++) {
    const faq = INITIAL_FAQS[i];
    await prisma.fAQ.upsert({
      where: { id: faq.id },
      update: {
        category: faq.category,
        question: faq.question,
        answer: faq.answer,
        sortOrder: i + 1,
        featuredOnHome: Boolean(faq.featuredOnHome),
      },
      create: {
        id: faq.id,
        category: faq.category,
        question: faq.question,
        answer: faq.answer,
        sortOrder: i + 1,
        featuredOnHome: Boolean(faq.featuredOnHome),
        isPublished: true,
      },
    });
  }

  // 8. Operational CRM, Customers, Leads, Bookings, Payments, Departures & Logs (only if empty)
  const existingBookingsCount = await prisma.booking.count();
  if (existingBookingsCount === 0) {
    await prisma.departure.deleteMany();
    await prisma.lead.deleteMany();
    await prisma.customer.deleteMany();
    const adminId = usersByEmail.get(adminEmail)!;
    const managerId = usersByEmail.get('priya.nair@musafirway.com')!;
    const salesIndiaId = usersByEmail.get('kabir.sharma@musafirway.com')!;
    const salesIntlId = usersByEmail.get('ananya.sen@musafirway.com')!;
    const bookingExecId = usersByEmail.get('vikram.rao@musafirway.com')!;
    const accountantId = usersByEmail.get('neha.kulkarni@musafirway.com')!;

    const customersData = [
      {
        customerCode: 'CUS-1001',
        fullName: 'Siddharth & Meera Kapoor',
        email: 'siddharth.kapoor@example.com',
        phone: '+91 98204 11223',
        whatsapp: '+91 98204 11223',
        address: '42 Pali Hill, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        category: 'VIP' as const,
        source: 'REFERRAL' as const,
        notes: 'Prefers boutique heritage properties and unhurried mornings; vegetarian Jain meal preference for parents.',
      },
      {
        customerCode: 'CUS-1002',
        fullName: 'Dr. Arindam Banerjee',
        email: 'arindam.banerjee@example.com',
        phone: '+91 98301 55890',
        whatsapp: '+91 98301 55890',
        address: '18B Ballygunge Circular Road',
        city: 'Kolkata',
        state: 'West Bengal',
        country: 'India',
        category: 'FAMILY' as const,
        source: 'WEBSITE_INQUIRY' as const,
        notes: 'Travels twice a year with spouse and two school-aged children during May and December breaks.',
      },
      {
        customerCode: 'CUS-1003',
        fullName: 'Rohan & Devika Malhotra',
        email: 'devika.malhotra@example.com',
        phone: '+91 98112 77341',
        whatsapp: '+91 98112 77341',
        address: 'D-104 Defence Colony',
        city: 'New Delhi',
        state: 'Delhi',
        country: 'India',
        category: 'HONEYMOON' as const,
        source: 'TRIP_PLANNER' as const,
        notes: 'Celebrating honeymoon; loves overwater villas, private sunset dining, and seaplane transfers.',
      },
      {
        customerCode: 'CUS-1004',
        fullName: 'Nikhil Deshmukh (Veritas FinTech)',
        email: 'nikhil.deshmukh@example.com',
        phone: '+91 98450 99210',
        whatsapp: '+91 98450 99210',
        address: 'Indiranagar 100 Feet Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        country: 'India',
        category: 'CORPORATE' as const,
        source: 'CONTACT_FORM' as const,
        notes: 'Annual leadership offsite organizer for 12–16 executives. Requires GST tax invoices.',
      },
      {
        customerCode: 'CUS-1005',
        fullName: 'kavita & Rajesh Iyer',
        email: 'rajesh.iyer@example.com',
        phone: '+91 98401 33412',
        whatsapp: '+91 98401 33412',
        address: 'Boat Club Road, Alwarpet',
        city: 'Chennai',
        state: 'Tamil Nadu',
        country: 'India',
        category: 'VIP' as const,
        source: 'WHATSAPP' as const,
        notes: 'Keen interest in Japan, Switzerland scenic rail, and spiritual temple architecture.',
      },
      {
        customerCode: 'CUS-1006',
        fullName: 'Harshvardhan Jadeja',
        email: 'harsh.jadeja@example.com',
        phone: '+91 98250 66118',
        whatsapp: '+91 98250 66118',
        address: 'SG Highway, Prahlad Nagar',
        city: 'Ahmedabad',
        state: 'Gujarat',
        country: 'India',
        category: 'FAMILY' as const,
        source: 'WEBSITE_INQUIRY' as const,
        notes: 'Multi-generational family group of 6; prefers private SUVs with experienced hill drivers.',
      },
    ];

    const createdCustomers = [];
    for (const c of customersData) {
      const saved = await prisma.customer.upsert({
        where: { customerCode: c.customerCode },
        update: {},
        create: {
          ...c,
          fullName: c.fullName.replace(/^k/, 'K'),
        },
      });
      createdCustomers.push(saved);
    }

    const kashmirTour = tourBySlug.get('kashmir-lakes-meadows-srinagar-gulmarg')!;
    const keralaTour = tourBySlug.get('malabar-spice-hills-backwaters-kerala')!;
    const maldivesTour = tourBySlug.get('maldives-private-lagoon-overwater-sanctuary')!;
    const japanTour = tourBySlug.get('temples-tea-masters-art-islands-japan')!;
    const rajasthanTour = tourBySlug.get('royal-rajasthan-jaipur-jodhpur-jaisalmer-udaipur')!;
    const dubaiTour = tourBySlug.get('arabian-icons-dubai-abu-dhabi-escape')!;
    const andamanTour = tourBySlug.get('andaman-coral-shores-havelock-neil')!;
    const ladakhTour = tourBySlug.get('monasteries-in-the-clouds-ladakh')!;

    const now = new Date('2026-12-04T10:00:00Z');
    const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400 * 1000);

    // Scheduled Departures
    const depKashmir = await prisma.departure.create({
      data: {
        departureCode: 'DEP-2026-101',
        title: 'Winter Wonderland Kashmir & Gulmarg Gondola Group Departure',
        tourPackageId: kashmirTour.id,
        destinationId: kashmirTour.destId,
        startDate: daysFromNow(14),
        endDate: daysFromNow(20),
        capacity: 14,
        status: 'OPEN',
        hotelDetails: '2N Nigeen Heritage Cedar Houseboat · 2N Khyber/Pine View Gulmarg · 2N Pahalgam River Lodge',
        transportDetails: 'Heated Toyota Innova Crysta fleet with snow-chain standby in Tangmarg',
        pickupDropDetails: 'Srinagar Sheikh ul-Alam Int’l Airport (SXR) Gate 2 Private Meet & Assist',
        roomAllocationNotes: '3 Twin/Double Heritage Suites + 1 Family Interconnecting Chalet',
        tourGuideName: 'Tariq Ahmad Lone',
        tourGuidePhone: '+91 94190 22310',
        emergencyContact: 'Srinagar Control Desk: +91 94190 10099',
        documentChecklist: [
          { item: 'Government Photo ID (Aadhaar / Passport)', completed: true },
          { item: 'Gulmarg Gondola Phase 1 & 2 Timed Passes', completed: true },
          { item: 'Postpaid SIM Advisory Sent to Guests', completed: true },
          { item: 'Hotel Confirmation Vouchers Issued', completed: false },
        ],
        operationalNotes: 'Monitor Western Disturbance snowfall forecast 72h prior to Gulmarg ascent.',
      },
    });

    const depRajasthan = await prisma.departure.create({
      data: {
        departureCode: 'DEP-2026-102',
        title: 'New Year Royal Rajasthan Palaces & Thar Desert Camp',
        tourPackageId: rajasthanTour.id,
        destinationId: rajasthanTour.destId,
        startDate: daysFromNow(22),
        endDate: daysFromNow(29),
        capacity: 16,
        status: 'OPEN',
        hotelDetails: '2N Samode Haveli Jaipur · 2N RAAS Devigarh/Lake Precinct Udaipur · 2N Luxury Desert Tented Camp Jaisalmer',
        transportDetails: 'Luxury Urbania / Innova Crysta with English-speaking heritage chauffeur',
        pickupDropDetails: 'Jaipur Airport (JAI) Arrival → Jodhpur/Udaipur Departure',
        tourGuideName: 'Mahavir Singh Rathore',
        tourGuidePhone: '+91 98290 44120',
        emergencyContact: 'Jaipur Ops Desk: +91 98290 11000',
        documentChecklist: [
          { item: 'Guest ID Copies for Palace Check-In', completed: true },
          { item: 'Private Sunset Boat Charter on Lake Pichola', completed: true },
          { item: 'Gala New Year Eve Desert Dinner Confirmation', completed: false },
        ],
      },
    });

    const depJapan = await prisma.departure.create({
      data: {
        departureCode: 'DEP-2027-201',
        title: 'Spring Cherry Blossom Kyoto, Kanazawa & Seto Art Islands',
        tourPackageId: japanTour.id,
        destinationId: japanTour.destId,
        startDate: daysFromNow(110),
        endDate: daysFromNow(120),
        capacity: 10,
        status: 'SCHEDULED',
        hotelDetails: '4N Boutique Machiya Ryokan Kyoto · 2N Kanazawa · 3N Benesse/Seto Inland Sea Sanctuary',
        transportDetails: 'Green Car Shinkansen + Private Chaffeured Alphard & Private Art Island Launch',
        pickupDropDetails: 'Kansai International (KIX) Meet & Greet → Tokyo Haneda/Narita Departure',
        tourGuideName: 'Kenji Takahashi',
        tourGuidePhone: '+81 90 4412 8890',
        emergencyContact: 'Kyoto Partner Concierge: +81 75 551 0092',
        documentChecklist: [
          { item: 'Valid Passports (6+ months validity)', completed: true },
          { item: 'Japan Tourist eVisa / Sticker Visa Dossier', completed: false },
          { item: 'Takkyubin Luggage Forwarding Tags', completed: false },
        ],
      },
    });

    // Seed Leads (covering full pipeline + conversion links)
    const leadsSeed = [
      {
        leadCode: 'LD-2026-1001',
        referenceCode: 'INQ-4812',
        fullName: 'Vikramaditya & Neha Joshi',
        email: 'vikram.joshi@example.com',
        phone: '+91 98209 31004',
        whatsapp: '+91 98209 31004',
        destinationName: 'Kashmir',
        destinationId: kashmirTour.destId,
        interestedTourTitle: kashmirTour.title,
        tourPackageId: kashmirTour.id,
        travelScope: 'DOMESTIC' as const,
        travelStyle: 'Family & Honeymoon',
        departureDate: daysFromNow(28),
        returnDate: daysFromNow(34),
        preferredDatesText: 'Early January 2027',
        durationDays: 6,
        adults: 2,
        children: 1,
        estimatedBudgetINR: new Prisma.Decimal(165000),
        budgetRangeText: '₹1.5L – ₹1.8L total',
        enquirySource: 'WEBSITE_INQUIRY' as const,
        priority: 'HIGH' as const,
        status: 'NEW' as const,
        assignedToId: salesIndiaId,
        nextFollowUpAt: daysFromNow(0), // Today!
        additionalRequirements: 'Looking for heated houseboat + 2 nights in Gulmarg with gondola tickets.',
      },
      {
        leadCode: 'LD-2026-1002',
        referenceCode: 'INQ-4819',
        fullName: ' Ritika & Karan Oberoi',
        email: 'ritika.oberoi@example.com',
        phone: '+91 98104 88219',
        whatsapp: '+91 98104 88219',
        destinationName: 'Switzerland',
        destinationId: destIdBySlug.get('switzerland') || null,
        interestedTourTitle: 'Swiss Scenic Rail, Lucerne & Zermatt Private Escape',
        travelScope: 'INTERNATIONAL' as const,
        travelStyle: 'Luxury Sanctuary',
        departureDate: daysFromNow(75),
        returnDate: daysFromNow(83),
        preferredDatesText: 'Mid-February 2027',
        durationDays: 8,
        adults: 2,
        children: 0,
        estimatedBudgetINR: new Prisma.Decimal(620000),
        budgetRangeText: '₹6L+ for couple',
        enquirySource: 'TRIP_PLANNER' as const,
        priority: 'URGENT' as const,
        status: 'PROPOSAL_SENT' as const,
        assignedToId: salesIntlId,
        nextFollowUpAt: daysFromNow(-1), // Overdue!
        additionalRequirements: 'Glacier Express Excellence Class seats & Schengen visa appointment guidance.',
      },
      {
        leadCode: 'LD-2026-1003',
        referenceCode: 'INQ-4825',
        fullName: 'Saurabh & Pooja Sengupta',
        email: 'saurabh.sengupta@example.com',
        phone: '+91 98310 77412',
        whatsapp: '+91 98310 77412',
        destinationName: 'Andaman & Nicobar Islands',
        destinationId: andamanTour.destId,
        interestedTourTitle: andamanTour.title,
        tourPackageId: andamanTour.id,
        travelScope: 'DOMESTIC' as const,
        travelStyle: 'Coastal & Islands',
        departureDate: daysFromNow(40),
        returnDate: daysFromNow(46),
        preferredDatesText: 'Mid-January 2027',
        durationDays: 6,
        adults: 4,
        children: 2,
        estimatedBudgetINR: new Prisma.Decimal(290000),
        enquirySource: 'WHATSAPP' as const,
        priority: 'HIGH' as const,
        status: 'NEGOTIATION' as const,
        assignedToId: salesIndiaId,
        nextFollowUpAt: daysFromNow(0), // Today!
        additionalRequirements: 'Private Makruzz Gold ferry seats & beachfront cottages at Havelock.',
      },
      {
        leadCode: 'LD-2026-1004',
        referenceCode: 'INQ-4831',
        fullName: 'Meenakshi Sundaram',
        email: 'meenakshi.s@example.com',
        phone: '+91 98408 19234',
        whatsapp: '+91 98408 19234',
        destinationName: 'Varanasi',
        destinationId: destIdBySlug.get('varanasi') || null,
        interestedTourTitle: 'Sacred Kashi & Ayodhya Senior-Friendly Heritage Circuit',
        travelScope: 'DOMESTIC' as const,
        travelStyle: 'Spiritual & Pilgrimage',
        departureDate: daysFromNow(32),
        returnDate: daysFromNow(36),
        durationDays: 5,
        adults: 3,
        children: 0,
        estimatedBudgetINR: new Prisma.Decimal(135000),
        enquirySource: 'CONTACT_FORM' as const,
        priority: 'MEDIUM' as const,
        status: 'QUALIFIED' as const,
        assignedToId: salesIndiaId,
        nextFollowUpAt: daysFromNow(2),
        additionalRequirements: 'Wheelchair assistance at ghats and elevator-equipped heritage hotel.',
      },
      {
        leadCode: 'LD-2026-1005',
        referenceCode: 'INQ-4838',
        fullName: 'Aditya Verma',
        email: 'aditya.verma@example.com',
        phone: '+91 98711 65092',
        whatsapp: '+91 98711 65092',
        destinationName: 'Vietnam',
        destinationId: destIdBySlug.get('vietnam') || null,
        interestedTourTitle: 'Hanoi, Ha Long Bay Junk Cruise & Hoi An Lanterns',
        travelScope: 'INTERNATIONAL' as const,
        travelStyle: 'Cultural & Heritage',
        departureDate: daysFromNow(55),
        returnDate: daysFromNow(62),
        durationDays: 7,
        adults: 2,
        children: 0,
        estimatedBudgetINR: new Prisma.Decimal(240000),
        enquirySource: 'SOCIAL_MEDIA' as const,
        priority: 'MEDIUM' as const,
        status: 'CONTACTED' as const,
        assignedToId: salesIntlId,
        nextFollowUpAt: daysFromNow(1),
        additionalRequirements: 'Boutique balcony cabin on Lan Ha Bay overnight cruise.',
      },
      {
        leadCode: 'LD-2026-1006',
        referenceCode: 'INQ-4790',
        fullName: 'Rohan & Devika Malhotra',
        email: 'devika.malhotra@example.com',
        phone: '+91 98112 77341',
        whatsapp: '+91 98112 77341',
        destinationName: 'Maldives',
        destinationId: maldivesTour.destId,
        interestedTourTitle: maldivesTour.title,
        tourPackageId: maldivesTour.id,
        travelScope: 'INTERNATIONAL' as const,
        travelStyle: 'Family & Honeymoon',
        departureDate: daysFromNow(18),
        returnDate: daysFromNow(23),
        durationDays: 5,
        adults: 2,
        children: 0,
        estimatedBudgetINR: new Prisma.Decimal(480000),
        enquirySource: 'TRIP_PLANNER' as const,
        priority: 'HIGH' as const,
        status: 'CONVERTED' as const,
        assignedToId: salesIntlId,
        customerId: createdCustomers[2].id,
        convertedAt: daysFromNow(-12),
      },
      {
        leadCode: 'LD-2026-1007',
        referenceCode: 'INQ-4765',
        fullName: 'Dr. Arindam Banerjee',
        email: 'arindam.banerjee@example.com',
        phone: '+91 98301 55890',
        whatsapp: '+91 98301 55890',
        destinationName: 'Kashmir',
        destinationId: kashmirTour.destId,
        interestedTourTitle: kashmirTour.title,
        tourPackageId: kashmirTour.id,
        travelScope: 'DOMESTIC' as const,
        travelStyle: 'Family & Honeymoon',
        departureDate: daysFromNow(14),
        returnDate: daysFromNow(20),
        durationDays: 6,
        adults: 2,
        children: 2,
        estimatedBudgetINR: new Prisma.Decimal(245000),
        enquirySource: 'WEBSITE_INQUIRY' as const,
        priority: 'HIGH' as const,
        status: 'CONVERTED' as const,
        assignedToId: salesIndiaId,
        customerId: createdCustomers[1].id,
        convertedAt: daysFromNow(-18),
      },
      {
        leadCode: 'LD-2026-1008',
        referenceCode: 'INQ-4751',
        fullName: 'Prateek Sinha',
        email: 'prateek.sinha@example.com',
        phone: '+91 98990 11298',
        destinationName: 'Bali & Indonesia',
        destinationId: destIdBySlug.get('bali-indonesia') || null,
        interestedTourTitle: 'Bali Terraces & Coastal Sanctuaries',
        travelScope: 'INTERNATIONAL' as const,
        durationDays: 6,
        adults: 2,
        children: 0,
        estimatedBudgetINR: new Prisma.Decimal(190000),
        enquirySource: 'WEBSITE_INQUIRY' as const,
        priority: 'LOW' as const,
        status: 'LOST' as const,
        lostReason: 'Postponed travel dates to Q3 due to office project.',
        assignedToId: salesIntlId,
      },
    ];

    const createdLeads = [];
    for (const l of leadsSeed) {
      const saved = await prisma.lead.create({
        data: {
          ...l,
          fullName: l.fullName.trim(),
        },
      });
      createdLeads.push(saved);
    }

    // Lead Notes & Follow-Ups
    await prisma.leadNote.createMany({
      data: [
        {
          leadId: createdLeads[0].id,
          authorId: salesIndiaId,
          content: 'Spoke with Mr. Joshi; shared 2 houseboat options on Nigeen Lake and Khyber Gulmarg availability check.',
          isPinned: true,
        },
        {
          leadId: createdLeads[1].id,
          authorId: salesIntlId,
          content: 'Sent v2 PDF itinerary with Lucerne lake-view suite upgrade and Swiss Travel Pass 1st Class.',
          isPinned: true,
        },
      ],
    });

    await prisma.followUp.createMany({
      data: [
        {
          title: 'Follow up on Swiss Scenic Rail v2 proposal & VFS slot dates',
          notes: 'Confirm whether couple prefers Zermatt Matterhorn-view chalet or St. Moritz.',
          scheduledAt: daysFromNow(-1), // Overdue
          status: 'PENDING',
          channel: 'WHATSAPP',
          leadId: createdLeads[1].id,
          assignedToId: salesIntlId,
          createdById: managerId,
        },
        {
          title: 'Call Vikramaditya Joshi to lock Gulmarg Gondola slot names',
          notes: 'Collect Aadhaar details once itinerary draft is approved.',
          scheduledAt: daysFromNow(0), // Today
          status: 'PENDING',
          channel: 'PHONE',
          leadId: createdLeads[0].id,
          assignedToId: salesIndiaId,
          createdById: salesIndiaId,
        },
        {
          title: 'Review Andaman ferry + Havelock resort group discount with Sengupta family',
          notes: 'Offer complimentary Radhanagar sunset transfers if confirmed by Friday.',
          scheduledAt: daysFromNow(0), // Today
          status: 'PENDING',
          channel: 'PHONE',
          leadId: createdLeads[2].id,
          assignedToId: salesIndiaId,
          createdById: managerId,
        },
        {
          title: 'Share Varanasi & Ayodhya accessibility hotel shortlist',
          notes: 'Include BrijRama Palace elevator access notes and private bajra boat timing.',
          scheduledAt: daysFromNow(2), // Upcoming
          status: 'PENDING',
          channel: 'EMAIL',
          leadId: createdLeads[3].id,
          assignedToId: salesIndiaId,
          createdById: salesIndiaId,
        },
        {
          title: 'Pre-departure briefing call with Malhotra couple (Maldives)',
          notes: 'Verify seaplane baggage allowance and dietary preferences.',
          scheduledAt: daysFromNow(4), // Upcoming
          status: 'PENDING',
          channel: 'WHATSAPP',
          customerId: createdCustomers[2].id,
          leadId: createdLeads[5].id,
          assignedToId: bookingExecId,
          createdById: bookingExecId,
        },
      ],
    });

    // Historical & Upcoming Bookings across last 5 months for rich analytics charts!
    const bookingsSeed = [
      {
        bookingCode: 'BK-2026-2001',
        invoiceNumber: 'INV-2026-2001',
        customerId: createdCustomers[0].id,
        tourPackageId: rajasthanTour.id,
        destinationId: rajasthanTour.destId,
        departureId: depRajasthan.id,
        assignedToId: bookingExecId,
        bookingTitle: rajasthanTour.title,
        destinationName: 'Udaipur & Royal Rajasthan',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(22),
        returnDate: daysFromNow(29),
        adults: 4,
        children: 0,
        totalTravellers: 4,
        packageAmountINR: 340000,
        additionalChargesINR: 24000,
        discountAmountINR: 14000,
        taxPercent: 5,
        taxAmountINR: 17500,
        totalAmountINR: 367500,
        advanceRequiredINR: 120000,
        amountPaidINR: 367500,
        balanceAmountINR: 0,
        bookingStatus: 'CONFIRMED' as const,
        paymentStatus: 'PAID' as const,
        confirmedAt: daysFromNow(-25),
        createdAt: daysFromNow(-28),
        specialRequirements: 'Two adjoining heritage courtyard suites; strictly Jain meals for 2 senior guests.',
        travellers: [
          { fullName: 'Siddharth Kapoor', age: 42, gender: 'Male', travellerType: 'ADULT', roomAllocation: 'Suite 101' },
          { fullName: 'Meera Kapoor', age: 39, gender: 'Female', travellerType: 'ADULT', roomAllocation: 'Suite 101' },
          { fullName: 'Rameshwar Kapoor', age: 70, gender: 'Male', travellerType: 'ADULT', roomAllocation: 'Suite 102' },
          { fullName: ' Savitri Kapoor', age: 67, gender: 'Female', travellerType: 'ADULT', roomAllocation: 'Suite 102' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3001',
            amountINR: 150000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'NEFT-HDFC8829104',
            paidAt: daysFromNow(-25),
          },
          {
            paymentCode: 'PAY-2026-3002',
            amountINR: 217500,
            paymentKind: 'BALANCE' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'RTGS-HDFC9910284',
            paidAt: daysFromNow(-6),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2002',
        invoiceNumber: 'INV-2026-2002',
        customerId: createdCustomers[1].id,
        leadId: createdLeads[6].id,
        tourPackageId: kashmirTour.id,
        destinationId: kashmirTour.destId,
        departureId: depKashmir.id,
        assignedToId: bookingExecId,
        bookingTitle: kashmirTour.title,
        destinationName: 'Kashmir',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(14),
        returnDate: daysFromNow(20),
        adults: 2,
        children: 2,
        totalTravellers: 4,
        packageAmountINR: 220000,
        additionalChargesINR: 12000,
        discountAmountINR: 8000,
        taxPercent: 5,
        taxAmountINR: 11200,
        totalAmountINR: 235200,
        advanceRequiredINR: 80000,
        amountPaidINR: 125000,
        balanceAmountINR: 110200,
        paymentDeadline: daysFromNow(5),
        bookingStatus: 'CONFIRMED' as const,
        paymentStatus: 'PARTIALLY_PAID' as const,
        confirmedAt: daysFromNow(-16),
        createdAt: daysFromNow(-18),
        specialRequirements: 'Interconnecting family pine chalet in Gulmarg; Phase 1 & 2 Gondola passes.',
        travellers: [
          { fullName: 'Dr. Arindam Banerjee', age: 45, gender: 'Male', travellerType: 'ADULT', roomAllocation: 'Family Chalet A' },
          { fullName: 'Sohini Banerjee', age: 41, gender: 'Female', travellerType: 'ADULT', roomAllocation: 'Family Chalet A' },
          { fullName: 'Rishi Banerjee', age: 12, gender: 'Male', travellerType: 'CHILD', roomAllocation: 'Family Chalet A' },
          { fullName: 'Diya Banerjee', age: 9, gender: 'Female', travellerType: 'CHILD', roomAllocation: 'Family Chalet A' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3003',
            amountINR: 125000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'UPI' as const,
            transactionReference: 'UPI-433918274610',
            paidAt: daysFromNow(-16),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2003',
        invoiceNumber: 'INV-2026-2003',
        customerId: createdCustomers[2].id,
        leadId: createdLeads[5].id,
        tourPackageId: maldivesTour.id,
        destinationId: maldivesTour.destId,
        assignedToId: bookingExecId,
        bookingTitle: maldivesTour.title,
        destinationName: 'Maldives',
        travelScope: 'INTERNATIONAL' as const,
        departureDate: daysFromNow(18),
        returnDate: daysFromNow(23),
        adults: 2,
        children: 0,
        totalTravellers: 2,
        packageAmountINR: 440000,
        additionalChargesINR: 32000,
        discountAmountINR: 12000,
        taxPercent: 5,
        taxAmountINR: 23000,
        totalAmountINR: 483000,
        advanceRequiredINR: 200000,
        amountPaidINR: 483000,
        balanceAmountINR: 0,
        bookingStatus: 'CONFIRMED' as const,
        paymentStatus: 'PAID' as const,
        confirmedAt: daysFromNow(-11),
        createdAt: daysFromNow(-12),
        specialRequirements: 'Honeymoon bed floral setup, sunset lagoon cruise, and return seaplane transfers.',
        travellers: [
          { fullName: 'Rohan Malhotra', age: 31, gender: 'Male', travellerType: 'ADULT', passportOrIdNumber: 'Z4918201' },
          { fullName: 'Devika Malhotra', age: 29, gender: 'Female', travellerType: 'ADULT', passportOrIdNumber: 'Z5102938' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3004',
            amountINR: 250000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'CARD' as const,
            transactionReference: 'AMEX-AUTH-772910',
            paidAt: daysFromNow(-11),
          },
          {
            paymentCode: 'PAY-2026-3005',
            amountINR: 233000,
            paymentKind: 'BALANCE' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'IMPS-ICICI-661920',
            paidAt: daysFromNow(-3),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2004',
        invoiceNumber: 'INV-2026-2004',
        customerId: createdCustomers[3].id,
        tourPackageId: keralaTour.id,
        destinationId: keralaTour.destId,
        assignedToId: managerId,
        bookingTitle: 'Executive Leadership Retreat — Munnar Tea Estates & Kumarakom Backwaters',
        destinationName: 'Kerala',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(-42),
        returnDate: daysFromNow(-37),
        adults: 12,
        children: 0,
        totalTravellers: 12,
        packageAmountINR: 560000,
        additionalChargesINR: 45000,
        discountAmountINR: 25000,
        taxPercent: 5,
        taxAmountINR: 29000,
        totalAmountINR: 609000,
        advanceRequiredINR: 250000,
        amountPaidINR: 609000,
        balanceAmountINR: 0,
        bookingStatus: 'COMPLETED' as const,
        paymentStatus: 'PAID' as const,
        confirmedAt: daysFromNow(-75),
        createdAt: daysFromNow(-80),
        specialRequirements: 'Private boardroom setup at Kumarakom lake resort + exclusive Kettuvallam dinner cruise.',
        travellers: [
          { fullName: 'Nikhil Deshmukh (+ 11 Executive Delegates)', age: 38, gender: 'Male', travellerType: 'ADULT' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3006',
            amountINR: 609000,
            paymentKind: 'FULL' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'NEFT-CORP-551902',
            paidAt: daysFromNow(-65),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2005',
        invoiceNumber: 'INV-2026-2005',
        customerId: createdCustomers[4].id,
        tourPackageId: japanTour.id,
        destinationId: japanTour.destId,
        departureId: depJapan.id,
        assignedToId: salesIntlId,
        bookingTitle: japanTour.title,
        destinationName: 'Kyoto & Seto Inland Sea',
        travelScope: 'INTERNATIONAL' as const,
        departureDate: daysFromNow(110),
        returnDate: daysFromNow(120),
        adults: 2,
        children: 0,
        totalTravellers: 2,
        packageAmountINR: 780000,
        additionalChargesINR: 20000,
        discountAmountINR: 0,
        taxPercent: 5,
        taxAmountINR: 40000,
        totalAmountINR: 840000,
        advanceRequiredINR: 250000,
        amountPaidINR: 250000,
        balanceAmountINR: 590000,
        paymentDeadline: daysFromNow(45),
        bookingStatus: 'CONFIRMED' as const,
        paymentStatus: 'PARTIALLY_PAID' as const,
        confirmedAt: daysFromNow(-34),
        createdAt: daysFromNow(-36),
        specialRequirements: 'Vegetarian shojin-ryori dining reservations in Kyoto and Kanazawa.',
        travellers: [
          { fullName: 'Rajesh Iyer', age: 54, gender: 'Male', travellerType: 'ADULT', passportOrIdNumber: 'P8819204' },
          { fullName: 'Kavita Iyer', age: 51, gender: 'Female', travellerType: 'ADULT', passportOrIdNumber: 'P8819205' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3007',
            amountINR: 250000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'RTGS-AXIS-771029',
            paidAt: daysFromNow(-34),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2006',
        invoiceNumber: 'INV-2026-2006',
        customerId: createdCustomers[5].id,
        tourPackageId: dubaiTour.id,
        destinationId: dubaiTour.destId,
        assignedToId: bookingExecId,
        bookingTitle: dubaiTour.title,
        destinationName: 'Dubai & UAE',
        travelScope: 'INTERNATIONAL' as const,
        departureDate: daysFromNow(-95),
        returnDate: daysFromNow(-89),
        adults: 4,
        children: 2,
        totalTravellers: 6,
        packageAmountINR: 490000,
        additionalChargesINR: 18000,
        discountAmountINR: 8000,
        taxPercent: 5,
        taxAmountINR: 25000,
        totalAmountINR: 525000,
        advanceRequiredINR: 200000,
        amountPaidINR: 525000,
        balanceAmountINR: 0,
        bookingStatus: 'COMPLETED' as const,
        paymentStatus: 'PAID' as const,
        confirmedAt: daysFromNow(-120),
        createdAt: daysFromNow(-122),
        specialRequirements: 'Private desert conservation reserve dinner + Museum of the Future timed slots.',
        travellers: [
          { fullName: 'Harshvardhan Jadeja (+ 5 Family Members)', age: 40, gender: 'Male', travellerType: 'ADULT' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3008',
            amountINR: 525000,
            paymentKind: 'FULL' as const,
            paymentMethod: 'BANK_TRANSFER' as const,
            transactionReference: 'NEFT-SBI-119024',
            paidAt: daysFromNow(-115),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2007',
        invoiceNumber: 'INV-2026-2007',
        customerId: createdCustomers[0].id,
        tourPackageId: ladakhTour.id,
        destinationId: ladakhTour.destId,
        assignedToId: bookingExecId,
        bookingTitle: ladakhTour.title,
        destinationName: 'Leh-Ladakh',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(-68),
        returnDate: daysFromNow(-59),
        adults: 2,
        children: 0,
        totalTravellers: 2,
        packageAmountINR: 280000,
        additionalChargesINR: 10000,
        discountAmountINR: 0,
        taxPercent: 5,
        taxAmountINR: 14500,
        totalAmountINR: 304500,
        advanceRequiredINR: 100000,
        amountPaidINR: 304500,
        balanceAmountINR: 0,
        bookingStatus: 'COMPLETED' as const,
        paymentStatus: 'PAID' as const,
        confirmedAt: daysFromNow(-90),
        createdAt: daysFromNow(-92),
        travellers: [
          { fullName: 'Siddharth Kapoor', age: 42, gender: 'Male', travellerType: 'ADULT' },
          { fullName: 'Meera Kapoor', age: 39, gender: 'Female', travellerType: 'ADULT' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3009',
            amountINR: 304500,
            paymentKind: 'FULL' as const,
            paymentMethod: 'CARD' as const,
            transactionReference: 'VISA-991042',
            paidAt: daysFromNow(-85),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2008',
        invoiceNumber: 'INV-2026-2008',
        customerId: createdCustomers[5].id,
        tourPackageId: andamanTour.id,
        destinationId: andamanTour.destId,
        assignedToId: salesIndiaId,
        bookingTitle: andamanTour.title,
        destinationName: 'Andaman & Nicobar Islands',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(8),
        returnDate: daysFromNow(14),
        adults: 2,
        children: 1,
        totalTravellers: 3,
        packageAmountINR: 175000,
        additionalChargesINR: 5000,
        discountAmountINR: 0,
        taxPercent: 5,
        taxAmountINR: 9000,
        totalAmountINR: 189000,
        advanceRequiredINR: 75000,
        amountPaidINR: 75000,
        balanceAmountINR: 114000,
        paymentDeadline: daysFromNow(-2), // Overdue balance!
        bookingStatus: 'PENDING_CONFIRMATION' as const,
        paymentStatus: 'OVERDUE' as const,
        createdAt: daysFromNow(-14),
        specialRequirements: 'Awaiting final balance transfer before issuing Makruzz ferry tickets.',
        travellers: [
          { fullName: 'Harshvardhan Jadeja', age: 40, gender: 'Male', travellerType: 'ADULT' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3010',
            amountINR: 75000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'UPI' as const,
            transactionReference: 'UPI-6619028341',
            paidAt: daysFromNow(-14),
          },
        ],
      },
      {
        bookingCode: 'BK-2026-2009',
        invoiceNumber: 'INV-2026-2009',
        customerId: createdCustomers[1].id,
        tourPackageId: keralaTour.id,
        destinationId: keralaTour.destId,
        assignedToId: bookingExecId,
        bookingTitle: keralaTour.title,
        destinationName: 'Kerala',
        travelScope: 'DOMESTIC' as const,
        departureDate: daysFromNow(-15),
        returnDate: daysFromNow(-9),
        adults: 2,
        children: 0,
        totalTravellers: 2,
        packageAmountINR: 140000,
        additionalChargesINR: 0,
        discountAmountINR: 0,
        taxPercent: 5,
        taxAmountINR: 7000,
        totalAmountINR: 147000,
        advanceRequiredINR: 50000,
        amountPaidINR: 50000,
        balanceAmountINR: 0,
        bookingStatus: 'CANCELLED' as const,
        paymentStatus: 'REFUNDED' as const,
        cancelledAt: daysFromNow(-22),
        cancellationReason: 'Guest medical rescheduling; ₹45,000 refunded after ₹5,000 permit retention.',
        cancellationChargeINR: 5000,
        createdAt: daysFromNow(-48),
        travellers: [
          { fullName: 'Dr. Arindam Banerjee', age: 45, gender: 'Male', travellerType: 'ADULT' },
        ],
        payments: [
          {
            paymentCode: 'PAY-2026-3011',
            amountINR: 50000,
            paymentKind: 'ADVANCE' as const,
            paymentMethod: 'UPI' as const,
            transactionReference: 'UPI-2289104412',
            paidAt: daysFromNow(-47),
          },
        ],
      },
    ];

    let cancelledBookingId = '';
    let cancelledPaymentId = '';

    for (const b of bookingsSeed) {
      const { travellers, payments, ...bookingFields } = b;
      const createdBooking = await prisma.booking.create({
        data: {
          ...bookingFields,
          packageAmountINR: new Prisma.Decimal(bookingFields.packageAmountINR),
          additionalChargesINR: new Prisma.Decimal(bookingFields.additionalChargesINR),
          discountAmountINR: new Prisma.Decimal(bookingFields.discountAmountINR),
          taxPercent: new Prisma.Decimal(bookingFields.taxPercent),
          taxAmountINR: new Prisma.Decimal(bookingFields.taxAmountINR),
          totalAmountINR: new Prisma.Decimal(bookingFields.totalAmountINR),
          advanceRequiredINR: new Prisma.Decimal(bookingFields.advanceRequiredINR),
          amountPaidINR: new Prisma.Decimal(bookingFields.amountPaidINR),
          balanceAmountINR: new Prisma.Decimal(bookingFields.balanceAmountINR),
          cancellationChargeINR: bookingFields.cancellationChargeINR
            ? new Prisma.Decimal(bookingFields.cancellationChargeINR)
            : null,
          travellers: {
            create: travellers.map((t) => ({
              ...t,
              fullName: t.fullName.trim(),
            })),
          },
        },
      });

      for (const p of payments) {
        const savedPay = await prisma.payment.create({
          data: {
            paymentCode: p.paymentCode,
            bookingId: createdBooking.id,
            customerId: createdBooking.customerId,
            recordedById: accountantId,
            amountINR: new Prisma.Decimal(p.amountINR),
            currency: 'INR',
            paymentKind: p.paymentKind,
            paymentMethod: p.paymentMethod,
            status: createdBooking.paymentStatus === 'REFUNDED' ? 'REFUNDED' : 'COMPLETED',
            gatewayVerified: true,
            transactionReference: p.transactionReference,
            paidAt: p.paidAt,
          },
        });
        if (b.bookingCode === 'BK-2026-2009') {
          cancelledBookingId = createdBooking.id;
          cancelledPaymentId = savedPay.id;
        }
      }
    }

    if (cancelledBookingId) {
      await prisma.refund.create({
        data: {
          refundCode: 'RFD-2026-4001',
          bookingId: cancelledBookingId,
          paymentId: cancelledPaymentId,
          processedById: accountantId,
          amountINR: new Prisma.Decimal(45000),
          refundMethod: 'BANK_TRANSFER',
          transactionReference: 'NEFT-RFD-991201',
          reason: 'Guest medical cancellation 22 days prior; ₹5,000 administrative retention.',
          status: 'PROCESSED',
          processedAt: daysFromNow(-20),
        },
      });
    }

    // Communications
    await prisma.communication.createMany({
      data: [
        {
          type: 'WHATSAPP',
          direction: 'OUTBOUND',
          subject: 'Maldives Seaplane & Villa Confirmation',
          summary: 'Shared Trans Maldivian Airways seaplane voucher and Lagoon Villa #14 check-in dossier.',
          loggedById: bookingExecId,
          customerId: createdCustomers[2].id,
          leadId: createdLeads[5].id,
          occurredAt: daysFromNow(-3),
        },
        {
          type: 'PHONE_CALL',
          direction: 'INBOUND',
          subject: 'Kashmir Gondola & Heating Query',
          summary: 'Discussed central heating backup in Srinagar houseboats and snow-boot rental at Tangmarg.',
          loggedById: salesIndiaId,
          leadId: createdLeads[0].id,
          occurredAt: daysFromNow(-1),
        },
        {
          type: 'EMAIL',
          direction: 'OUTBOUND',
          subject: 'Proposal v2: Swiss Scenic Rail & Zermatt',
          summary: 'Dispatched itemized quotation with Glacier Express Excellence Class supplement.',
          loggedById: salesIntlId,
          leadId: createdLeads[1].id,
          occurredAt: daysFromNow(-2),
        },
      ],
    });

    // Notifications & Activity Logs
    await prisma.notification.createMany({
      data: [
        {
          type: 'NEW_ENQUIRY',
          title: 'New High-Priority Kashmir Enquiry (INQ-4812)',
          message: 'Vikramaditya & Neha Joshi enquired for 6D Kashmir Lakes & Gulmarg.',
          linkUrl: `/admin/leads/${createdLeads[0].id}`,
          recipientId: adminId,
          entityType: 'Lead',
          entityId: createdLeads[0].id,
        },
        {
          type: 'OVERDUE_FOLLOW_UP',
          title: 'Overdue Follow-Up: Swiss Scenic Rail Proposal',
          message: 'Follow-up with Ritika & Karan Oberoi is overdue by 1 day.',
          linkUrl: '/admin/follow-ups',
          recipientId: adminId,
          entityType: 'Lead',
          entityId: createdLeads[1].id,
        },
        {
          type: 'PENDING_PAYMENT',
          title: 'Overdue Balance: BK-2026-2008 (₹1,14,000)',
          message: 'Andaman family booking balance crossed payment deadline.',
          linkUrl: '/admin/bookings',
          recipientId: adminId,
          entityType: 'Booking',
        },
        {
          type: 'UPCOMING_DEPARTURE',
          title: 'Departure in 14 Days: DEP-2026-101 Kashmir',
          message: 'Finalize hotel confirmation vouchers for 4 confirmed travellers.',
          linkUrl: '/admin/operations',
          recipientId: adminId,
          entityType: 'Departure',
          entityId: depKashmir.id,
        },
      ],
    });

    await prisma.activityLog.createMany({
      data: [
        {
          action: 'BOOKING_CONFIRMED',
          module: 'Bookings',
          entityType: 'Booking',
          summary: 'Confirmed booking BK-2026-2003 (Maldives Overwater Sanctuary) for Rohan & Devika Malhotra',
          actorId: bookingExecId,
          customerId: createdCustomers[2].id,
        },
        {
          action: 'PAYMENT_RECORDED',
          module: 'Finance',
          entityType: 'Payment',
          summary: 'Recorded ₹2,17,500 RTGS balance payment (PAY-2026-3002) for BK-2026-2001',
          actorId: accountantId,
          customerId: createdCustomers[0].id,
        },
        {
          action: 'LEAD_CREATED',
          module: 'CRM',
          entityType: 'Lead',
          entityId: createdLeads[0].id,
          summary: 'Website enquiry INQ-4812 captured into CRM as Lead LD-2026-1001',
          actorId: salesIndiaId,
          leadId: createdLeads[0].id,
        },
        {
          action: 'DEPARTURE_SCHEDULED',
          module: 'Operations',
          entityType: 'Departure',
          entityId: depKashmir.id,
          summary: 'Scheduled group departure DEP-2026-101 (Winter Kashmir & Gulmarg)',
          actorId: managerId,
        },
      ],
    });

    await prisma.newsletterSubscriber.createMany({
      data: [
        { email: 'siddharth.kapoor@example.com', source: 'WEBSITE_FOOTER' },
        { email: 'claire.dubois@example.com', source: 'JOURNAL_CTA' },
        { email: 'arindam.banerjee@example.com', source: 'WEBSITE_FOOTER' },
      ],
    });
  }

  const [destCount, tourCount, itinCount, svcCount, leadCount, bookingCount, userCount] =
    await Promise.all([
      prisma.destination.count(),
      prisma.tourPackage.count(),
      prisma.tourItinerary.count(),
      prisma.travelService.count(),
      prisma.lead.count(),
      prisma.booking.count(),
      prisma.user.count(),
    ]);

  console.log('✅ Seed complete!', {
    users: userCount,
    destinations: destCount,
    tourPackages: tourCount,
    itineraryDays: itinCount,
    services: svcCount,
    leads: leadCount,
    bookings: bookingCount,
  });
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
