import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid work email address is required'),
});

export const publicInquirySchema = z.object({
  type: z
    .enum(['tour-inquiry', 'destination-inquiry', 'service-inquiry', 'custom-trip', 'contact'])
    .default('tour-inquiry'),
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  countryCode: z.string().max(10).optional(),
  phone: z.string().min(6).max(30),
  whatsapp: z.string().max(30).optional(),
  destinationOrTour: z.string().min(1).max(240),
  travelScope: z.string().optional(),
  preferredDates: z.string().optional(),
  travelers: z.coerce.number().int().min(1).max(100).optional(),
  adults: z.coerce.number().int().min(1).max(100).optional(),
  children: z.coerce.number().int().min(0).max(50).optional(),
  infants: z.coerce.number().int().min(0).max(20).optional(),
  durationDays: z.coerce.number().int().min(1).max(90).optional(),
  budgetRange: z.string().optional(),
  travelStyle: z.string().optional(),
  customizedNotes: z.string().optional(),
  message: z.string().max(4000).default(''),
  currency: z.string().default('INR'),
});

export const leadUpsertSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  countryCode: z.string().optional().nullable(),
  phone: z.string().min(6).max(30),
  whatsapp: z.string().optional().nullable(),
  destinationName: z.string().optional().nullable(),
  destinationId: z.string().optional().nullable(),
  interestedTourTitle: z.string().optional().nullable(),
  tourPackageId: z.string().optional().nullable(),
  travelScope: z.enum(['DOMESTIC', 'INTERNATIONAL', 'BOTH']).default('DOMESTIC'),
  travelStyle: z.string().optional().nullable(),
  departureDate: z.string().optional().nullable(),
  returnDate: z.string().optional().nullable(),
  preferredDatesText: z.string().optional().nullable(),
  durationDays: z.coerce.number().int().min(1).max(90).optional().nullable(),
  adults: z.coerce.number().int().min(1).default(2),
  children: z.coerce.number().int().min(0).default(0),
  infants: z.coerce.number().int().min(0).default(0),
  estimatedBudgetINR: z.coerce.number().min(0).optional().nullable(),
  budgetRangeText: z.string().optional().nullable(),
  currency: z.string().default('INR'),
  accommodationPreference: z.string().optional().nullable(),
  additionalRequirements: z.string().optional().nullable(),
  customizedNotes: z.string().optional().nullable(),
  enquirySource: z
    .enum([
      'WEBSITE_INQUIRY',
      'CONTACT_FORM',
      'TRIP_PLANNER',
      'SERVICE_INQUIRY',
      'WHATSAPP',
      'PHONE_CALL',
      'EMAIL',
      'REFERRAL',
      'SOCIAL_MEDIA',
      'WALK_IN',
    ])
    .default('WEBSITE_INQUIRY'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z
    .enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL_SENT', 'NEGOTIATION', 'CONVERTED', 'LOST'])
    .default('NEW'),
  lostReason: z.string().optional().nullable(),
  nextFollowUpAt: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
});

export const customerUpsertSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(30),
  whatsapp: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  country: z.string().default('India'),
  category: z.enum(['REGULAR', 'VIP', 'FAMILY', 'HONEYMOON', 'CORPORATE']).default('REGULAR'),
  source: z
    .enum([
      'WEBSITE_INQUIRY',
      'CONTACT_FORM',
      'TRIP_PLANNER',
      'SERVICE_INQUIRY',
      'WHATSAPP',
      'PHONE_CALL',
      'EMAIL',
      'REFERRAL',
      'SOCIAL_MEDIA',
      'WALK_IN',
    ])
    .default('WEBSITE_INQUIRY'),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  notes: z.string().optional().nullable(),
});

export const followUpSchema = z.object({
  title: z.string().min(2).max(200),
  notes: z.string().optional().nullable(),
  scheduledAt: z.string().min(1),
  channel: z.enum(['PHONE', 'WHATSAPP', 'EMAIL', 'MEETING']).default('PHONE'),
  leadId: z.string().optional().nullable(),
  customerId: z.string().optional().nullable(),
  assignedToId: z.string().min(1),
});

export const communicationSchema = z.object({
  type: z.enum(['PHONE_CALL', 'WHATSAPP', 'EMAIL', 'INTERNAL_NOTE', 'FOLLOW_UP']),
  direction: z.enum(['INBOUND', 'OUTBOUND', 'INTERNAL']).default('OUTBOUND'),
  subject: z.string().optional().nullable(),
  summary: z.string().min(2).max(4000),
  occurredAt: z.string().optional(),
  leadId: z.string().optional().nullable(),
  customerId: z.string().optional().nullable(),
  bookingId: z.string().optional().nullable(),
});

export const bookingCreateSchema = z.object({
  customerId: z.string().min(1),
  leadId: z.string().optional().nullable(),
  tourPackageId: z.string().optional().nullable(),
  destinationId: z.string().optional().nullable(),
  departureId: z.string().optional().nullable(),
  assignedToId: z.string().optional().nullable(),
  bookingTitle: z.string().min(2).max(220),
  destinationName: z.string().min(2).max(150),
  travelScope: z.enum(['DOMESTIC', 'INTERNATIONAL', 'BOTH']).default('DOMESTIC'),
  departureDate: z.string().min(1),
  returnDate: z.string().min(1),
  adults: z.coerce.number().int().min(1).default(2),
  children: z.coerce.number().int().min(0).default(0),
  infants: z.coerce.number().int().min(0).default(0),
  currency: z.string().default('INR'),
  packageAmountINR: z.coerce.number().min(0),
  additionalChargesINR: z.coerce.number().min(0).default(0),
  discountAmountINR: z.coerce.number().min(0).default(0),
  taxPercent: z.coerce.number().min(0).max(50).default(5),
  advanceRequiredINR: z.coerce.number().min(0).default(0),
  paymentDeadline: z.string().optional().nullable(),
  bookingStatus: z
    .enum(['DRAFT', 'PENDING_CONFIRMATION', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
    .default('PENDING_CONFIRMATION'),
  specialRequirements: z.string().optional().nullable(),
  internalRemarks: z.string().optional().nullable(),
  travellers: z
    .array(
      z.object({
        fullName: z.string().min(1),
        age: z.coerce.number().int().optional().nullable(),
        gender: z.string().optional().nullable(),
        travellerType: z.string().default('ADULT'),
        passportOrIdNumber: z.string().optional().nullable(),
        roomAllocation: z.string().optional().nullable(),
        specialRequirements: z.string().optional().nullable(),
      })
    )
    .optional(),
});

export const paymentRecordSchema = z.object({
  bookingId: z.string().min(1),
  amountINR: z.coerce.number().positive('Payment amount must be greater than zero'),
  currency: z.string().default('INR'),
  paymentKind: z.enum(['ADVANCE', 'PARTIAL', 'FULL', 'BALANCE']).default('PARTIAL'),
  paymentMethod: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'ONLINE_GATEWAY']).default('UPI'),
  gatewayVerified: z.boolean().default(false),
  transactionReference: z.string().optional().nullable(),
  paidAt: z.string().optional(),
  notes: z.string().optional().nullable(),
});

export const refundRecordSchema = z.object({
  bookingId: z.string().min(1),
  paymentId: z.string().optional().nullable(),
  amountINR: z.coerce.number().positive(),
  refundMethod: z.string().default('BANK_TRANSFER'),
  transactionReference: z.string().optional().nullable(),
  reason: z.string().min(3),
});

export const employeeCreateSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional().nullable(),
  roleName: z.enum([
    'SUPER_ADMIN',
    'ADMIN',
    'MANAGER',
    'SALES_EXECUTIVE',
    'BOOKING_EXECUTIVE',
    'ACCOUNTANT',
    'CONTENT_MANAGER',
  ]),
  department: z.string().min(2),
  designation: z.string().min(2),
  monthlyTargetRevenueINR: z.coerce.number().min(0).default(0),
  isActive: z.boolean().default(true),
});
