import { SiteConfig } from '../types/travel';

export const INITIAL_SITE_CONFIG: SiteConfig = {
  brandName: 'MusafirWay',
  brandTagline: 'Every Journey Has a Story.',
  heroHeadline: 'Discover India & The World. Every Journey Has a Story.',
  heroSubheadline:
    'Thoughtfully paced journeys across North, South, East & West India and curated international destinations—designed around authentic stays, transparent planning, and responsive personal support.',
  contactEmail: 'concierge@musafirway.com',
  contactPhone: '+91 98765 43210 (Editable Placeholder)',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210',
  officeAddressPlaceholder:
    '[Editable Office Address Placeholder — Configure your verified physical address & Google Maps embed URL in Studio CMS (/admin) or .env]',
  businessHours: 'Monday – Saturday: 09:30 – 19:00 IST · Sunday: By Prior Appointment (Editable)',
  googleMapsEmbedUrl: import.meta.env.VITE_GOOGLE_MAPS_EMBED_URL || '',
  legalEntityPlaceholder: '[COMPANY LEGAL ENTITY NAME & REGISTRATION PLACEHOLDER — EDIT IN ADMIN STUDIO]',
  jurisdictionPlaceholder: '[APPLICABLE GOVERNING LAW & COURT JURISDICTION PLACEHOLDER]',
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
      value: '70+',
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
};
