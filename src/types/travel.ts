export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'AUD';

export type LanguageCode = 'en' | 'fr' | 'es' | 'de';

export type TravelScope = 'domestic' | 'international';

export type IndiaSubRegion =
  | 'North India'
  | 'South India'
  | 'East & Northeast India'
  | 'West & Central India';

export type Region =
  | 'Asia'
  | 'Europe'
  | 'Africa'
  | 'Americas'
  | 'Middle East'
  | 'Oceania';

export type TravelStyle =
  | 'Cultural & Heritage'
  | 'Mountain & Alpine'
  | 'Coastal & Islands'
  | 'Wilderness & Expedition'
  | 'Luxury Sanctuary'
  | 'Culinary & Craft'
  | 'Spiritual & Pilgrimage'
  | 'Family & Honeymoon';

export type PackageCollectionCategory =
  | 'Domestic Tour Packages'
  | 'International Tour Packages'
  | 'Family Packages'
  | 'Honeymoon Packages'
  | 'Adventure Packages'
  | 'Weekend Getaways'
  | 'Group Tours'
  | 'Customized Packages';

export type SeasonTag = 'Spring' | 'Summer' | 'Autumn' | 'Winter';
export type Season = SeasonTag;

export type BudgetTier = 'essential' | 'signature' | 'private-reserve';

export interface ImageAsset {
  key: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}

export interface Attraction {
  name: string;
  description: string;
  category: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  scope?: TravelScope; // 'domestic' (India) | 'international'
  indiaRegion?: IndiaSubRegion;
  stateOrTerritory?: string;
  region: Region;
  coordinates: string;
  tagline: string;
  shortDescription: string;
  overview: string[];
  heroImage: ImageAsset;
  gallery: ImageAsset[];
  bestTimeToVisit: string;
  idealSeasons: SeasonTag[];
  suggestedDuration: string;
  minDays: number;
  maxDays: number;
  startingPriceUSD: number;
  budgetTier: BudgetTier;
  travelStyles: TravelStyle[];
  popularAttractions: Attraction[];
  thingsToDo: string[];
  localExperiences: {
    title: string;
    detail: string;
  }[];
  travelTips: string[];
  featured: boolean;
}

export interface ItineraryDay {
  day: number;
  title: string;
  location: string;
  summary: string;
  activities: string[];
  accommodation: string;
  accommodationTier: string;
  transport: string;
  meals: string;
  optionalUpgrade?: {
    id: string;
    label: string;
    priceDeltaUSD: number;
    description: string;
  };
}

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  destinationSlug: string;
  destinationName: string;
  country: string;
  scope?: TravelScope;
  indiaRegion?: IndiaSubRegion;
  region: Region;
  category: TravelStyle;
  packageCategories?: PackageCollectionCategory[];
  travelStyles: TravelStyle[];
  durationDays: number;
  durationLabel: string;
  startingPriceUSD: number;
  pricingNote?: string;
  groupSize: string;
  pace: 'Unhurried' | 'Moderate' | 'Active';
  bestMonths: string;
  idealSeasons: SeasonTag[];
  heroImage: ImageAsset;
  gallery: ImageAsset[];
  overview: string[];
  highlights: string[];
  included: string[];
  excluded: string[];
  itinerary: ItineraryDay[];
  accommodationSummary: {
    propertyStyle: string;
    sampleStays: string[];
    upgradeNote: string;
  };
  transportSummary: string;
  importantInfo: string[];
  cancellationSummary: string;
  faqs: {
    question: string;
    answer: string;
  }[];
  featured: boolean;
}

export interface TravelService {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string[];
  iconName: string;
  heroImage: ImageAsset;
  scope: TravelScope | 'both';
  keyBenefits: string[];
  idealFor: string[];
  processSteps: string[];
  relatedPackageCategory?: PackageCollectionCategory;
  ctaLabel: string;
  availabilityNote: string;
  enabled: boolean;
  featured: boolean;
}

export interface CustomerReview {
  id: string;
  reviewerName: string;
  reviewerLocation: string;
  tourSlug?: string;
  tourTitle: string;
  destinationName: string;
  travelMonth: string;
  rating: number;
  title: string;
  comment: string;
  bookingReferenceMasked: string;
  verifiedBooking: boolean;
  moderationStatus: 'approved' | 'pending' | 'rejected';
  isSampleSeed: boolean;
  createdAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: 'Destination Guides' | 'Travel Tips' | 'Travel Experiences' | 'Luxury Stays';
  author: {
    name: string;
    role: string;
  };
  publishedAt: string;
  readingTimeMinutes: number;
  coverImage: ImageAsset;
  relatedDestinationSlug?: string;
  tags: string[];
  featured: boolean;
  sections: {
    heading: string;
    paragraphs: string[];
    pullQuote?: string;
  }[];
}

export type FAQCategory =
  | 'Booking'
  | 'Payments'
  | 'Cancellations'
  | 'Destinations'
  | 'Accommodation'
  | 'Transportation'
  | 'Travel Documents'
  | 'Customized Tours';

export interface FAQItem {
  id: string;
  category: FAQCategory;
  question: string;
  answer: string;
  featuredOnHome?: boolean;
}

export interface TravelInquiry {
  id: string;
  type: 'tour-inquiry' | 'destination-inquiry' | 'service-inquiry' | 'custom-trip' | 'contact';
  referenceCode: string;
  fullName: string;
  email: string;
  countryCode?: string;
  phone: string;
  destinationOrTour: string;
  travelScope?: string;
  preferredDates?: string;
  travelers?: number;
  durationDays?: number;
  budgetRange?: string;
  travelStyle?: string;
  customizedNotes?: string;
  message: string;
  currency: CurrencyCode;
  status: 'new' | 'in-consultation' | 'proposal-sent';
  createdAt: string;
}

export interface SiteConfig {
  brandName: string;
  brandTagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  officeAddressPlaceholder: string;
  businessHours: string;
  googleMapsEmbedUrl: string;
  legalEntityPlaceholder: string;
  jurisdictionPlaceholder: string;
  showSampleSeedReviews: boolean;
  socialLinks: {
    instagram: string;
    linkedin: string;
    pinterest: string;
    youtube: string;
  };
  stats: {
    label: string;
    value: string;
    note: string;
  }[];
  primaryCurrency?: string;
  usdToInrRate?: number;
  seoDefaults?: {
    defaultTitle?: string;
    defaultDescription?: string;
  };
  legalPrivacyContent?: string;
  legalTermsContent?: string;
  legalCancellationContent?: string;
}

export interface SmartFinderCriteria {
  budgetUSD: number;
  season: SeasonTag | 'Any';
  style: TravelStyle | 'Any';
  days: number;
}
