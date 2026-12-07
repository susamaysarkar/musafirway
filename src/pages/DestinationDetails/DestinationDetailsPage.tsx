import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Lightbulb,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import {
  useDestination,
  useReviews,
  useSiteConfig,
  useTours,
} from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { EmptyState } from '../../components/common/EmptyState';
import { TourCard } from '../../components/cards/TourCard';
import { InquiryModal } from '../../components/forms/InquiryModal';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { ImageAsset } from '../../types/travel';

export const DestinationDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: destination, isLoading } = useDestination(slug);
  const { data: tours = [] } = useTours();
  const { data: reviews = [] } = useReviews(false);
  const { data: siteConfig } = useSiteConfig();
  const { formatPrice } = usePreferences();

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<ImageAsset | null>(null);

  if (isLoading) {
    return (
      <div className="container-editorial py-24">
        <div className="h-96 animate-pulse rounded-sm bg-ivory-stone" />
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="container-editorial py-24">
        <EmptyState
          title="Destination Dossier Not Found"
          description="The destination you requested may have moved or been updated."
          actionLabel="View All Destinations"
          onAction={() => window.location.assign('/destinations')}
        />
      </div>
    );
  }

  const relatedTours = tours.filter(
    (t) =>
      t.destinationSlug === destination.slug ||
      t.destinationName.toLowerCase().includes(destination.name.toLowerCase())
  );
  const fallbackTours =
    relatedTours.length > 0
      ? relatedTours
      : destination.scope === 'domestic'
      ? tours
          .filter((t) => t.scope === 'domestic' && t.indiaRegion === destination.indiaRegion)
          .slice(0, 3)
      : tours
          .filter((t) => t.scope === 'international' && t.region === destination.region)
          .slice(0, 3);

  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '15550192834',
    brandName: siteConfig?.brandName || 'MusafirWay',
    subject: `${destination.name}, ${destination.country}`,
    duration: destination.suggestedDuration,
    budget: `From ${formatPrice(destination.startingPriceUSD)} per traveler`,
  });

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { label: 'Destinations', href: '/destinations' },
      { label: destination.name, href: `/destinations/${destination.slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'TouristDestination',
      name: destination.name,
      description: destination.shortDescription,
      touristType: destination.travelStyles,
    },
  ];

  return (
    <>
      <SEOHead
        title={`${destination.name}, ${destination.country} — Travel Guide & Private Journeys`}
        description={destination.shortDescription}
        canonicalPath={`/destinations/${destination.slug}`}
        ogImage={`/images/${destination.heroImage.key}-1400.webp`}
        jsonLd={jsonLd}
      />

      {/* Cover Hero */}
      <section className="relative overflow-hidden bg-forest-deep text-ivory">
        <div className="absolute inset-0">
          <ResponsiveImage
            imageKey={destination.heroImage.key}
            alt={destination.heroImage.alt}
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/55 to-forest-deep/25" />
        </div>

        <div className="container-editorial relative z-10 pb-16 pt-28 sm:pb-20 sm:pt-36">
          <Breadcrumbs
            light
            items={[
              { label: 'Destinations', href: '/destinations' },
              ...(destination.scope === 'domestic' && destination.indiaRegion
                ? [
                    {
                      label: destination.indiaRegion,
                      href: `/destinations?scope=domestic&indiaRegion=${encodeURIComponent(
                        destination.indiaRegion
                      )}`,
                    },
                  ]
                : [
                    {
                      label: 'International',
                      href: '/destinations?scope=international',
                    },
                  ]),
              { label: destination.name },
            ]}
          />
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-ivory-sand">
            <span>
              {destination.scope === 'domestic'
                ? `India · ${destination.stateOrTerritory || destination.indiaRegion || 'Domestic'}`
                : `${destination.region} · ${destination.country}`}
            </span>
            <span>·</span>
            <span className="font-mono text-[11px]">{destination.coordinates}</span>
          </div>

          <h1 className="mt-3 max-w-4xl font-serif text-4xl font-semibold leading-tight sm:text-6xl">
            {destination.name}
          </h1>
          <p className="mt-4 max-w-2xl font-serif text-xl italic text-ivory/90 sm:text-2xl">
            {destination.tagline}
          </p>
        </div>
      </section>

      {/* Main Content + Sticky Specialist Fact Panel */}
      <section className="py-16 sm:py-20">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="space-y-14 lg:col-span-8">
            {/* Overview */}
            <div>
              <span className="eyebrow">Destination Overview</span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
                Why Travel Here
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-charcoal-muted">
                {destination.overview.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            {/* Photo Gallery */}
            <div>
              <span className="eyebrow">Visual Fieldbook</span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
                Scenes From {destination.name}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {destination.gallery.map((img, i) => (
                  <button
                    key={`${img.key}-${i}`}
                    type="button"
                    onClick={() => setLightboxImage(img)}
                    className="group relative overflow-hidden rounded-sm border border-ivory-border bg-ivory-stone text-left"
                  >
                    <div className="aspect-[16/10]">
                      <ResponsiveImage
                        imageKey={img.key}
                        alt={img.alt}
                        sizes="(max-width: 640px) 100vw, 400px"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    {img.caption && (
                      <div className="bg-ivory-paper px-4 py-2.5 text-xs text-charcoal-muted">
                        {img.caption}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Attractions */}
            <div>
              <span className="eyebrow">Key Landmarks &amp; Precincts</span>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
                Notable Places to Experience
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {destination.popularAttractions.map((attr) => (
                  <div
                    key={attr.name}
                    className="rounded-sm border border-ivory-border bg-ivory-paper p-5"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay">
                      {attr.category}
                    </span>
                    <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
                      {attr.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
                      {attr.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Things to Do & Local Experiences */}
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
                <span className="eyebrow">Curated Activities</span>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
                  Things to Do
                </h3>
                <ul className="mt-4 space-y-3">
                  {destination.thingsToDo.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-charcoal-muted"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
                <span className="eyebrow">Insider Access</span>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
                  Local Experiences
                </h3>
                <div className="mt-4 space-y-4">
                  {destination.localExperiences.map((exp) => (
                    <div key={exp.title} className="border-l-2 border-clay pl-3.5">
                      <h4 className="text-sm font-semibold text-forest">{exp.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-charcoal-muted">
                        {exp.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Specialist Travel Tips */}
            <div className="rounded-sm border border-ivory-border bg-ivory-stone/50 p-6 sm:p-8">
              <div className="flex items-center gap-2 text-clay">
                <Lightbulb className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Regional Specialist Field Tips
                </span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-charcoal">
                {destination.travelTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-clay" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Sticky Planning Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial sm:p-7">
              <span className="eyebrow">At a Glance</span>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-forest">
                Planning Dossier
              </h2>

              <dl className="mt-5 space-y-4 border-y border-ivory-border py-5 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-subtle">
                      Best Time to Visit
                    </dt>
                    <dd className="mt-0.5 font-medium text-forest">
                      {destination.bestTimeToVisit}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-subtle">
                      Suggested Duration
                    </dt>
                    <dd className="mt-0.5 font-medium text-forest">
                      {destination.suggestedDuration}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-subtle">
                      Travel Styles
                    </dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">
                      {destination.travelStyles.map((st) => (
                        <span
                          key={st}
                          className="rounded-sm bg-ivory-stone px-2 py-0.5 text-[11px] font-medium text-forest"
                        >
                          {st}
                        </span>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-charcoal-subtle">
                      Indicative Private Pricing
                    </dt>
                    <dd className="mt-0.5 font-serif text-2xl font-semibold tabular-nums text-forest">
                      From {formatPrice(destination.startingPriceUSD)}{' '}
                      <span className="font-sans text-xs font-normal text-charcoal-muted">
                        / traveler
                      </span>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setInquiryOpen(true)}
                  className="btn-primary w-full justify-center text-xs uppercase tracking-[0.14em]"
                >
                  <Sparkles className="h-4 w-4" />
                  Enquire About {destination.country}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#1F5A3E]/30 bg-[#1F5A3E]/5 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F5A3E] transition-colors hover:bg-[#1F5A3E] hover:text-ivory"
                >
                  <MessageCircle className="h-4 w-4" />
                  Ask Specialist on WhatsApp
                </a>

                <Link
                  to={`/trip-planner?dest=${encodeURIComponent(destination.slug)}`}
                  className="block pt-1 text-center text-xs font-medium text-charcoal-muted underline-offset-4 hover:text-forest hover:underline"
                >
                  Or build a multi-region route in Trip Planner →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Tour Packages */}
      <section className="border-t border-ivory-border bg-ivory-stone/45 py-16 sm:py-20">
        <div className="container-editorial">
          <span className="eyebrow">Crafted Itineraries</span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-forest sm:text-4xl">
            Journeys Featuring {destination.name}
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {fallbackTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} verifiedReviews={reviews} />
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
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
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-forest-deep/80 p-2 text-ivory hover:bg-forest"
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
        subjectTitle={`${destination.name}, ${destination.country}`}
        inquiryType="destination-inquiry"
        indicativePriceUSD={destination.startingPriceUSD}
        durationLabel={destination.suggestedDuration}
      />
    </>
  );
};

export default DestinationDetailsPage;
