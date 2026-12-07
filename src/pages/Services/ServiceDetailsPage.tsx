import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, MessageCircle } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { TourCard } from '../../components/cards/TourCard';
import { InquiryModal } from '../../components/forms/InquiryModal';
import { useReviews, useService, useServices, useSiteConfig, useTours } from '../../hooks/useQueries';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export const ServiceDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: service, isLoading } = useService(slug);
  const { data: allServices = [] } = useServices(false);
  const { data: tours = [] } = useTours();
  const { data: reviews = [] } = useReviews(false);
  const { data: siteConfig } = useSiteConfig();
  const [modalOpen, setModalOpen] = useState(false);

  const relatedTours = useMemo(() => {
    if (!service) return [];
    return tours
      .filter((tour) => {
        if (
          service.relatedPackageCategory &&
          (tour.packageCategories || []).includes(service.relatedPackageCategory)
        ) {
          return true;
        }
        if (service.scope === 'domestic') return tour.scope === 'domestic';
        if (service.scope === 'international') return tour.scope === 'international';
        return true;
      })
      .slice(0, 3);
  }, [service, tours]);

  const siblingServices = useMemo(
    () => allServices.filter((s) => s.slug !== slug).slice(0, 4),
    [allServices, slug]
  );

  if (isLoading) {
    return (
      <div className="container-editorial py-24 text-center text-sm text-charcoal-muted">
        Loading service details...
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container-editorial py-24 text-center">
        <h1 className="font-serif text-4xl text-forest">Service Not Found</h1>
        <p className="mt-2 text-sm text-charcoal-muted">
          Explore our complete directory of domestic and international travel services.
        </p>
        <Link to="/services" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to All Services
        </Link>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '919876543210',
    brandName: siteConfig?.brandName || 'MusafirWay',
    subject: `Service Consultation: ${service.title}`,
  });

  return (
    <>
      <SEOHead
        title={`${service.title} — Indian & International Travel Services`}
        description={service.shortDescription}
        canonicalPath={`/services/${service.slug}`}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ivory-border bg-forest text-ivory">
        <div className="container-editorial grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-7">
            <Breadcrumbs
              items={[
                { label: 'Services', href: '/services' },
                { label: service.title },
              ]}
              light
            />
            <span className="mt-5 inline-block rounded-sm bg-ivory/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-sand">
              {service.scope === 'domestic'
                ? 'Domestic India Service'
                : service.scope === 'international'
                ? 'International Service'
                : 'Domestic & International Service'}
            </span>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-ivory sm:text-5xl">
              {service.title}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory/85">
              {service.shortDescription}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-accent"
              >
                {service.ctaLabel || 'Enquire Now'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-ivory/35 bg-ivory/10 px-5 py-3 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-ivory/20"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-sm border border-ivory/15 shadow-elevated">
              <div className="aspect-[4/3]">
                <ResponsiveImage
                  imageKey={service.heroImage.key}
                  alt={service.heroImage.alt}
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="h-full w-full object-cover"
                />
              </div>
              {service.heroImage.caption && (
                <p className="bg-forest-deep/90 px-4 py-2.5 text-xs text-ivory/75">
                  {service.heroImage.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial grid gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <span className="eyebrow">Service Overview</span>
              <h2 className="heading-md mt-2 text-forest">What This Service Covers</h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                {service.fullDescription.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-serif text-2xl font-semibold text-forest">Key Benefits</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.keyBenefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 rounded-sm border border-ivory-border bg-ivory-paper p-4 text-xs leading-relaxed text-charcoal"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-serif text-2xl font-semibold text-forest">How It Works</h3>
              <div className="mt-4 space-y-3">
                {service.processSteps.map((step, index) => (
                  <div
                    key={step}
                    className="flex items-start gap-4 rounded-sm border border-ivory-border bg-ivory-paper p-4"
                  >
                    <span className="font-serif text-2xl font-semibold text-clay">
                      0{index + 1}
                    </span>
                    <p className="pt-1 text-sm text-charcoal">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                Ideal For
              </span>
              <div className="mt-3 flex flex-wrap gap-2">
                {service.idealFor.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-sm bg-ivory-stone px-3 py-1 text-xs font-medium text-forest"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-sm border border-ivory-border bg-ivory p-4 text-xs leading-relaxed text-charcoal-muted">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
                  <p>{service.availabilityNote}</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="btn-primary w-full justify-center"
                >
                  {service.ctaLabel || 'Enquire Now'}
                </button>
                <Link to="/trip-planner" className="btn-secondary w-full justify-center">
                  Open Bespoke Trip Planner
                </Link>
              </div>
            </div>

            {/* Other Services */}
            <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Explore Other Services
              </h3>
              <ul className="mt-3 divide-y divide-ivory-border text-sm">
                {siblingServices.map((item) => (
                  <li key={item.id} className="py-2.5">
                    <Link
                      to={`/services/${item.slug}`}
                      className="flex items-center justify-between text-charcoal hover:text-forest"
                    >
                      <span>{item.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-clay" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Sample Packages */}
      {relatedTours.length > 0 && (
        <section className="section-padding border-t border-ivory-border bg-ivory-paper">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="eyebrow">Sample Itineraries</span>
                <h2 className="heading-md mt-1 text-forest">
                  Featured Packages Related to {service.title}
                </h2>
              </div>
              <Link
                to={
                  service.relatedPackageCategory
                    ? `/tours?collection=${encodeURIComponent(service.relatedPackageCategory)}`
                    : '/tours'
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-clay"
              >
                Browse All Packages
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {relatedTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} verifiedReviews={reviews} />
              ))}
            </div>
          </div>
        </section>
      )}

      <InquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        subjectTitle={`Service Consultation: ${service.title}`}
        inquiryType="service-inquiry"
        customizedSummary={`Requested consultation for ${service.title}.`}
      />
    </>
  );
};

export default ServiceDetailsPage;
