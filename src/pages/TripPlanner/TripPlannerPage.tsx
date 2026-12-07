import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  MessageCircle,
  Plus,
  Sparkles,
} from 'lucide-react';
import { tripPlannerSchema, TripPlannerFormValues } from '../../utils/validation';
import { useDestinations, useSiteConfig, useSubmitInquiry } from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { trackEvent } from '../../hooks/useAnalytics';
import { TravelInquiry } from '../../types/travel';

const SIGNATURE_DAY_MODULES = [
  'Dawn private garden or temple access',
  'Privately skippered coastal wooden yacht day',
  'Hands-on artisan studio workshop (ceramics / textiles)',
  'Naturalist-guided mountain ridge or fjord hike',
  'Vineyard cellar or single-estate tea tasting',
  'Dedicated unscheduled spa & sanctuary rest days',
];

export const TripPlannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const preselectedDest = searchParams.get('dest');
  const preselectedDays = Number(searchParams.get('days')) || 10;

  const { data: destinations = [] } = useDestinations();
  const { data: siteConfig } = useSiteConfig();
  const submitInquiry = useSubmitInquiry();
  const { currency, formatPrice } = usePreferences();

  const [selectedModules, setSelectedModules] = useState<string[]>([
    SIGNATURE_DAY_MODULES[0],
    SIGNATURE_DAY_MODULES[5],
  ]);
  const [submittedTrip, setSubmittedTrip] = useState<TravelInquiry | null>(null);

  const initialDestName = preselectedDest
    ? destinations.find((d) => d.slug === preselectedDest)?.name
    : undefined;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TripPlannerFormValues>({
    resolver: zodResolver(tripPlannerSchema),
    defaultValues: {
      destinations: initialDestName ? [initialDestName] : ['Kyoto & Seto Inland Sea'],
      travelWindow: '',
      durationDays: preselectedDays,
      travelersAdults: 2,
      travelersChildren: 0,
      budgetRange: `${formatPrice(4000)} – ${formatPrice(6000)} / traveler`,
      travelStyle: 'Cultural & Heritage',
      accommodationPreference: 'Luxury Sanctuary',
      pacePreference: 'Unhurried & Restorative',
      specialRequirements: '',
      fullName: '',
      email: '',
      phone: '',
      honeypot: '',
    },
  });

  const watchedDestinations = watch('destinations') || [];
  const watchedDays = watch('durationDays');

  const toggleDestination = (name: string) => {
    const exists = watchedDestinations.includes(name);
    const next = exists
      ? watchedDestinations.filter((item) => item !== name)
      : [...watchedDestinations, name];
    setValue('destinations', next, { shouldValidate: true });
  };

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const onSubmit = async (values: TripPlannerFormValues) => {
    const totalTravelers = values.travelersAdults + values.travelersChildren;
    const customBrief = [
      `Accommodation Style: ${values.accommodationPreference}`,
      `Pacing: ${values.pacePreference}`,
      `Travelers: ${values.travelersAdults} Adult(s), ${values.travelersChildren} Child(ren)`,
      selectedModules.length > 0 ? `Requested Day Modules: ${selectedModules.join('; ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const created = await submitInquiry.mutateAsync({
      type: 'custom-trip',
      fullName: values.fullName,
      email: values.email,
      phone: values.phone,
      destinationOrTour: values.destinations.join(' + '),
      preferredDates: values.travelWindow,
      travelers: totalTravelers,
      durationDays: values.durationDays,
      budgetRange: values.budgetRange,
      travelStyle: values.travelStyle,
      customizedNotes: customBrief,
      message: values.specialRequirements || 'Custom trip planner submission.',
      currency,
    });

    trackEvent('submit_custom_trip_planner', {
      destinationsCount: values.destinations.length,
      days: values.durationDays,
      currency,
    });

    setSubmittedTrip(created);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <SEOHead
        title="Bespoke Trip Planner — Design Your Private Journey"
        description="Share your destination preferences, travel dates, budget, pace, and favorite day experiences to receive a custom private travel proposal."
        canonicalPath="/trip-planner"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'Custom Trip Planner', href: '/trip-planner' }])}
      />

      <section className="border-b border-ivory-border bg-forest py-16 text-ivory sm:py-20">
        <div className="container-editorial">
          <Breadcrumbs light items={[{ label: 'Custom Trip Planner' }]} />
          <span className="eyebrow text-ivory-sand">
            <Sparkles className="h-3.5 w-3.5" />
            Tailor-Made Journey Brief
          </span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Design a Private Journey Around Your Rhythm
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ivory/80">
            Select one or more regions, calibrate your preferred pace and accommodation style, and
            choose the types of daily experiences you love most.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-editorial max-w-5xl">
          {submittedTrip ? (
            <div className="rounded-sm border border-ivory-border bg-ivory-paper p-8 shadow-editorial sm:p-12">
              <CheckCircle2 className="h-11 w-11 text-forest" />
              <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.18em] text-clay">
                Bespoke Dossier Created · Ref #{submittedTrip.referenceCode}
              </span>
              <h2 className="mt-1 font-serif text-4xl font-semibold text-forest">
                Your Custom Trip Brief Is Ready, {submittedTrip.fullName}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal-muted">
                Your tailored requirements for{' '}
                <strong className="text-forest">{submittedTrip.destinationOrTour}</strong> (
                {submittedTrip.durationDays} days) have been recorded in our session desk (viewable
                live in{' '}
                <Link to="/admin" className="font-semibold text-forest underline">
                  Studio CMS → Inquiries
                </Link>
                ). No automated payment is collected online—your specialist prepares a day-by-day
                draft first.
              </p>

              <div className="mt-6 rounded-sm border border-ivory-border bg-ivory p-5 text-xs leading-relaxed text-charcoal">
                <strong className="block font-semibold uppercase tracking-[0.14em] text-forest">
                  Summary of Your Brief
                </strong>
                <p className="mt-2">
                  <strong>Destinations:</strong> {submittedTrip.destinationOrTour} ·{' '}
                  <strong>Window:</strong> {submittedTrip.preferredDates} ·{' '}
                  <strong>Budget Tier:</strong> {submittedTrip.budgetRange}
                </p>
                {submittedTrip.customizedNotes && (
                  <p className="mt-2 whitespace-pre-line text-charcoal-muted">
                    {submittedTrip.customizedNotes}
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={buildWhatsAppUrl({
                    phone: siteConfig?.whatsappNumber || '15550192834',
                    brandName: siteConfig?.brandName || 'MusafirWay',
                    subject: `Custom Trip Brief (${submittedTrip.destinationOrTour})`,
                    duration: `${submittedTrip.durationDays} Days`,
                    travelers: submittedTrip.travelers,
                    dates: submittedTrip.preferredDates,
                    budget: submittedTrip.budgetRange,
                    extraNotes: submittedTrip.customizedNotes,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#1F5A3E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-forest"
                >
                  <MessageCircle className="h-4 w-4" />
                  Share This Brief via WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => setSubmittedTrip(null)}
                  className="btn-secondary text-xs uppercase tracking-[0.14em]"
                >
                  Create Another Brief
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-10 rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial sm:p-10"
            >
              <input type="text" className="hidden" tabIndex={-1} {...register('honeypot')} />

              {/* Step 1: Destinations */}
              <div>
                <span className="eyebrow">Step 01 / Where To</span>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-forest sm:text-3xl">
                  Select Destination(s) of Interest *
                </h2>
                <p className="mt-1 text-xs text-charcoal-muted">
                  Choose one destination or combine multiple regions.
                </p>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {destinations.map((dest) => {
                    const checked = watchedDestinations.includes(dest.name);
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => toggleDestination(dest.name)}
                        className={`flex items-center justify-between rounded-sm border px-3.5 py-3 text-left text-xs font-medium transition-all ${
                          checked
                            ? 'border-forest bg-forest text-ivory'
                            : 'border-ivory-border bg-ivory text-charcoal hover:border-forest/40'
                        }`}
                      >
                        <div>
                          <span className="block font-semibold">{dest.name}</span>
                          <span
                            className={`text-[10px] ${
                              checked ? 'text-ivory/75' : 'text-charcoal-subtle'
                            }`}
                          >
                            {dest.country}
                          </span>
                        </div>
                        {checked && <Check className="h-4 w-4 shrink-0 text-ivory-sand" />}
                      </button>
                    );
                  })}
                </div>
                {errors.destinations && (
                  <p className="mt-2 text-xs text-red-700">{errors.destinations.message}</p>
                )}
              </div>

              {/* Step 2: Timing, Duration, Travelers & Budget */}
              <div className="border-t border-ivory-border pt-8">
                <span className="eyebrow">Step 02 / Dates, Scale &amp; Budget</span>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-forest sm:text-3xl">
                  Timing &amp; Party Details
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="tp-window"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Preferred Travel Dates or Season *
                    </label>
                    <input
                      id="tp-window"
                      type="text"
                      placeholder="e.g., Late September 2027 or Flexible Autumn"
                      className="input-editorial"
                      {...register('travelWindow')}
                    />
                    {errors.travelWindow && (
                      <p className="mt-1 text-xs text-red-700">{errors.travelWindow.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="tp-adults"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Adult Travelers *
                    </label>
                    <input
                      id="tp-adults"
                      type="number"
                      min={1}
                      max={20}
                      className="input-editorial"
                      {...register('travelersAdults')}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tp-children"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Children (Under 16)
                    </label>
                    <input
                      id="tp-children"
                      type="number"
                      min={0}
                      max={12}
                      className="input-editorial"
                      {...register('travelersChildren')}
                    />
                  </div>
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-forest">
                      <label htmlFor="tp-duration">Trip Duration *</label>
                      <span className="font-serif text-lg font-semibold text-clay">
                        {watchedDays} Days
                      </span>
                    </div>
                    <input
                      id="tp-duration"
                      type="range"
                      min={4}
                      max={28}
                      step={1}
                      className="h-2.5 w-full cursor-pointer appearance-none rounded-sm bg-ivory-stone accent-forest"
                      {...register('durationDays')}
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-charcoal-subtle">
                      <span>4 days</span>
                      <span>14 days</span>
                      <span>28 days</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="tp-budget"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Indicative Per-Traveler Budget ({currency}) *
                    </label>
                    <select id="tp-budget" className="input-editorial" {...register('budgetRange')}>
                      <option value={`${formatPrice(2800)} – ${formatPrice(4000)} / traveler`}>
                        {formatPrice(2800)} – {formatPrice(4000)} / traveler (Boutique Essential)
                      </option>
                      <option value={`${formatPrice(4000)} – ${formatPrice(6000)} / traveler`}>
                        {formatPrice(4000)} – {formatPrice(6000)} / traveler (Signature Sanctuary)
                      </option>
                      <option value={`${formatPrice(6000)} – ${formatPrice(9500)} / traveler`}>
                        {formatPrice(6000)} – {formatPrice(9500)} / traveler (Premier Private)
                      </option>
                      <option value={`${formatPrice(9500)}+ / traveler`}>
                        {formatPrice(9500)}+ / traveler (Ultra-Private Villa &amp; Charter)
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 3: Travel Style & Day Modules */}
              <div className="border-t border-ivory-border pt-8">
                <span className="eyebrow">Step 03 / Style &amp; Interactive Day Modules</span>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-forest sm:text-3xl">
                  How Do You Love to Travel?
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="tp-style"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Primary Travel Style *
                    </label>
                    <select id="tp-style" className="input-editorial" {...register('travelStyle')}>
                      <option value="Cultural & Heritage">Cultural &amp; Heritage</option>
                      <option value="Mountain & Alpine">Mountain &amp; Alpine</option>
                      <option value="Coastal & Islands">Coastal &amp; Islands</option>
                      <option value="Wilderness & Expedition">Wilderness &amp; Expedition</option>
                      <option value="Luxury Sanctuary">Luxury Sanctuary</option>
                      <option value="Culinary & Craft">Culinary &amp; Craft</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tp-accomm"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Accommodation Character *
                    </label>
                    <select
                      id="tp-accomm"
                      className="input-editorial"
                      {...register('accommodationPreference')}
                    >
                      <option value="Luxury Sanctuary">Luxury Sanctuaries &amp; Eco-Lodges</option>
                      <option value="Boutique Heritage">Intimate Riads, Ryokans &amp; Heritage</option>
                      <option value="Private Villas & Lodges">Private Villas &amp; Standalone Suites</option>
                      <option value="Mix of Authentic & Luxury">Balanced Mix of Authentic &amp; Luxury</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="tp-pace"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Preferred Daily Pace *
                    </label>
                    <select id="tp-pace" className="input-editorial" {...register('pacePreference')}>
                      <option value="Unhurried & Restorative">Unhurried &amp; Restorative</option>
                      <option value="Balanced Discovery">Balanced Discovery</option>
                      <option value="Active & Immersive">Active &amp; Trail-Focused</option>
                    </select>
                  </div>
                </div>

                {/* Interactive Day Module Selector */}
                <div className="mt-6">
                  <span className="mb-2 block text-xs font-medium text-forest">
                    Weave These Signature Day Elements Into My Draft Itinerary:
                  </span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {SIGNATURE_DAY_MODULES.map((mod) => {
                      const active = selectedModules.includes(mod);
                      return (
                        <button
                          key={mod}
                          type="button"
                          onClick={() => toggleModule(mod)}
                          className={`flex items-center justify-between rounded-sm border px-3.5 py-2.5 text-left text-xs transition-colors ${
                            active
                              ? 'border-forest bg-forest/10 font-semibold text-forest'
                              : 'border-ivory-border bg-ivory text-charcoal-muted hover:border-forest/35'
                          }`}
                        >
                          <span>{mod}</span>
                          {active ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-forest" />
                          ) : (
                            <Plus className="h-3.5 w-3.5 shrink-0 text-clay" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="tp-special"
                    className="mb-1.5 block text-xs font-medium text-forest"
                  >
                    Special Celebrations, Dietary Notes, or Must-See Places
                  </label>
                  <textarea
                    id="tp-special"
                    rows={3}
                    placeholder="Anniversary celebration, dietary requirements, mobility notes, or specific lodges..."
                    className="input-editorial"
                    {...register('specialRequirements')}
                  />
                </div>
              </div>

              {/* Step 4: Contact Details */}
              <div className="border-t border-ivory-border pt-8">
                <span className="eyebrow">Step 04 / Your Details</span>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-forest sm:text-3xl">
                  Where Should We Send Your Draft Proposal?
                </h2>

                <div className="mt-5 grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="tp-name"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Full Name *
                    </label>
                    <input
                      id="tp-name"
                      type="text"
                      placeholder="Julian Mercer"
                      className="input-editorial"
                      {...register('fullName')}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-700">{errors.fullName.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="tp-email"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Email Address *
                    </label>
                    <input
                      id="tp-email"
                      type="email"
                      placeholder="julian@example.com"
                      className="input-editorial"
                      {...register('email')}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="tp-phone"
                      className="mb-1.5 block text-xs font-medium text-forest"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="tp-phone"
                      type="tel"
                      placeholder="+44 20 7946 0912"
                      className="input-editorial"
                      {...register('phone')}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700">{errors.phone.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-ivory-border pt-6 sm:flex-row sm:items-center">
                <p className="flex items-center gap-2 text-xs text-charcoal-subtle">
                  <Compass className="h-4 w-4 shrink-0 text-clay" />
                  Complimentary initial consultation · Zero obligation · Privacy-first handling
                </p>

                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Building Dossier...
                    </>
                  ) : (
                    'Submit My Trip Brief'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
};

export default TripPlannerPage;
