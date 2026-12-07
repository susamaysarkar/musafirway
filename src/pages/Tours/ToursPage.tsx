import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Info, Search, X } from 'lucide-react';
import { useReviews, useTours } from '../../hooks/useQueries';
import { PackageCollectionCategory, TravelStyle } from '../../types/travel';
import { TourCard } from '../../components/cards/TourCard';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { EmptyState } from '../../components/common/EmptyState';
import { usePreferences } from '../../context/PreferencesContext';

const PACKAGE_COLLECTIONS: ('All' | PackageCollectionCategory)[] = [
  'All',
  'Domestic Tour Packages',
  'International Tour Packages',
  'Family Packages',
  'Honeymoon Packages',
  'Adventure Packages',
  'Weekend Getaways',
  'Group Tours',
  'Customized Packages',
];

const STYLES: (TravelStyle | 'All')[] = [
  'All',
  'Cultural & Heritage',
  'Mountain & Alpine',
  'Coastal & Islands',
  'Family & Honeymoon',
  'Spiritual & Pilgrimage',
  'Wilderness & Expedition',
  'Luxury Sanctuary',
  'Culinary & Craft',
];

export const ToursPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: tours = [], isLoading } = useTours();
  const { data: reviews = [] } = useReviews(false);
  const { formatPrice } = usePreferences();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCollection, setSelectedCollection] = useState<'All' | PackageCollectionCategory>(
    () => {
      const col = searchParams.get('collection') as PackageCollectionCategory | null;
      return col && PACKAGE_COLLECTIONS.includes(col) ? col : 'All';
    }
  );
  const [selectedDestination, setSelectedDestination] = useState<string>(
    searchParams.get('destination') || 'All'
  );
  const [selectedStyle, setSelectedStyle] = useState<TravelStyle | 'All'>(
    (searchParams.get('style') as TravelStyle) || 'All'
  );
  const [durationFilter, setDurationFilter] = useState<string>(
    searchParams.get('duration') || 'all'
  );
  const [maxPriceUSD, setMaxPriceUSD] = useState<number>(7000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'duration'>(
    'featured'
  );

  useEffect(() => {
    const qParam = searchParams.get('q');
    const colParam = searchParams.get('collection') as PackageCollectionCategory | null;
    const stParam = searchParams.get('style') as TravelStyle | null;
    const durParam = searchParams.get('duration');
    const destParam = searchParams.get('destination');

    if (qParam !== null) setQuery(qParam);
    if (colParam && PACKAGE_COLLECTIONS.includes(colParam)) {
      setSelectedCollection(colParam);
    } else if (!colParam) {
      setSelectedCollection('All');
    }
    if (stParam && STYLES.includes(stParam)) setSelectedStyle(stParam);
    if (durParam) setDurationFilter(durParam);
    if (destParam) setSelectedDestination(destParam);
  }, [searchParams]);

  const destinationOptions = useMemo(() => {
    const set = new Set(tours.map((t) => t.destinationName));
    return ['All', ...Array.from(set).sort()];
  }, [tours]);

  const handleCollectionSelect = (col: 'All' | PackageCollectionCategory) => {
    setSelectedCollection(col);
    const params = new URLSearchParams(searchParams);
    if (col === 'All') {
      params.delete('collection');
    } else {
      params.set('collection', col);
    }
    setSearchParams(params, { replace: true });
  };

  const filteredTours = useMemo(() => {
    const list = tours.filter((tour) => {
      if (
        selectedCollection !== 'All' &&
        !(tour.packageCategories || []).includes(selectedCollection)
      ) {
        return false;
      }
      if (selectedDestination !== 'All' && tour.destinationName !== selectedDestination) {
        return false;
      }
      if (selectedStyle !== 'All' && !tour.travelStyles.includes(selectedStyle)) return false;
      if (tour.startingPriceUSD > maxPriceUSD) return false;

      if (durationFilter === 'weekend' && tour.durationDays > 4) return false;
      if (durationFilter === 'short' && (tour.durationDays < 5 || tour.durationDays > 7))
        return false;
      if (durationFilter === 'medium' && (tour.durationDays < 8 || tour.durationDays > 10))
        return false;
      if (durationFilter === 'long' && tour.durationDays < 11) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${tour.title} ${tour.subtitle} ${tour.destinationName} ${tour.country} ${
          tour.indiaRegion || ''
        } ${tour.region} ${(tour.packageCategories || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.startingPriceUSD - b.startingPriceUSD;
      if (sortBy === 'price-desc') return b.startingPriceUSD - a.startingPriceUSD;
      if (sortBy === 'duration') return a.durationDays - b.durationDays;
      return Number(b.featured) - Number(a.featured);
    });
  }, [
    tours,
    selectedCollection,
    selectedDestination,
    selectedStyle,
    maxPriceUSD,
    durationFilter,
    query,
    sortBy,
  ]);

  const resetAll = () => {
    setQuery('');
    setSelectedCollection('All');
    setSelectedDestination('All');
    setSelectedStyle('All');
    setDurationFilter('all');
    setMaxPriceUSD(7000);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const hasFilters =
    Boolean(query) ||
    selectedCollection !== 'All' ||
    selectedDestination !== 'All' ||
    selectedStyle !== 'All' ||
    durationFilter !== 'all' ||
    maxPriceUSD < 7000;

  return (
    <>
      <SEOHead
        title="Domestic & International Tour Packages — Family, Honeymoon, Adventure & Custom"
        description="Browse curated Domestic Indian Tour Packages and International Tour Packages across Kashmir, Rajasthan, Kerala, Andaman, Dubai, Maldives, Singapore, Thailand, Japan, and Europe."
        canonicalPath="/tours"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'Tour Packages', href: '/tours' }])}
      />

      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-deep py-18 text-ivory sm:py-22">
        <div className="absolute inset-0 opacity-45">
          <ResponsiveImage
            imageKey={
              selectedCollection === 'Domestic Tour Packages' ? 'rajasthan-palace' : 'amalfi'
            }
            alt="Curated travel journey backdrop"
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/80 to-forest-deep/40" />
        </div>

        <div className="container-editorial relative z-10 py-14 sm:py-16">
          <Breadcrumbs light items={[{ label: 'Tour Packages' }]} />
          <span className="eyebrow text-ivory-sand">India &amp; Global Itineraries</span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            Domestic &amp; International Tour Packages
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory/80">
            Explore sample itineraries across India and around the world—from family holidays,
            honeymoons, and 3-day weekend escapes to group departures and bespoke blueprints.
          </p>
        </div>
      </section>

      {/* Honest Indicative Pricing Strip */}
      <section className="border-b border-ivory-border bg-ivory-stone/55 py-3.5">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
          <p className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-clay" />
            <span>
              <strong className="text-forest">Indicative Sample Pricing:</strong> Displayed tariffs
              are editable sample benchmarks (manageable in{' '}
              <Link to="/admin" className="font-medium text-forest underline hover:text-clay">
                Studio CMS
              </Link>
              )—final quotes are customized to your exact travel dates, hotel category, and group
              size.
            </span>
          </p>
          <Link
            to="/trip-planner"
            className="font-semibold text-forest underline underline-offset-4 hover:text-clay"
          >
            Request Custom Itinerary →
          </Link>
        </div>
      </section>

      {/* 8 Package Category Tabs + Multi-Filter Controls */}
      <section className="border-b border-ivory-border bg-ivory-paper py-6">
        <div className="container-editorial space-y-5">
          {/* 8 Required Package Categories */}
          <div>
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.15em] text-charcoal-subtle">
              Tour Package Collections
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {PACKAGE_COLLECTIONS.map((col) => {
                const active = selectedCollection === col;
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => handleCollectionSelect(col)}
                    className={`rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-forest text-ivory'
                        : 'border border-ivory-border bg-ivory text-charcoal hover:border-forest/40'
                    }`}
                  >
                    {col === 'All' ? `All Packages (${tours.length})` : col}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Destination, Travel Style, Duration, Budget Slider, Sort */}
          <div className="grid gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="tour-search"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
              >
                Search Packages
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-subtle" />
                <input
                  id="tour-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Kashmir, Kerala, Maldives, Swiss..."
                  className="input-editorial pl-10"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="tour-destination"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
              >
                Destination
              </label>
              <select
                id="tour-destination"
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value)}
                className="input-editorial"
              >
                {destinationOptions.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest === 'All' ? 'All Destinations' : dest}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="tour-style"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
              >
                Experience Style
              </label>
              <select
                id="tour-style"
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value as TravelStyle | 'All')}
                className="input-editorial"
              >
                {STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Styles' : st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="tour-duration"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
              >
                Duration
              </label>
              <select
                id="tour-duration"
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
                className="input-editorial"
              >
                <option value="all">Any Length</option>
                <option value="weekend">Weekend (2–4 Days)</option>
                <option value="short">5 – 7 Days</option>
                <option value="medium">8 – 10 Days</option>
                <option value="long">11+ Days</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                <label htmlFor="tour-max-price">Max Budget</label>
                <span className="font-bold text-forest">{formatPrice(maxPriceUSD)}</span>
              </div>
              <input
                id="tour-max-price"
                type="range"
                min={250}
                max={7000}
                step={150}
                value={maxPriceUSD}
                onChange={(e) => setMaxPriceUSD(Number(e.target.value))}
                className="h-2.5 w-full cursor-pointer appearance-none rounded-sm bg-ivory-stone accent-forest"
              />
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="tour-sort"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-charcoal-subtle"
              >
                Sort
              </label>
              <select
                id="tour-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="input-editorial px-2"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price ↑</option>
                <option value="price-desc">Price ↓</option>
                <option value="duration">Days ↑</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-charcoal-muted">
            <span>
              Showing <strong className="text-forest">{filteredTours.length}</strong> tour package
              {filteredTours.length === 1 ? '' : 's'}
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 font-semibold text-clay hover:text-forest"
              >
                <X className="h-3.5 w-3.5" />
                Reset All Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Tour Grid */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial">
          {isLoading ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : filteredTours.length === 0 ? (
            <EmptyState
              title="No Tour Packages Match Those Exact Filters"
              description="Try adjusting your budget slider, duration, or package category—or design a custom holiday from scratch."
              actionLabel="Reset Filters"
              onAction={resetAll}
            />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour) => (
                <TourCard key={tour.id} tour={tour} verifiedReviews={reviews} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default ToursPage;
