import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, SlidersHorizontal } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { SectionHeading } from '../../components/common/SectionHeading';
import { ServiceCard } from '../../components/cards/ServiceCard';
import { InquiryModal } from '../../components/forms/InquiryModal';
import { useServices, useSiteConfig } from '../../hooks/useQueries';
import { TravelScope, TravelService } from '../../types/travel';

export const ServicesPage: React.FC = () => {
  const { data: services = [] } = useServices(false);
  const { data: siteConfig } = useSiteConfig();
  const [scopeFilter, setScopeFilter] = useState<'all' | TravelScope | 'both'>('all');
  const [activeInquiryService, setActiveInquiryService] = useState<TravelService | null>(null);

  const brandName = siteConfig?.brandName || 'MusafirWay';

  const filteredServices = useMemo(() => {
    if (scopeFilter === 'all') return services;
    if (scopeFilter === 'domestic') {
      return services.filter((s) => s.scope === 'domestic' || s.scope === 'both');
    }
    if (scopeFilter === 'international') {
      return services.filter((s) => s.scope === 'international' || s.scope === 'both');
    }
    return services;
  }, [services, scopeFilter]);

  return (
    <>
      <SEOHead
        title="Travel Services — Domestic, International, Honeymoon, Family & Custom Tours"
        description="Explore our 12 tailored travel services across India and international destinations—from domestic and overseas packages to customized holidays, family tours, honeymoons, corporate retreats, and spiritual journeys."
        canonicalPath="/services"
      />

      {/* Editorial Hero */}
      <section className="border-b border-ivory-border bg-forest py-16 text-ivory sm:py-20">
        <div className="container-editorial">
          <Breadcrumbs items={[{ label: 'Services' }]} light />
          <div className="mt-6 max-w-3xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory-sand">
              How We Assist Travelers
            </span>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-ivory sm:text-5xl lg:text-6xl">
              Thoughtful Travel Services for India &amp; Beyond
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ivory/80 sm:text-lg">
              Whether planning a family holiday in Kashmir or Kerala, an overwater honeymoon in the
              Maldives, a senior-friendly pilgrimage to Kashi, or an executive retreat, each
              service is structured around clarity, comfort, and personal consultation.
            </p>
          </div>
        </div>
      </section>

      {/* Transparent Editable Service Scope Notice */}
      <section className="border-b border-ivory-border bg-ivory-stone/60 py-4">
        <div className="container-editorial flex flex-col justify-between gap-3 text-xs text-charcoal-muted sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-clay sm:mt-0" />
            <span>
              <strong className="font-semibold text-forest">Configurable Service Portfolio:</strong>{' '}
              All 12 service modules below are inquiry-based and can be enabled, paused, or edited
              anytime in{' '}
              <Link to="/admin" className="font-medium text-forest underline hover:text-clay">
                Studio CMS (/admin)
              </Link>{' '}
              to reflect {brandName}&apos;s active operational offerings.
            </span>
          </p>

          <div className="flex shrink-0 items-center gap-1.5">
            <SlidersHorizontal className="mr-1 h-3.5 w-3.5 text-clay" />
            {(
              [
                { id: 'all', label: `All (${services.length})` },
                { id: 'domestic', label: 'India Focus' },
                { id: 'international', label: 'International Focus' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setScopeFilter(tab.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                  scopeFilter === tab.id
                    ? 'bg-forest text-ivory'
                    : 'border border-ivory-border bg-ivory-paper text-charcoal hover:border-forest/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 12 Services Grid */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="12 Dedicated Offerings"
            title="Comprehensive Support Across Every Travel Style"
            subtitle="Select any service to explore inclusions and planning workflow, or submit a direct consultation request."
          />

          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onEnquire={(selected) => setActiveInquiryService(selected)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How Inquiry-Based Planning Works */}
      <section className="section-padding border-t border-ivory-border bg-ivory-paper">
        <div className="container-editorial">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="eyebrow">Transparent Consultation Workflow</span>
              <h2 className="heading-lg mt-2 text-forest">
                Every Journey Begins with a Conversation—Never Automated Guesswork
              </h2>
              <p className="body-prose mt-4">
                Real travel involves seasonal road windows, flight connections, room orientations,
                and family preferences. Rather than showing fabricated instant inventory, our team
                reviews every request personally and prepares a written, itemized proposal.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/trip-planner" className="btn-primary">
                  Plan Your Trip
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/contact" className="btn-secondary">
                  Speak With Us
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
              {[
                {
                  step: '01',
                  title: 'Share Your Brief',
                  detail:
                    'Tell us whether you are exploring India, travelling abroad, or comparing both—along with approximate dates and group size.',
                },
                {
                  step: '02',
                  title: 'Tailored Proposal',
                  detail:
                    'Receive curated route options, handpicked stay recommendations, and clearly itemized indicative pricing.',
                },
                {
                  step: '03',
                  title: 'Refine & Confirm',
                  detail:
                    'Fine-tune night counts, room categories, and local experiences until every detail matches your expectations.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-sm border border-ivory-border bg-ivory p-6"
                >
                  <span className="font-serif text-3xl font-semibold text-clay">{item.step}</span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-forest">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <InquiryModal
        open={Boolean(activeInquiryService)}
        onClose={() => setActiveInquiryService(null)}
        subjectTitle={activeInquiryService ? `Service Inquiry: ${activeInquiryService.title}` : ''}
        inquiryType="service-inquiry"
        customizedSummary={
          activeInquiryService
            ? `Selected Service: ${activeInquiryService.title} (${
                activeInquiryService.scope === 'domestic'
                  ? 'Domestic India'
                  : activeInquiryService.scope === 'international'
                  ? 'International'
                  : 'India & International'
              })`
            : undefined
        }
      />
    </>
  );
};

export default ServicesPage;
