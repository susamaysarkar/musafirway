import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import { contactFormSchema, ContactFormValues } from '../../utils/validation';
import { useDestinations, useSiteConfig, useSubmitInquiry } from '../../hooks/useQueries';
import { IS_LIVE_BACKEND_CONNECTED } from '../../services/travelApi';
import { usePreferences } from '../../context/PreferencesContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { trackEvent } from '../../hooks/useAnalytics';
import { TravelInquiry } from '../../types/travel';

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (India)' },
  { code: '+1', label: '+1 (US / Canada)' },
  { code: '+44', label: '+44 (United Kingdom)' },
  { code: '+971', label: '+971 (UAE)' },
  { code: '+65', label: '+65 (Singapore)' },
  { code: '+61', label: '+61 (Australia)' },
  { code: '+49', label: '+49 (Germany)' },
  { code: '+33', label: '+33 (France)' },
  { code: '+41', label: '+41 (Switzerland)' },
  { code: '+81', label: '+81 (Japan)' },
  { code: '+60', label: '+60 (Malaysia)' },
  { code: '+66', label: '+66 (Thailand)' },
  { code: '+94', label: '+94 (Sri Lanka)' },
  { code: '+977', label: '+977 (Nepal)' },
  { code: '+975', label: '+975 (Bhutan)' },
];

export const ContactPage: React.FC = () => {
  const { data: siteConfig } = useSiteConfig();
  const { data: destinations = [] } = useDestinations();
  const submitInquiry = useSubmitInquiry();
  const { currency } = usePreferences();
  const [submittedRecord, setSubmittedRecord] = useState<TravelInquiry | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      countryCode: '+91',
      phone: '',
      travelScope: 'domestic',
      preferredDestination: '',
      subject: '',
      preferredContactMethod: 'WhatsApp',
      message: '',
      honeypot: '',
    },
  });

  const watchedScope = watch('travelScope');
  const destinationSuggestions = destinations.filter((d) =>
    watchedScope === 'both' ? true : d.scope === watchedScope
  );

  const onSubmit = async (values: ContactFormValues) => {
    setApiError(null);
    try {
      const fullPhone = `${values.countryCode} ${values.phone}`.trim();
      const created = await submitInquiry.mutateAsync({
        type: 'contact',
        fullName: values.fullName,
        email: values.email,
        countryCode: values.countryCode,
        phone: fullPhone,
        travelScope: values.travelScope,
        destinationOrTour: `${values.preferredDestination} — ${values.subject}`,
        message: `[Scope: ${values.travelScope.toUpperCase()} | Preferred Contact: ${
          values.preferredContactMethod
        }] ${values.message}`,
        currency,
      });
      trackEvent('submit_contact_form', {
        method: values.preferredContactMethod,
        scope: values.travelScope,
      });
      setSubmittedRecord(created);
      reset();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to process inquiry right now.');
    }
  };

  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '919876543210',
    brandName: siteConfig?.brandName || 'MusafirWay',
    subject: 'Domestic / International Travel Inquiry',
  });

  return (
    <>
      <SEOHead
        title="Contact Us — Plan Your Domestic Indian or International Trip"
        description="Contact our travel team via inquiry form, phone, email, or WhatsApp to plan a tailored journey across India or international destinations."
        canonicalPath="/contact"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'Contact Us', href: '/contact' }])}
      />

      {/* 1. Contact Hero Section */}
      <section className="relative overflow-hidden border-b border-ivory-border bg-forest-deep py-16 text-ivory sm:py-20">
        <div className="absolute inset-0 opacity-35">
          <ResponsiveImage
            imageKey="rajasthan-palace"
            alt="Sunset reflections across Lake Pichola in Udaipur"
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/85 to-forest-deep/50" />
        </div>

        <div className="container-editorial relative z-10">
          <Breadcrumbs light items={[{ label: 'Contact Us' }]} />
          <span className="eyebrow text-ivory-sand">Travel Consultation Desk</span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold text-ivory sm:text-5xl">
            Let’s Plan Your Next Indian or International Journey
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ivory/80">
            Share your preferred destination—whether in Kashmir, Kerala, Meghalaya, Dubai, Bali, or
            Switzerland—and our travel specialists will prepare a thoughtful, pressure-free proposal.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          {/* Left Column: Editable Contact Details, WhatsApp CTA, Socials & Conditional Google Map */}
          <div className="space-y-7 lg:col-span-5">
            <div className="rounded-sm border border-ivory-border bg-ivory-paper p-7 shadow-editorial">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-forest">Direct Channels</h2>
                <Link
                  to="/admin"
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-clay hover:underline"
                >
                  Edit in CMS
                </Link>
              </div>
              <p className="mt-1 text-xs text-charcoal-subtle">
                Contact details below use editable placeholders until replaced with your live
                company numbers and email in Studio CMS.
              </p>

              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      Phone Number
                    </dt>
                    <dd className="mt-0.5 font-medium text-forest">
                      <a href={`tel:${(siteConfig?.contactPhone || '').replace(/[^\d+]/g, '')}`}>
                        {siteConfig?.contactPhone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      WhatsApp Desk (Editable)
                    </dt>
                    <dd className="mt-0.5 font-medium text-forest">
                      +{siteConfig?.whatsappNumber || '919876543210'}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      Email Address
                    </dt>
                    <dd className="mt-0.5 break-all font-medium text-forest">
                      <a href={`mailto:${siteConfig?.contactEmail}`}>{siteConfig?.contactEmail}</a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      Business Hours
                    </dt>
                    <dd className="mt-0.5 text-charcoal-muted">{siteConfig?.businessHours}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      Office Address
                    </dt>
                    <dd className="mt-0.5 text-xs leading-relaxed text-charcoal-muted">
                      {siteConfig?.officeAddressPlaceholder}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                      Social Media Links (Editable)
                    </dt>
                    <dd className="mt-1.5 flex flex-wrap gap-3 text-xs font-medium text-forest">
                      <a
                        href={siteConfig?.socialLinks.instagram || 'https://instagram.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:text-clay hover:underline"
                      >
                        Instagram
                      </a>
                      <span>·</span>
                      <a
                        href={siteConfig?.socialLinks.youtube || 'https://youtube.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:text-clay hover:underline"
                      >
                        YouTube
                      </a>
                      <span>·</span>
                      <a
                        href={siteConfig?.socialLinks.linkedin || 'https://linkedin.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:text-clay hover:underline"
                      >
                        LinkedIn
                      </a>
                      <span>·</span>
                      <a
                        href={siteConfig?.socialLinks.pinterest || 'https://pinterest.com'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:text-clay hover:underline"
                      >
                        Pinterest
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              {/* WhatsApp Direct CTA */}
              <div className="mt-7 border-t border-ivory-border pt-6">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#1F5A3E] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-forest"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat With Us on WhatsApp
                </a>
              </div>
            </div>

            {/* Conditional Google Maps Integration */}
            <div className="overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper p-6">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                Office Location &amp; Google Maps Integration
              </span>
              {siteConfig?.googleMapsEmbedUrl ? (
                <iframe
                  title={`${siteConfig.brandName} Office Location Map`}
                  src={siteConfig.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="mt-3 h-60 w-full rounded-sm border-0"
                />
              ) : (
                <div className="mt-3 rounded-sm border border-dashed border-ivory-border bg-ivory p-5 text-xs leading-relaxed text-charcoal-muted">
                  No verified physical street pin is set yet. Once your office address is finalized,
                  paste your Google Maps Embed URL in{' '}
                  <Link to="/admin" className="font-semibold text-forest underline">
                    Studio CMS → Brand Settings
                  </Link>{' '}
                  or set <code className="rounded bg-ivory-stone px-1">VITE_GOOGLE_MAPS_EMBED_URL</code>{' '}
                  to render the interactive Google Map automatically.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Validated RHF + Zod Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-ivory-border bg-ivory-paper p-7 shadow-editorial sm:p-10">
              {submittedRecord ? (
                <div className="py-6">
                  <CheckCircle2 className="h-10 w-10 text-forest" />
                  <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.16em] text-clay">
                    {IS_LIVE_BACKEND_CONNECTED
                      ? `Delivered to Live Backend · Ref #${submittedRecord.referenceCode}`
                      : `Preview Session Recorded · Ref #${submittedRecord.referenceCode}`}
                  </span>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-forest">
                    Thank You, {submittedRecord.fullName}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                    {IS_LIVE_BACKEND_CONNECTED ? (
                      <>
                        Your travel inquiry for{' '}
                        <strong className="text-forest">
                          {submittedRecord.destinationOrTour}
                        </strong>{' '}
                        has been transmitted to our backend API.
                      </>
                    ) : (
                      <>
                        Your form validation succeeded and your inquiry for{' '}
                        <strong className="text-forest">
                          {submittedRecord.destinationOrTour}
                        </strong>{' '}
                        is visible right now in the in-memory{' '}
                        <Link to="/admin" className="font-semibold text-forest underline">
                          Studio CMS → Inquiries Desk
                        </Link>
                        . Note: No live email/CRM backend is currently connected (
                        <code>VITE_USE_LIVE_API</code> is off), and zero customer PII is stored in
                        browser <code>localStorage</code>.
                      </>
                    )}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-sm bg-[#1F5A3E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-forest"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Also Send via WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="btn-secondary text-xs uppercase tracking-[0.14em]"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="font-serif text-3xl font-semibold text-forest">
                    Send Us a Travel Inquiry
                  </h2>
                  <p className="mt-1 text-sm text-charcoal-muted">
                    Fields marked with an asterisk (*) are required. Prepared for REST/CRM backend
                    integration via <code>src/services/travelApi.ts</code>.
                  </p>

                  {!IS_LIVE_BACKEND_CONNECTED && (
                    <div className="mt-4 flex items-start gap-2 rounded-sm border border-ivory-border bg-ivory p-3 text-xs text-charcoal-muted">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <span>
                        Running in frontend preview mode: submissions validate cleanly and appear in{' '}
                        <Link to="/admin" className="font-medium text-forest underline">
                          Studio CMS
                        </Link>{' '}
                        for this session without claiming external email delivery until your API is
                        connected.
                      </span>
                    </div>
                  )}

                  {apiError && (
                    <div
                      role="alert"
                      className="mt-4 rounded-sm border border-red-300 bg-red-50 p-3 text-xs text-red-800"
                    >
                      {apiError}
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
                    {/* Honeypot */}
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      {...register('honeypot')}
                    />

                    {/* Domestic / International Selection */}
                    <div>
                      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-forest">
                        Travel Scope *
                      </span>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {(
                          [
                            { value: 'domestic', label: 'Within India (Domestic)' },
                            { value: 'international', label: 'Outside India (International)' },
                            { value: 'both', label: 'Comparing Both' },
                          ] as const
                        ).map((opt) => (
                          <label
                            key={opt.value}
                            className={`flex cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                              watchedScope === opt.value
                                ? 'border-forest bg-forest/5 text-forest'
                                : 'border-ivory-border bg-ivory text-charcoal-muted hover:border-forest/40'
                            }`}
                          >
                            <input
                              type="radio"
                              value={opt.value}
                              className="accent-forest"
                              {...register('travelScope')}
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Full Name & Email */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Aarav Mehta / Elena Vance"
                          className="input-editorial"
                          {...register('fullName')}
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          className="input-editorial"
                          {...register('email')}
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                        )}
                      </div>
                    </div>

                    {/* Phone with Country Code & Preferred Contact Method */}
                    <div className="grid gap-5 sm:grid-cols-12">
                      <div className="sm:col-span-7">
                        <label
                          htmlFor="contact-phone"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Phone / WhatsApp Number *
                        </label>
                        <div className="flex gap-2">
                          <select
                            aria-label="Country Calling Code"
                            className="input-editorial w-36 shrink-0 px-2.5 text-xs"
                            {...register('countryCode')}
                          >
                            {COUNTRY_CODES.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                          <input
                            id="contact-phone"
                            type="tel"
                            autoComplete="tel-national"
                            placeholder="98765 43210"
                            className="input-editorial flex-1"
                            {...register('phone')}
                          />
                        </div>
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                        )}
                      </div>

                      <div className="sm:col-span-5">
                        <label
                          htmlFor="contact-method"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Preferred Reply Channel
                        </label>
                        <select
                          id="contact-method"
                          className="input-editorial"
                          {...register('preferredContactMethod')}
                        >
                          <option value="WhatsApp">WhatsApp</option>
                          <option value="Email">Email</option>
                          <option value="Phone Call">Phone Call</option>
                        </select>
                      </div>
                    </div>

                    {/* Preferred Destination & Subject */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-destination"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Preferred Destination *
                        </label>
                        <input
                          id="contact-destination"
                          list="destination-options-list"
                          type="text"
                          placeholder={
                            watchedScope === 'domestic'
                              ? 'e.g., Kashmir, Kerala, Andaman, Sikkim...'
                              : 'e.g., Maldives, Dubai, Bali, Switzerland...'
                          }
                          className="input-editorial"
                          {...register('preferredDestination')}
                        />
                        <datalist id="destination-options-list">
                          {destinationSuggestions.map((dest) => (
                            <option key={dest.id} value={`${dest.name} (${dest.country})`} />
                          ))}
                        </datalist>
                        {errors.preferredDestination && (
                          <p className="mt-1 text-xs text-red-700">
                            {errors.preferredDestination.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                        >
                          Subject *
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          placeholder="Family Holiday / Honeymoon / Custom Quote"
                          className="input-editorial"
                          {...register('subject')}
                        />
                        {errors.subject && (
                          <p className="mt-1 text-xs text-red-700">{errors.subject.message}</p>
                        )}
                      </div>
                    </div>

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="contact-message"
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
                      >
                        Your Travel Brief &amp; Questions *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        placeholder="Share approximate travel month, number of adults/children, departure city, and any special preferences..."
                        className="input-editorial"
                        {...register('message')}
                      />
                      {errors.message && (
                        <p className="mt-1 text-xs text-red-700">{errors.message.message}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary w-full justify-center py-3.5 text-xs uppercase tracking-[0.16em] sm:w-auto"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting Inquiry...
                        </>
                      ) : (
                        'Send Travel Inquiry'
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
