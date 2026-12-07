import { z } from 'zod';

const phoneRegex = /^[+\d][\d\s\-()]{6,22}$/;
const localPhoneDigitsRegex = /^[\d\s\-()]{6,18}$/;

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  countryCode: z.string().trim().min(2, 'Select country code.').max(10),
  phone: z
    .string()
    .trim()
    .regex(localPhoneDigitsRegex, 'Please enter a valid phone number (6–15 digits).'),
  travelScope: z.enum(['domestic', 'international', 'both']),
  preferredDestination: z
    .string()
    .trim()
    .min(2, 'Please enter or choose your preferred destination.')
    .max(120),
  subject: z.string().trim().min(3, 'Please provide a clear subject for your inquiry.').max(120),
  preferredContactMethod: z.enum(['Email', 'Phone Call', 'WhatsApp']),
  message: z
    .string()
    .trim()
    .min(15, 'Please share a few details (at least 15 characters) so our specialists can assist thoughtfully.')
    .max(1500),
  honeypot: z.string().max(0, 'Bot submission rejected.').optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const inquiryFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone or WhatsApp number (include country code if preferred).'),
  preferredDates: z.string().trim().min(2, 'Please indicate an approximate month or season.').max(80),
  travelers: z.coerce.number().int().min(1, 'At least 1 traveler required.').max(40, 'For groups above 40, note in message.'),
  notes: z.string().trim().max(1200).optional(),
  honeypot: z.string().max(0).optional(),
});

export type InquiryFormValues = z.infer<typeof inquiryFormSchema>;

export const tripPlannerSchema = z.object({
  destinations: z.array(z.string()).min(1, 'Please select at least one destination or region of interest.'),
  travelWindow: z.string().trim().min(2, 'Please enter preferred dates or travel season.'),
  durationDays: z.coerce.number().int().min(2, 'Minimum bespoke trip duration is 2 days.').max(45, 'Maximum online planner duration is 45 days.'),
  travelersAdults: z.coerce.number().int().min(1, 'At least 1 adult traveler is required.').max(30),
  travelersChildren: z.coerce.number().int().min(0).max(15),
  budgetRange: z.string().min(1, 'Please choose an indicative per-person budget tier.'),
  travelStyle: z.string().min(1, 'Please choose your primary travel style.'),
  accommodationPreference: z.enum(['Boutique Heritage', 'Luxury Sanctuary', 'Private Villas & Lodges', 'Mix of Authentic & Luxury']),
  pacePreference: z.enum(['Unhurried & Restorative', 'Balanced Discovery', 'Active & Immersive']),
  specialRequirements: z.string().trim().max(1500).optional(),
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone or WhatsApp number.'),
  honeypot: z.string().max(0).optional(),
});

export type TripPlannerFormValues = z.infer<typeof tripPlannerSchema>;

export const reviewSubmissionSchema = z.object({
  reviewerName: z.string().trim().min(2, 'Please enter your name as on your booking.').max(60),
  reviewerLocation: z.string().trim().min(2, 'Please enter your city/country.').max(60),
  bookingReference: z
    .string()
    .trim()
    .regex(
      /^(MW-\d{4,6}|BK-\d{4}-[A-Z0-9]{4,8}|AV-\d{4,6})$/i,
      'Enter your booking code in format MW-1042 or BK-2026-1042 (use MW-2026 to test moderation).'
    ),
  tourSlug: z.string().min(1, 'Please select the journey you completed.'),
  travelMonth: z.string().trim().min(3, 'Please specify when you traveled (e.g., October 2026).'),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(4, 'Please write a short headline for your experience.').max(90),
  comment: z.string().trim().min(25, 'Please share at least 25 characters describing your experience.').max(1200),
  honeypot: z.string().max(0).optional(),
});

export type ReviewSubmissionValues = z.infer<typeof reviewSubmissionSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export type NewsletterValues = z.infer<typeof newsletterSchema>;
