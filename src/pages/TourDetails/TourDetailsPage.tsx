import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  BedDouble,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Clock,
  Compass,
  FileCheck2,
  MessageCircle,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useReviews, useSiteConfig, useTour, useTours } from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { getSiteOrigin, SEOHead } from '../../components/common/SEOHead';
import { EmptyState } from '../../components/common/EmptyState';
import { InteractiveItineraryBuilder } from '../../components/sections/InteractiveItineraryBuilder';
import { ReviewCard } from '../../components/cards/ReviewCard';
import { TourCard } from '../../components/cards/TourCard';
import { InquiryModal } from '../../components/forms/InquiryModal';
import { ReviewSubmissionModal } from '../../components/forms/ReviewSubmissionModal';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { ImageAsset } from '../../types/travel';

export const TourDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: tour, isLoading } = useTour(slug);
  const { data: allTours = [] } = useTours();
  const { data: reviews = [] } = useReviews(false);
  const { data: siteConfig } = useSiteConfig();
  const { formatPrice } = usePreferences();

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [customSummary, setCustomSummary] = useState<string | undefined>(undefined);
  const [customPriceUSD, setCustomPriceUSD] = useState<number | undefined>(undefined);
  const [lightboxImage, setLightboxImage] = useState<ImageAsset | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  if (isLoading) {
    return (
      <div className="container-editorial py-24">
        <div className="h-96 animate-pulse rounded-sm bg-ivory-stone" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="container-editorial py-24">
        <EmptyState
          title="Journey Not Found"
          description="This journey blueprint may have been archived or updated."
          actionLabel="Browse All Journeys"
          onAction={() => window.location.assign('/tours')}
        />
      </div>
    );
  }

  const tourReviews = reviews.filter((r) => r.tourSlug === tour.slug);
  const relatedTours = allTours.filter((t) => t.slug !== tour.slug).slice(0, 3);
  const activePriceUSD = customPriceUSD ?? tour.startingPriceUSD;

  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '15550192834',
    brandName: siteConfig?.brandName || 'MusafirWay',
    subject: tour.title,
    duration: tour.durationLabel,
    budget: `Indicative ${formatPrice(activePriceUSD)} per traveler`,
    extraNotes: customSummary,
  });

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { label: 'Journeys', href: '/tours' },
      { label: tour.title, href: `/tours/${tour.slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: tour.title,
      description: tour.subtitle,
      brand: {
        '@type': 'Brand',
        name: siteConfig?.brandName || 'MusafirWay',
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'USD',
        price: tour.startingPriceUSD,
        url: `${getSiteOrigin()}/tours/${tour.slug}`,
      },
    },
  ];

  return (
    <div className="pb-20 lg:pb-0">
      <SEOHead
        title={`${tour.title} (${tour.durationLabel}) — Private Journey`}
        description={tour.subtitle}
        canonicalPath={`/tours/${tour.slug}`}
        ogImage={`/images/${tour.heroImage.key}-1400.webp`}
        jsonLd={jsonLd}
      />

      {/* Top Header & Mosaic Gallery */}
      <section className="border-b border-ivory-border bg-ivory-paper pb-12 pt-8 sm:pt-12">
        <div className="container-editorial">
          <Breadcrumbs
            items={[
              { label: 'Journeys', href: '/tours' },
              { label: tour.destinationName, href: `/destinations/${tour.destinationSlug}` },
              { label: tour.title },
            ]}
          />

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-clay">
                <span>{tour.category}</span>
                <span>·</span>
                <Link
                  to={`/destinations/${tour.destinationSlug}`}
                  className="underline decoration-clay/50 underline-offset-4 hover:text-forest"
                >
                  {tour.destinationName}, {tour.country}
                </Link>
              </div>
              <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-forest sm:text-5xl">
                {tour.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-charcoal-muted">{tour.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-charcoal-muted">
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-ivory px-3 py-1.5 font-medium text-forest">
                <Clock className="h-3.5 w-3.5 text-clay" />
                {tour.durationLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-ivory px-3 py-1.5 font-medium text-forest">
                <Users className="h-3.5 w-3.5 text-clay" />
                {tour.groupSize}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-ivory px-3 py-1.5 font-medium text-forest">
                <Compass className="h-3.5 w-3.5 text-clay" />
                Pace: {tour.pace}
              </span>
            </div>
          </div>

          {/* Premium Image Gallery Mosaic */}
          <div className="mt-8 grid gap-3 sm:grid-cols-12">
            <button
              type="button"
              onClick={() => setLightboxImage(tour.heroImage)}
              className="group relative overflow-hidden rounded-sm bg-ivory-stone text-left sm:col-span-8"
            >
              <div className="aspect-[16/10] h-full w-full">
                <ResponsiveImage
                  imageKey={tour.heroImage.key}
                  alt={tour.heroImage.alt}
                  sizes="(max-width: 640px) 100vw, 66vw"
                  priority
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="grid grid-cols-2 gap-3 sm:col-span-4 sm:grid-cols-1">
              {tour.gallery.slice(1, 3).map((img, idx) => (
                <button
                  key={`${img.key}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImage(img)}
                  className="group relative overflow-hidden rounded-sm bg-ivory-stone text-left"
                >
                  <div className="aspect-[16/10] h-full w-full">
                    <ResponsiveImage
                      imageKey={img.key}
                      alt={img.alt}
                      sizes="(max-width: 640px) 50vw, 33vw"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Body + Sticky Desktop Conversion Panel */}
      <section className="py-14 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          {/* Left Detailed Sections */}
          <div className="space-y-16 lg:col-span-8">
            {/* Overview & Highlights */}
            <div>
              <span className="eyebrow">Journey Overview</span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
                About This Private Blueprint
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-charcoal-muted">
                {tour.overview.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-8 rounded-sm border border-ivory-border bg-ivory-paper p-6">
                <h3 className="font-serif text-2xl font-semibold text-forest">
                  Signature Highlights
                </h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {tour.highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5 text-sm text-charcoal">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* HIGH PRIORITY #2: INTERACTIVE DAY-BY-DAY ITINERARY BUILDER */}
            <div id="itinerary">
              <span className="eyebrow">Day-by-Day Blueprint &amp; Customizer</span>
              <h2 className="mt-2 mb-6 font-serif text-3xl font-semibold text-forest">
                Explore &amp; Customize Your Itinerary
              </h2>
              <InteractiveItineraryBuilder
                tourTitle={tour.title}
                basePriceUSD={tour.startingPriceUSD}
                itinerary={tour.itinerary}
                onEnquireWithCustomizations={({ estimatedPriceUSD, summaryText }) => {
                  setCustomPriceUSD(estimatedPriceUSD);
                  setCustomSummary(summaryText);
                  setInquiryOpen(true);
                }}
              />
            </div>

            {/* Included & Excluded */}
            <div>
              <span className="eyebrow">Transparent Scope</span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
                What’s Included &amp; Excluded
              </h2>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
                  <h3 className="font-serif text-xl font-semibold text-forest">
                    Included in Your Journey
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-charcoal">
                    {tour.included.map((inc) => (
                      <li key={inc} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-sm border border-ivory-border bg-ivory p-6">
                  <h3 className="font-serif text-xl font-semibold text-charcoal">Not Included</h3>
                  <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-charcoal-muted">
                    {tour.excluded.map((exc) => (
                      <li key={exc} className="flex items-start gap-2">
                        <X className="mt-0.5 h-4 w-4 shrink-0 text-charcoal-subtle" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Accommodation & Transport Details */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
                <div className="flex items-center gap-2 text-forest">
                  <BedDouble className="h-5 w-5 text-clay" />
                  <h3 className="font-serif text-2xl font-semibold">Accommodation Philosophy</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
                  {tour.accommodationSummary.propertyStyle}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs font-medium text-forest">
                  {tour.accommodationSummary.sampleStays.map((st) => (
                    <li key={st}>• {st}</li>
                  ))}
                </ul>
                <p className="mt-3 text-xs italic text-charcoal-subtle">
                  {tour.accommodationSummary.upgradeNote}
                </p>
              </div>

              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
                <div className="flex items-center gap-2 text-forest">
                  <Car className="h-5 w-5 text-clay" />
                  <h3 className="font-serif text-2xl font-semibold">Transportation &amp; Logistics</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
                  {tour.transportSummary}
                </p>
              </div>
            </div>

            {/* Important Information & Cancellation Policy */}
            <div className="space-y-6 rounded-sm border border-ivory-border bg-ivory-stone/50 p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-2 text-forest">
                  <AlertCircle className="h-5 w-5 text-clay" />
                  <h3 className="font-serif text-2xl font-semibold">Important Information</h3>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-charcoal-muted">
                  {tour.importantInfo.map((info) => (
                    <li key={info}>• {info}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-ivory-border pt-5">
                <div className="flex items-center gap-2 text-forest">
                  <FileCheck2 className="h-5 w-5 text-clay" />
                  <h3 className="font-serif text-2xl font-semibold">Cancellation &amp; Flexibility</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
                  {tour.cancellationSummary}{' '}
                  <Link
                    to="/legal/cancellation-policy"
                    className="font-semibold text-forest underline underline-offset-4"
                  >
                    Read full Cancellation &amp; Refund Policy framework →
                  </Link>
                </p>
              </div>
            </div>

            {/* Verified Customer Reviews */}
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">Verified Traveler Feedback</span>
                  <h2 className="mt-1 font-serif text-3xl font-semibold text-forest">
                    Guest Reflections
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(true)}
                  className="btn-secondary py-2.5 text-xs uppercase tracking-[0.14em]"
                >
                  Submit Booking Review
                </button>
              </div>

              {tourReviews.length > 0 ? (
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {tourReviews.map((r) => (
                    <ReviewCard key={r.id} review={r} />
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-sm border border-ivory-border bg-ivory-paper p-6 text-sm text-charcoal-muted">
                  Completed this journey recently? Submit your booking dossier code above to share a
                  verified reflection.
                </p>
              )}
            </div>

            {/* Tour FAQs */}
            {tour.faqs.length > 0 && (
              <div>
                <span className="eyebrow">Journey Questions</span>
                <h2 className="mt-1 font-serif text-3xl font-semibold text-forest">
                  Frequently Asked About This Route
                </h2>
                <div className="mt-5 space-y-3">
                  {tour.faqs.map((faq, idx) => {
                    const open = openFaqIdx === idx;
                    return (
                      <div
                        key={faq.question}
                        className="rounded-sm border border-ivory-border bg-ivory-paper"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIdx(open ? null : idx)}
                          aria-expanded={open}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <span className="font-serif text-xl font-semibold text-forest">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-clay transition-transform ${
                              open ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {open && (
                          <div className="border-t border-ivory-border px-5 pb-4 pt-3 text-sm text-charcoal-muted">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Desktop Booking / Inquiry Panel */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-28 rounded-sm border border-ivory-border bg-ivory-paper p-7 shadow-editorial">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                {customPriceUSD ? 'Customized Indicative Estimate' : 'Indicative Private Tariff'}
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-serif text-4xl font-semibold tabular-nums text-forest">
                  {formatPrice(activePriceUSD)}
                </span>
                <span className="text-xs text-charcoal-muted">per traveler</span>
              </div>
              <p className="mt-1 text-xs text-charcoal-subtle">
                Based on double occupancy · Land &amp; private guiding
              </p>
              {tour.pricingNote && (
                <p className="mt-2 rounded-sm border border-ivory-border bg-ivory p-2.5 text-[11px] leading-relaxed text-charcoal-muted">
                  {tour.pricingNote}
                </p>
              )}

              <dl className="mt-6 space-y-3 border-y border-ivory-border py-5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-charcoal-muted">
                    <Clock className="h-3.5 w-3.5 text-clay" />
                    Duration
                  </dt>
                  <dd className="font-semibold text-forest">{tour.durationLabel}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-charcoal-muted">
                    <Calendar className="h-3.5 w-3.5 text-clay" />
                    Ideal Months
                  </dt>
                  <dd className="font-semibold text-forest">{tour.bestMonths}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="inline-flex items-center gap-1.5 text-charcoal-muted">
                    <Users className="h-3.5 w-3.5 text-clay" />
                    Format
                  </dt>
                  <dd className="font-semibold text-forest">{tour.groupSize}</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="btn-primary w-full justify-center text-xs uppercase tracking-[0.15em]"
                >
                  <Sparkles className="h-4 w-4" />
                  Plan This Trip
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#1F5A3E]/30 bg-[#1F5A3E]/5 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F5A3E] transition-colors hover:bg-[#1F5A3E] hover:text-ivory"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp About This Journey
                </a>
              </div>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-charcoal-subtle">
                Zero automated charges. Receive a written day-by-day proposal from a{' '}
                {tour.country} specialist within 24 hours.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Packages */}
      <section className="border-t border-ivory-border bg-ivory-stone/45 py-16">
        <div className="container-editorial">
          <span className="eyebrow">Continue Exploring</span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-forest">
            Related Private Journeys
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {relatedTours.map((rt) => (
              <TourCard key={rt.id} tour={rt} verifiedReviews={reviews} />
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom Inquiry Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-ivory-border bg-ivory-paper/95 px-4 py-3 shadow-elevated backdrop-blur-md lg:hidden">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
            From
          </span>
          <span className="font-serif text-2xl font-semibold tabular-nums text-forest">
            {formatPrice(activePriceUSD)}
          </span>
          <span className="ml-1 text-[11px] text-charcoal-muted">/ person</span>
        </div>
        <button
          type="button"
          onClick={() => setInquiryOpen(true)}
          className="btn-primary px-5 py-2.5 text-xs uppercase tracking-[0.14em]"
        >
          Enquire Now
        </button>
      </div>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl overflow-hidden rounded-sm bg-ivory-paper"
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-forest-deep/80 p-2 text-ivory"
            >
              <X className="h-5 w-5" />
            </button>
            <ResponsiveImage
              imageKey={lightboxImage.key}
              alt={lightboxImage.alt}
              sizes="90vw"
              className="max-h-[78vh] w-full object-contain bg-forest-deep"
            />
            {lightboxImage.caption && (
              <p className="p-4 text-center text-sm text-charcoal">{lightboxImage.caption}</p>
            )}
          </div>
        </div>
      )}

      <InquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        subjectTitle={tour.title}
        inquiryType="tour-inquiry"
        indicativePriceUSD={activePriceUSD}
        durationLabel={tour.durationLabel}
        customizedSummary={customSummary}
      />

      <ReviewSubmissionModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        defaultTourSlug={tour.slug}
      />
    </div>
  );
};

export default TourDetailsPage;
