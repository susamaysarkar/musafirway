import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Compass,
  Feather,
  Globe2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  useBlogs,
  useDestinations,
  useFaqs,
  useReviews,
  useServices,
  useSiteConfig,
  useTours,
} from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { getSiteOrigin, SEOHead } from '../../components/common/SEOHead';
import { SectionHeading } from '../../components/common/SectionHeading';
import { DestinationCard } from '../../components/cards/DestinationCard';
import { TourCard } from '../../components/cards/TourCard';
import { ServiceCard } from '../../components/cards/ServiceCard';
import { ReviewCard } from '../../components/cards/ReviewCard';
import { SmartDestinationFinder } from '../../components/sections/SmartDestinationFinder';
import { ReviewSubmissionModal } from '../../components/forms/ReviewSubmissionModal';
import { InquiryModal } from '../../components/forms/InquiryModal';
import { fadeUpVariant, staggerContainerVariant } from '../../animations/variants';
import { TravelService, TravelStyle } from '../../types/travel';

const EXPERIENCE_CATEGORIES: {
  style: TravelStyle;
  title: string;
  description: string;
  imageKey: string;
}[] = [
  {
    style: 'Family & Honeymoon',
    title: 'Family & Honeymoon Escapes',
    description: 'Overwater Maldivian lagoons, Kashmir houseboats, and multi-generational ease.',
    imageKey: 'maldives-water',
  },
  {
    style: 'Cultural & Heritage',
    title: 'Palaces, Temples & Living Craft',
    description: 'Rajput havelis, Hampi monoliths, Kyoto Zen sub-temples, and artisan studios.',
    imageKey: 'rajasthan-palace',
  },
  {
    style: 'Mountain & Alpine',
    title: 'Himalayan & Alpine Passes',
    description: 'Ladakh gompas, Darjeeling tea ridges, Swiss panoramic trains, and the Dolomites.',
    imageKey: 'kashmir-peaks',
  },
  {
    style: 'Coastal & Islands',
    title: 'Backwaters, Reefs & Shores',
    description: 'Kerala kettuvallams, Andaman white sands, Bali cliffs, and Amalfi yacht coves.',
    imageKey: 'kerala-backwaters',
  },
  {
    style: 'Spiritual & Pilgrimage',
    title: 'Sacred Ghats & Sanctuaries',
    description: 'Dawn rowboats in Varanasi, Rishikesh retreats, Ujjain, Puri, and Bhutan.',
    imageKey: 'varanasi-ghats',
  },
  {
    style: 'Wilderness & Expedition',
    title: 'Safaris & Living Landscapes',
    description: 'Kaziranga rhinos, Gir lions, Meghalaya root bridges, and Patagonian glaciers.',
    imageKey: 'india-safari',
  },
];

const REGIONAL_EXPLORER_CARDS = [
  {
    label: 'North India',
    meta: '16 Destinations · Kashmir, Ladakh, Himachal, Rajasthan, Agra & Kashi',
    href: '/destinations?scope=domestic&indiaRegion=North+India',
    imageKey: 'kashmir-dal',
  },
  {
    label: 'South India',
    meta: '11 Destinations · Kerala, Munnar, Coorg, Ooty, Hampi & Goa',
    href: '/destinations?scope=domestic&indiaRegion=South+India',
    imageKey: 'kerala-backwaters',
  },
  {
    label: 'East & Northeast India',
    meta: '12 Destinations · Darjeeling, Sikkim, Meghalaya, Tawang & Andaman',
    href: '/destinations?scope=domestic&indiaRegion=East+%26+Northeast+India',
    imageKey: 'darjeeling-tea',
  },
  {
    label: 'West & Central India',
    meta: '9 Destinations · Rann of Kutch, Gir, Lonavala, Khajuraho & Ujjain',
    href: '/destinations?scope=domestic&indiaRegion=West+%26+Central+India',
    imageKey: 'rajasthan-arch',
  },
  {
    label: 'Southeast, South & East Asia',
    meta: 'Thailand, Bali, Singapore, Vietnam, Maldives, Sri Lanka, Bhutan & Japan',
    href: '/destinations?scope=international&region=Asia',
    imageKey: 'bali',
  },
  {
    label: 'Middle East, Europe & Beyond',
    meta: 'Dubai, Abu Dhabi, Switzerland, France, Italy, UK, Morocco & Australia',
    href: '/destinations?scope=international',
    imageKey: 'dubai-singapore',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { language, t } = usePreferences();

  const { data: siteConfig } = useSiteConfig();
  const { data: destinations = [] } = useDestinations();
  const { data: tours = [] } = useTours();
  const { data: services = [] } = useServices(false);
  const { data: blogs = [] } = useBlogs();
  const { data: reviews = [] } = useReviews(false);
  const { data: faqs = [] } = useFaqs();

  // Quick Hero Search Bar State
  const [quickScope, setQuickScope] = useState<'all' | 'domestic' | 'international'>('all');
  const [quickDest, setQuickDest] = useState('');
  const [quickStyle, setQuickStyle] = useState('');
  const [quickDuration, setQuickDuration] = useState('');

  // Home FAQ Accordion & Modals
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-booking-1');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [activeServiceInquiry, setActiveServiceInquiry] = useState<TravelService | null>(null);

  const popularIndianDestinations = useMemo(
    () => destinations.filter((d) => d.scope === 'domestic' && d.featured).slice(0, 6),
    [destinations]
  );

  const trendingInternationalDestinations = useMemo(
    () => destinations.filter((d) => d.scope === 'international' && d.featured).slice(0, 6),
    [destinations]
  );

  const domesticTours = useMemo(
    () => tours.filter((tr) => tr.scope === 'domestic').slice(0, 3),
    [tours]
  );

  const internationalTours = useMemo(
    () => tours.filter((tr) => tr.scope === 'international').slice(0, 3),
    [tours]
  );

  const featuredServices = useMemo(
    () => services.filter((s) => s.featured).slice(0, 6),
    [services]
  );

  const quickSearchDestinations = useMemo(
    () =>
      quickScope === 'all'
        ? destinations
        : destinations.filter((d) => d.scope === quickScope),
    [destinations, quickScope]
  );

  const homeFaqs = faqs.filter((f) => f.featuredOnHome);
  const leadPost = blogs[0];
  const sidePosts = blogs.slice(1, 4);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickScope === 'domestic') params.set('collection', 'Domestic Tour Packages');
    if (quickScope === 'international') params.set('collection', 'International Tour Packages');
    if (quickDest) params.set('q', quickDest);
    if (quickStyle) params.set('style', quickStyle);
    if (quickDuration) params.set('duration', quickDuration);
    navigate(`/tours?${params.toString()}`);
  };

  const heroHeadline =
    language === 'en'
      ? siteConfig?.heroHeadline || t.hero.headline
      : t.hero.headline;
  const heroSubheadline =
    language === 'en'
      ? siteConfig?.heroSubheadline || t.hero.subheadline
      : t.hero.subheadline;

  const agencyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: siteConfig?.brandName || 'MusafirWay',
    slogan: siteConfig?.brandTagline || 'Every Journey Has a Story.',
    description:
      'MusafirWay — Every Journey Has a Story. Indian and International tour and travel studio crafting customized domestic, overseas, family, honeymoon, and heritage holidays.',
    url: `${getSiteOrigin()}/`,
  };

  return (
    <>
      <SEOHead
        title="MusafirWay — Every Journey Has a Story. | Indian & International Tour Packages"
        description="MusafirWay — Every Journey Has a Story. Explore curated Domestic Indian Tour Packages across Kashmir, Kerala, Rajasthan, Andaman & Northeast India alongside International Tours to Dubai, Maldives, Bali, Singapore, Japan & Europe."
        canonicalPath="/"
        jsonLd={agencyJsonLd}
      />

      {/* 1. IMMERSIVE HERO SECTION */}
      <section className="relative overflow-hidden bg-forest-deep text-ivory">
        <div className="absolute inset-0">
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.6, ease: 'easeOut' }}
            className="h-full w-full"
          >
            <ResponsiveImage
              imageKey="dolomites"
              alt="Golden morning light illuminating mountain peaks above an emerald valley"
              sizes="100vw"
              priority
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/85 via-forest-deep/55 to-forest-deep/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-transparent to-forest-deep/25" />
        </div>

        <div className="container-editorial relative z-10 pb-20 pt-18 sm:pb-24 sm:pt-24 lg:pt-28">
          <motion.div
            initial={prefersReducedMotion ? false : 'hidden'}
            animate="visible"
            variants={staggerContainerVariant}
            className="max-w-3xl"
          >
            <motion.span
              variants={fadeUpVariant}
              className="inline-flex items-center gap-2 rounded-sm border border-ivory/25 bg-forest-deep/45 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory-sand backdrop-blur-[2px]"
            >
              <Compass className="h-3.5 w-3.5 text-clay" />
              {t.hero.eyebrow}
            </motion.span>

            <motion.h1
              variants={fadeUpVariant}
              className="mt-6 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-ivory sm:text-6xl lg:text-[4.15rem]"
            >
              {heroHeadline}
            </motion.h1>

            <motion.p
              variants={fadeUpVariant}
              className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg"
            >
              {heroSubheadline}
            </motion.p>

            <motion.div
              variants={fadeUpVariant}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to="/destinations?scope=domestic"
                className="inline-flex items-center gap-2 rounded-sm bg-ivory px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-forest transition-colors hover:bg-ivory-stone"
              >
                Explore India
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/destinations?scope=international"
                className="inline-flex items-center gap-2 rounded-sm bg-clay px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-ivory transition-colors hover:bg-clay-hover"
              >
                Explore International
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/trip-planner"
                className="btn-light px-6 py-3.5 text-xs uppercase tracking-[0.15em]"
              >
                {t.hero.planCta}
              </Link>
            </motion.div>
          </motion.div>

          {/* HERO DESTINATION & PACKAGE SEARCH BAR */}
          <motion.form
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            onSubmit={handleQuickSearch}
            aria-label="Quick journey search"
            className="mt-12 rounded-sm border border-ivory/20 bg-ivory-paper p-4 text-charcoal shadow-elevated sm:p-5"
          >
            <div className="grid gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-2">
                <label
                  htmlFor="hero-scope"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal-subtle"
                >
                  Travel Scope
                </label>
                <select
                  id="hero-scope"
                  value={quickScope}
                  onChange={(e) => {
                    setQuickScope(e.target.value as 'all' | 'domestic' | 'international');
                    setQuickDest('');
                  }}
                  className="input-editorial"
                >
                  <option value="all">India &amp; Global</option>
                  <option value="domestic">India (Domestic)</option>
                  <option value="international">International</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="hero-dest"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal-subtle"
                >
                  {t.hero.searchDestination}
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-clay" />
                  <select
                    id="hero-dest"
                    value={quickDest}
                    onChange={(e) => setQuickDest(e.target.value)}
                    className="input-editorial pl-10"
                  >
                    <option value="">All Destinations ({quickSearchDestinations.length})</option>
                    {quickSearchDestinations.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.country})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="hero-style"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal-subtle"
                >
                  {t.hero.searchStyle}
                </label>
                <select
                  id="hero-style"
                  value={quickStyle}
                  onChange={(e) => setQuickStyle(e.target.value)}
                  className="input-editorial"
                >
                  <option value="">{t.common.allStyles}</option>
                  <option value="Family & Honeymoon">Family &amp; Honeymoon</option>
                  <option value="Cultural & Heritage">Cultural &amp; Heritage</option>
                  <option value="Mountain & Alpine">Mountain &amp; Alpine</option>
                  <option value="Coastal & Islands">Coastal &amp; Islands</option>
                  <option value="Spiritual & Pilgrimage">Spiritual &amp; Pilgrimage</option>
                  <option value="Wilderness & Expedition">Wilderness &amp; Safari</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="hero-duration"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal-subtle"
                >
                  {t.hero.searchDuration}
                </label>
                <select
                  id="hero-duration"
                  value={quickDuration}
                  onChange={(e) => setQuickDuration(e.target.value)}
                  className="input-editorial"
                >
                  <option value="">{t.common.anyDuration}</option>
                  <option value="weekend">Weekend (2–4 Days)</option>
                  <option value="short">5 – 7 Days</option>
                  <option value="medium">8 – 10 Days</option>
                  <option value="long">11+ Days</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button type="submit" className="btn-primary w-full py-3">
                  <Search className="h-4 w-4" />
                  <span>{t.hero.searchButton}</span>
                </button>
              </div>
            </div>
          </motion.form>
        </div>
      </section>

      {/* 2. EXPLORE INDIA & EXPLORE INTERNATIONAL DUAL GATEWAY */}
      <section className="border-b border-ivory-border bg-ivory-paper py-16 sm:py-20">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="01 / Two Worlds, One Seamless Standard"
            title="Explore Within India & Across the Globe"
            subtitle="Whether discovering Himalayan monasteries and Kerala backwaters closer to home or crossing oceans to Japan, Dubai, Maldives, and Switzerland."
          />

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Explore India Card */}
            <div className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-sm border border-ivory-border bg-forest-deep p-7 text-ivory sm:p-9">
              <div className="absolute inset-0">
                <ResponsiveImage
                  imageKey="kashmir-dal"
                  alt="Morning shikara and cedar houseboat on Dal Lake in Kashmir, India"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/45 to-forest-deep/15" />
              </div>
              <div className="relative z-10">
                <span className="inline-block rounded-sm bg-clay px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory">
                  Domestic Tours · 48 Indian Destinations
                </span>
                <h3 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
                  Explore India
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-ivory/85">
                  North India’s Himalayan valleys &amp; Rajput palaces, South India’s spice hills &amp;
                  backwaters, Northeast living root bridges, Andaman coral reefs, and Rann of Kutch.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/destinations?scope=domestic"
                    className="inline-flex items-center gap-1.5 rounded-sm bg-ivory px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:bg-ivory-stone"
                  >
                    Browse 48 Indian Destinations
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/tours?collection=Domestic+Tour+Packages"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-ivory/35 bg-forest-deep/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-ivory/15"
                  >
                    View Domestic Packages
                  </Link>
                </div>
              </div>
            </div>

            {/* Explore International Card */}
            <div className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-sm border border-ivory-border bg-forest-deep p-7 text-ivory sm:p-9">
              <div className="absolute inset-0">
                <ResponsiveImage
                  imageKey="amalfi"
                  alt="Cliffside villas and wooden yacht along the Italian Mediterranean coast"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/45 to-forest-deep/15" />
              </div>
              <div className="relative z-10">
                <span className="inline-block rounded-sm bg-ivory/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-sm">
                  International Tours · 23 Global Destinations
                </span>
                <h3 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">
                  Explore International
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-ivory/85">
                  Short-haul escapes to Dubai, Maldives, Thailand, Bali, Singapore, Vietnam, Sri Lanka
                  &amp; Bhutan—and signature journeys across Japan, Switzerland, France, Italy, UK &amp;
                  Australia.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to="/destinations?scope=international"
                    className="inline-flex items-center gap-1.5 rounded-sm bg-ivory px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:bg-ivory-stone"
                  >
                    Browse 23 Global Destinations
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/tours?collection=International+Tour+Packages"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-ivory/35 bg-forest-deep/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-ivory/15"
                  >
                    View International Packages
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. POPULAR INDIAN DESTINATIONS */}
      <section className="py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="02 / Popular Indian Destinations"
            title="Timeless Landscapes & Heritage Within India"
            subtitle="Handpicked highlights from our 48-destination Indian atlas—spanning Kashmir, Rajasthan, Kerala, Darjeeling, Meghalaya, and the Andaman Islands."
            action={
              <Link
                to="/destinations?scope=domestic"
                className="btn-secondary text-xs uppercase tracking-[0.14em]"
              >
                Explore All 48 Indian Places
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {popularIndianDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRENDING INTERNATIONAL DESTINATIONS */}
      <section className="border-t border-ivory-border bg-ivory-paper py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="03 / Trending International Destinations"
            title="Most-Requested Overseas Holidays"
            subtitle="From effortless 4-hour flights into Dubai, Maldives, Thailand, and Singapore to iconic European alpine railways and Japanese Zen gardens."
            action={
              <Link
                to="/destinations?scope=international"
                className="btn-secondary text-xs uppercase tracking-[0.14em]"
              >
                Explore All International
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {trendingInternationalDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRAVEL BY REGION */}
      <section className="border-t border-ivory-border bg-ivory py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="04 / Travel by Region"
            title="Navigate by Indian Zone or Global Region"
            subtitle="Select a regional corridor to compare seasonal weather windows, flight/road connections, and curated places."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REGIONAL_EXPLORER_CARDS.map((card) => (
              <Link
                key={card.label}
                to={card.href}
                className="group relative flex min-h-[210px] flex-col justify-end overflow-hidden rounded-sm border border-ivory-border bg-forest-deep p-6 text-ivory"
              >
                <div className="absolute inset-0">
                  <ResponsiveImage
                    imageKey={card.imageKey}
                    alt={card.label}
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/45 to-transparent" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-serif text-2xl font-semibold text-ivory group-hover:text-ivory-sand">
                      {card.label}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-clay transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1 text-xs text-ivory/80">{card.meta}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. DOMESTIC TOUR PACKAGES & INTERNATIONAL TOUR PACKAGES */}
      <section className="border-t border-ivory-border bg-ivory-paper py-20 sm:py-24">
        <div className="container-editorial space-y-16">
          {/* Domestic Tour Packages Block */}
          <div>
            <SectionHeading
              eyebrow="05 / Domestic Tour Packages"
              title="Curated Holiday Packages Across India"
              subtitle="Sample itineraries with dedicated private vehicles, vetted heritage or mountain stays, and transparent indicative tariffs."
              action={
                <Link
                  to="/tours?collection=Domestic+Tour+Packages"
                  className="btn-secondary text-xs uppercase tracking-[0.14em]"
                >
                  All Domestic Packages
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {domesticTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} verifiedReviews={reviews} />
              ))}
            </div>
          </div>

          {/* International Tour Packages Block */}
          <div className="border-t border-ivory-border pt-16">
            <SectionHeading
              eyebrow="06 / International Tour Packages"
              title="Crafted International Holiday Blueprints"
              subtitle="From Maldives pool villas and Dubai family escapes to Swiss panoramic rail journeys and Japanese craft immersions."
              action={
                <Link
                  to="/tours?collection=International+Tour+Packages"
                  className="btn-secondary text-xs uppercase tracking-[0.14em]"
                >
                  All International Packages
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {internationalTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} verifiedReviews={reviews} />
              ))}
            </div>

            {/* Quick Collection Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-ivory-border pt-6">
              <span className="mr-2 text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                Browse by Collection:
              </span>
              {[
                'Family Packages',
                'Honeymoon Packages',
                'Adventure Packages',
                'Weekend Getaways',
                'Group Tours',
                'Customized Packages',
              ].map((col) => (
                <Link
                  key={col}
                  to={`/tours?collection=${encodeURIComponent(col)}`}
                  className="rounded-sm border border-ivory-border bg-ivory px-3.5 py-1.5 text-xs font-medium text-forest transition-colors hover:border-forest hover:bg-forest hover:text-ivory"
                >
                  {col}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. SMART DESTINATION FINDER */}
      <section className="border-y border-ivory-border bg-ivory-stone/55 py-20">
        <div className="container-editorial">
          <SmartDestinationFinder compact={false} />
        </div>
      </section>

      {/* 8. FEATURED TRAVEL SERVICES */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="07 / Featured Travel Services"
            title="Tailored Support for Every Way You Travel"
            subtitle="Explore six of our core offerings below, or view all 12 configurable travel services—including Corporate Travel, Spiritual Tours, and Hotel/Transport Assistance."
            action={
              <Link to="/services" className="btn-secondary text-xs uppercase tracking-[0.14em]">
                View All 12 Services
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((srv) => (
              <ServiceCard
                key={srv.id}
                service={srv}
                compact
                onEnquire={(selected) => setActiveServiceInquiry(selected)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 9. TRAVEL BY EXPERIENCE + WHY TRAVEL WITH US */}
      <section className="bg-forest py-20 text-ivory sm:py-24">
        <div className="container-editorial">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <span className="eyebrow text-ivory-sand">08 / Why Travel With Us</span>
              <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.65rem]">
                Thoughtful Planning Across India &amp; Around the World
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ivory/80 sm:text-base">
                Great travel isn’t about squeezing ten cities into six days—it’s knowing when Dal
                Lake wakes at dawn, how to acclimatize gently in Ladakh, and which Swiss rail pass
                keeps family travel effortless.
              </p>

              <div className="mt-8 space-y-6 border-t border-ivory/15 pt-8">
                <div className="flex gap-4">
                  <Feather className="mt-1 h-5 w-5 shrink-0 text-clay" />
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ivory">
                      Customized Around Your Pace &amp; Family
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                      Every route adapts to senior parents, young kids, newlyweds, or active friend
                      groups—with clear dietary and hotel guidance.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-clay" />
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ivory">
                      Transparent Indicative Pricing
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                      Written inclusions, honest seasonal advice, and zero forced tourist-trap
                      shopping stops.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Globe2 className="mt-1 h-5 w-5 shrink-0 text-clay" />
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ivory">
                      End-to-End Ground Coordination
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ivory/75">
                      Dedicated private vehicles across India, high-speed island ferries, visa
                      checklists, and responsive WhatsApp support.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* TRAVEL BY EXPERIENCE GRID */}
            <div className="lg:col-span-7">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ivory-sand">
                  Travel by Experience
                </span>
                <Link
                  to="/tours"
                  className="text-xs font-medium text-ivory/80 underline-offset-4 hover:text-ivory hover:underline"
                >
                  Filter all packages →
                </Link>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {EXPERIENCE_CATEGORIES.map((exp) => (
                  <Link
                    key={exp.style}
                    to={`/destinations?style=${encodeURIComponent(exp.style)}`}
                    className="group relative overflow-hidden rounded-sm border border-ivory/15 bg-forest-deep p-5 transition-all duration-300 hover:border-ivory/45"
                  >
                    <div className="mb-4 aspect-[16/9] overflow-hidden rounded-sm bg-forest-muted">
                      <ResponsiveImage
                        imageKey={exp.imageKey}
                        alt={exp.title}
                        sizes="(max-width: 640px) 100vw, 320px"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-xl font-semibold text-ivory group-hover:text-ivory-sand">
                        {exp.title}
                      </h3>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-clay transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/70">
                      {exp.description}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* PLATFORM SCOPE STRIP */}
          <div className="mt-16 grid gap-6 border-t border-ivory/15 pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {(siteConfig?.stats || []).map((stat) => (
              <div key={stat.label} className="border-l border-clay/60 pl-5">
                <span className="block font-serif text-4xl font-semibold tabular-nums text-ivory">
                  {stat.value}
                </span>
                <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.15em] text-ivory-sand">
                  {stat.label}
                </span>
                <p className="mt-1 text-xs leading-relaxed text-ivory/65">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. VERIFIED CUSTOMER REVIEWS */}
      <section className="py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="09 / Verified Guest Reflections"
            title="Booking-Verified Traveler Experiences"
            subtitle="Published reflections require a booking dossier reference and pass moderation. Sample seed entries are transparently badged and toggleable in Studio CMS."
            action={
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="btn-secondary text-xs uppercase tracking-[0.14em]"
              >
                <Sparkles className="h-3.5 w-3.5 text-clay" />
                Submit Verified Review
              </button>
            }
          />

          {reviews.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {reviews.slice(0, 3).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-sm border border-ivory-border bg-ivory-paper p-8 text-center text-sm text-charcoal-muted">
              Sample seed reviews are currently hidden via Studio CMS. Connect your booking API or
              submit a verified review (`MW-2026`) and approve it in{' '}
              <Link to="/admin" className="font-semibold text-forest underline">
                Studio CMS
              </Link>
              .
            </div>
          )}
        </div>
      </section>

      {/* 11. TRAVEL JOURNAL */}
      <section className="border-t border-ivory-border bg-ivory-paper py-20 sm:py-24">
        <div className="container-editorial">
          <SectionHeading
            eyebrow="10 / The Travel Journal"
            title="Field Notes, Seasonal Timing & Cultural Essays"
            subtitle="Practical guidance written by regional specialists—from shoulder-season Mediterranean coasts to altitude pacing in Ladakh."
            action={
              <Link to="/journal" className="btn-secondary text-xs uppercase tracking-[0.14em]">
                Read All Essays
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />

          {leadPost && (
            <div className="mt-12 grid gap-8 lg:grid-cols-12">
              <article className="group flex flex-col justify-between overflow-hidden rounded-sm border border-ivory-border bg-ivory lg:col-span-7">
                <Link
                  to={`/journal/${leadPost.slug}`}
                  className="block aspect-[16/10] overflow-hidden bg-ivory-stone"
                >
                  <ResponsiveImage
                    imageKey={leadPost.coverImage.key}
                    alt={leadPost.coverImage.alt}
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-7 sm:p-8">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">
                    {leadPost.category} · {leadPost.readingTimeMinutes} min read
                  </span>
                  <h3 className="mt-2 font-serif text-3xl font-semibold leading-snug text-forest group-hover:text-clay">
                    <Link to={`/journal/${leadPost.slug}`}>{leadPost.title}</Link>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
                    {leadPost.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-ivory-border pt-4 text-xs text-charcoal-subtle">
                    <span>
                      By <strong className="text-forest">{leadPost.author.name}</strong>,{' '}
                      {leadPost.author.role}
                    </span>
                    <Link
                      to={`/journal/${leadPost.slug}`}
                      className="font-semibold uppercase tracking-[0.14em] text-forest group-hover:text-clay"
                    >
                      Read Essay →
                    </Link>
                  </div>
                </div>
              </article>

              <div className="flex flex-col justify-between gap-5 lg:col-span-5">
                {sidePosts.map((post) => (
                  <article
                    key={post.id}
                    className="group rounded-sm border border-ivory-border bg-ivory p-6 transition-colors hover:border-forest/35"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay">
                      {post.category} · {post.readingTimeMinutes} min read
                    </span>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-forest group-hover:text-clay">
                      <Link to={`/journal/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-charcoal-muted">
                      {post.excerpt}
                    </p>
                    <Link
                      to={`/journal/${post.slug}`}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-forest group-hover:text-clay"
                    >
                      Continue Reading
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 12. HOME FAQ ACCORDION */}
      <section className="border-t border-ivory-border py-20 sm:py-24">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="eyebrow">11 / Planning Clarity</span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
              Clear answers on how domestic and international customization, indicative tariffs, and
              on-trip support work from initial inquiry to return home.
            </p>
            <Link to="/faq" className="btn-secondary mt-6 text-xs uppercase tracking-[0.14em]">
              Browse All FAQ Categories
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {homeFaqs.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-sm border border-ivory-border bg-ivory-paper"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqId(open ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="font-serif text-xl font-semibold text-forest">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-clay transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-ivory-border px-6 pb-5 pt-3 text-sm leading-relaxed text-charcoal-muted">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. STRONG "PLAN YOUR TRIP" CTA */}
      <section className="relative overflow-hidden bg-forest py-20 text-ivory sm:py-24">
        <div className="container-editorial relative z-10 text-center">
          <span className="eyebrow text-ivory-sand">Plan Your Trip</span>
          <h2 className="mx-auto mt-3 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Ready to Plan an Indian Escape or International Holiday?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory/80 sm:text-base">
            Share your dates, preferred destinations, and who you are traveling with. Our travel
            team will prepare a tailored, no-obligation itinerary proposal.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/trip-planner"
              className="inline-flex items-center gap-2 rounded-sm bg-ivory px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-forest transition-colors hover:bg-ivory-stone"
            >
              Plan Your Trip Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="btn-light px-7 py-4 text-xs uppercase tracking-[0.16em]"
            >
              Enquire With Our Team
            </Link>
          </div>
        </div>
      </section>

      <ReviewSubmissionModal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
      />

      <InquiryModal
        open={Boolean(activeServiceInquiry)}
        onClose={() => setActiveServiceInquiry(null)}
        subjectTitle={activeServiceInquiry ? `Service Inquiry: ${activeServiceInquiry.title}` : ''}
        inquiryType="service-inquiry"
        customizedSummary={
          activeServiceInquiry
            ? `Selected Service from Homepage: ${activeServiceInquiry.title}`
            : undefined
        }
      />
    </>
  );
};

export default HomePage;
