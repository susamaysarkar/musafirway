import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import { inquiryFormSchema, InquiryFormValues } from '../../utils/validation';
import { useSiteConfig, useSubmitInquiry } from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { trackEvent } from '../../hooks/useAnalytics';
import { TravelInquiry } from '../../types/travel';

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  subjectTitle: string;
  inquiryType: 'tour-inquiry' | 'destination-inquiry' | 'service-inquiry';
  indicativePriceUSD?: number;
  durationLabel?: string;
  customizedSummary?: string;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
  open,
  onClose,
  subjectTitle,
  inquiryType,
  indicativePriceUSD,
  durationLabel,
  customizedSummary,
}) => {
  const { currency, formatPrice } = usePreferences();
  const { data: siteConfig } = useSiteConfig();
  const submitInquiry = useSubmitInquiry();
  const [submittedInquiry, setSubmittedInquiry] = useState<TravelInquiry | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquiryFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      preferredDates: '',
      travelers: 2,
      notes: customizedSummary || '',
      honeypot: '',
    },
  });

  if (!open) return null;

  const onSubmit = async (values: InquiryFormValues) => {
    const created = await submitInquiry.mutateAsync({
      type: inquiryType,
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      destinationOrTour: subjectTitle,
      preferredDates: values.preferredDates,
      travelers: values.travelers,
      budgetRange: indicativePriceUSD ? `Around ${formatPrice(indicativePriceUSD)} / person` : undefined,
      customizedNotes: customizedSummary,
      message: values.notes || 'Requested tailored consultation & proposal.',
      currency,
    });
    trackEvent('submit_inquiry', {
      type: inquiryType,
      subject: subjectTitle,
      currency,
    });
    setSubmittedInquiry(created);
  };

  const handleClose = () => {
    setSubmittedInquiry(null);
    reset();
    onClose();
  };

  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '15550192834',
    brandName: siteConfig?.brandName || 'MusafirWay',
    subject: subjectTitle,
    duration: durationLabel,
    travelers: submittedInquiry?.travelers,
    dates: submittedInquiry?.preferredDates,
    budget: indicativePriceUSD ? `${formatPrice(indicativePriceUSD)} per traveler` : undefined,
    extraNotes: customizedSummary,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/65 p-4 backdrop-blur-[2px]"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-elevated sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close inquiry modal"
          className="absolute right-4 top-4 rounded-sm p-1.5 text-charcoal-muted hover:bg-ivory-stone hover:text-forest"
        >
          <X className="h-5 w-5" />
        </button>

        {submittedInquiry ? (
          <div className="py-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest/10 text-forest">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <span className="mt-4 block text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
              Inquiry Recorded · Ref #{submittedInquiry.referenceCode}
            </span>
            <h2 id="inquiry-modal-title" className="mt-1 font-serif text-3xl font-semibold text-forest">
              Thank you, {submittedInquiry.fullName}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Your consultation request for <strong className="text-forest">{subjectTitle}</strong>{' '}
              has been logged in our session desk (visible in{' '}
              <span className="font-medium text-forest">Studio CMS → Inquiries</span>). Because no
              live payment gateway or automated booking is triggered prior to specialist review, a
              regional designer prepares a tailored proposal first.
            </p>

            {customizedSummary && (
              <div className="mt-4 rounded-sm border border-ivory-border bg-ivory p-3.5 text-xs text-charcoal">
                <strong className="block font-semibold text-forest">
                  Included Itinerary Customizations:
                </strong>
                <p className="mt-1 whitespace-pre-line text-charcoal-muted">{customizedSummary}</p>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#1F5A3E] px-5 py-3 text-xs font-semibold tracking-wide text-ivory hover:bg-forest"
              >
                <MessageCircle className="h-4 w-4" />
                Send Brief on WhatsApp Now
              </a>
              <button type="button" onClick={handleClose} className="btn-secondary py-3 text-xs">
                Done
              </button>
            </div>
          </div>
        ) : (
          <div>
            <span className="eyebrow">Private Travel Consultation</span>
            <h2 id="inquiry-modal-title" className="mt-1 font-serif text-3xl font-semibold text-forest">
              {subjectTitle}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-charcoal-muted">
              {durationLabel && <span>Duration: {durationLabel}</span>}
              {indicativePriceUSD && (
                <span>
                  Indicative From:{' '}
                  <strong className="text-forest">{formatPrice(indicativePriceUSD)}</strong> / traveler
                </span>
              )}
            </div>

            {customizedSummary && (
              <div className="mt-4 rounded-sm border border-clay/30 bg-clay-light/60 p-3 text-xs text-forest">
                <strong>Active Itinerary Customizations Attached:</strong>
                <p className="mt-0.5 text-charcoal-muted">{customizedSummary}</p>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                {...register('honeypot')}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="mb-1 block text-xs font-medium text-forest">
                    Full Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    placeholder="Elena Vance"
                    className="input-editorial"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="inq-email" className="mb-1 block text-xs font-medium text-forest">
                    Email Address *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    placeholder="elena@example.com"
                    className="input-editorial"
                    {...register('email')}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label htmlFor="inq-phone" className="mb-1 block text-xs font-medium text-forest">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    placeholder="+1 555 234 5678"
                    className="input-editorial"
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                  )}
                </div>

                <div className="sm:col-span-1">
                  <label htmlFor="inq-dates" className="mb-1 block text-xs font-medium text-forest">
                    Preferred Window *
                  </label>
                  <input
                    id="inq-dates"
                    type="text"
                    placeholder="e.g., October 2027"
                    className="input-editorial"
                    {...register('preferredDates')}
                  />
                  {errors.preferredDates && (
                    <p className="mt-1 text-xs text-red-700">{errors.preferredDates.message}</p>
                  )}
                </div>

                <div className="sm:col-span-1">
                  <label
                    htmlFor="inq-travelers"
                    className="mb-1 block text-xs font-medium text-forest"
                  >
                    Travelers *
                  </label>
                  <input
                    id="inq-travelers"
                    type="number"
                    min={1}
                    max={24}
                    className="input-editorial"
                    {...register('travelers')}
                  />
                  {errors.travelers && (
                    <p className="mt-1 text-xs text-red-700">{errors.travelers.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="inq-notes" className="mb-1 block text-xs font-medium text-forest">
                  Pacing, Interests, or Special Occasions
                </label>
                <textarea
                  id="inq-notes"
                  rows={3}
                  placeholder="Share preferred hotel style, dietary notes, or places you would love to include..."
                  className="input-editorial"
                  {...register('notes')}
                />
                {errors.notes && (
                  <p className="mt-1 text-xs text-red-700">{errors.notes.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-charcoal-subtle">
                  No obligation or automated charge. Sensitive details are never stored in browser
                  localStorage.
                </p>
                <button type="submit" disabled={isSubmitting} className="btn-primary shrink-0">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Request Tailored Proposal'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
