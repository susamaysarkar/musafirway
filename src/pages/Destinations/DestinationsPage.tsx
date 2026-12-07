import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useDestinations } from '../../hooks/useQueries';
import {
  BudgetTier,
  IndiaSubRegion,
  Region,
  Season,
  TravelScope,
  TravelStyle,
} from '../../types/travel';
import { DestinationCard } from '../../components/cards/DestinationCard';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../../components/common/Breadcrumbs';
import { SEOHead } from '../../components/common/SEOHead';
import { ResponsiveImage } from '../../components/common/ResponsiveImage';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { EmptyState } from '../../components/common/EmptyState';
import { SmartDestinationFinder } from '../../components/sections/SmartDestinationFinder';
import { usePreferences } from '../../context/PreferencesContext';

const INDIA_REGIONS: IndiaSubRegion[] = [
  'North India',
  'South India',
  'East & Northeast India',
  'West & Central India',
];

const GLOBAL_REGIONS: (Region | 'All')[] = [
  'All',
  'Asia',
  'Middle East',
  'Europe',
  'Africa',
  'Americas',
  'Oceania',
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

const SEASONS: (Season | 'All')[] = ['All', 'Spring', 'Summer', 'Autumn', 'Winter'];

type DurationBucket = 'All' | 'weekend' | 'medium' | 'extended';

export const DestinationsPage: React.FC = () => {
  const { data: destinations = [], isLoading } = useDestinations();
  const { formatPrice } = usePreferences();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedScope, setSelectedScope] = useState<'All' | TravelScope>(() => {
    const s = searchParams.get('scope');
    return s === 'domestic' || s === 'international' ? s : 'All';
  });
  const [selectedIndiaRegion, setSelectedIndiaRegion] = useState<IndiaSubRegion | 'All'>(() => {
    const ir = searchParams.get('indiaRegion') as IndiaSubRegion | null;
    return ir && INDIA_REGIONS.includes(ir) ? ir : 'All';
  });
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>(() => {
    const r = searchParams.get('region') as Region | null;
    return r && GLOBAL_REGIONS.includes(r) ? r : 'All';
  });
  const [selectedCountry, setSelectedCountry] = useState<string>(
    searchParams.get('country') || 'All'
  );
  const [selectedStyle, setSelectedStyle] = useState<TravelStyle | 'All'>(() => {
    const st = searchParams.get('style') as TravelStyle | null;
    return st && STYLES.includes(st) ? st : 'All';
  });
  const [selectedDuration, setSelectedDuration] = useState<DurationBucket>('All');
  const [selectedSeason, setSelectedSeason] = useState<Season | 'All'>('All');
  const [selectedBudget, setSelectedBudget] = useState<BudgetTier | 'All'>('All');
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [showSmartFinder, setShowSmartFinder] = useState<boolean>(false);

  // Sync URL query params when user clicks header/footer links
  useEffect(() => {
    const s = searchParams.get('scope');
    setSelectedScope(s === 'domestic' || s === 'international' ? s : 'All');

    const ir = searchParams.get('indiaRegion') as IndiaSubRegion | null;
    setSelectedIndiaRegion(ir && INDIA_REGIONS.includes(ir) ? ir : 'All');

    const r = searchParams.get('region') as Region | null;
    if (r && GLOBAL_REGIONS.includes(r)) setSelectedRegion(r);

    const st = searchParams.get('style') as TravelStyle | null;
    if (st && STYLES.includes(st)) setSelectedStyle(st);

    const c = searchParams.get('country');
    if (c) setSelectedCountry(c);
  }, [searchParams]);

  const handleScopeChange = (next: 'All' | TravelScope) => {
    setSelectedScope(next);
    setVisibleCount(12);
    const params = new URLSearchParams(searchParams);
    if (next === 'All') {
      params.delete('scope');
    } else {
      params.set('scope', next);
    }
    if (next === 'international') {
      setSelectedIndiaRegion('All');
      params.delete('indiaRegion');
      if (selectedCountry === 'India') setSelectedCountry('All');
    }
    if (next === 'domestic') {
      setSelectedRegion('All');
      params.delete('region');
      setSelectedCountry('All');
    }
    setSearchParams(params, { replace: true });
  };

  const handleIndiaRegionChange = (region: IndiaSubRegion | 'All') => {
    setSelectedIndiaRegion(region);
    if (region !== 'All' && selectedScope === 'international') {
      setSelectedScope('domestic');
    }
    setVisibleCount(12);
    const params = new URLSearchParams(searchParams);
    if (region === 'All') {
      params.delete('indiaRegion');
    } else {
      params.set('scope', 'domestic');
      params.set('indiaRegion', region);
    }
    setSearchParams(params, { replace: true });
  };

  const countries = useMemo(() => {
    const pool =
      selectedScope === 'domestic'
        ? destinations.filter((d) => d.scope === 'domestic')
        : selectedScope === 'international'
        ? destinations.filter((d) => d.scope === 'international')
        : destinations;
    const set = new Set(pool.map((d) => d.country));
    return ['All', ...Array.from(set).sort()];
  }, [destinations, selectedScope]);

  const domesticCount = useMemo(
    () => destinations.filter((d) => d.scope === 'domestic').length,
    [destinations]
  );
  const internationalCount = useMemo(
    () => destinations.filter((d) => d.scope === 'international').length,
    [destinations]
  );

  const filtered = useMemo(() => {
    const matches = destinations.filter((dest) => {
      if (selectedScope !== 'All' && dest.scope !== selectedScope) return false;
      if (selectedIndiaRegion !== 'All' && dest.indiaRegion !== selectedIndiaRegion) return false;
      if (selectedRegion !== 'All' && dest.region !== selectedRegion) return false;
      if (selectedCountry !== 'All' && dest.country !== selectedCountry) return false;
      if (selectedStyle !== 'All' && !dest.travelStyles.includes(selectedStyle)) return false;
      if (selectedBudget !== 'All' && dest.budgetTier !== selectedBudget) return false;
      if (selectedSeason !== 'All' && !dest.idealSeasons.includes(selectedSeason)) return false;

      if (selectedDuration === 'weekend' && dest.minDays > 4) return false;
      if (selectedDuration === 'medium' && (dest.maxDays < 5 || dest.minDays > 8)) return false;
      if (selectedDuration === 'extended' && dest.maxDays < 9) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${dest.name} ${dest.country} ${dest.stateOrTerritory || ''} ${
          dest.indiaRegion || ''
        } ${dest.region} ${dest.shortDescription} ${dest.tagline}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return [...matches].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [
    destinations,
    selectedScope,
    selectedIndiaRegion,
    selectedRegion,
    selectedCountry,
    selectedStyle,
    selectedBudget,
    selectedSeason,
    selectedDuration,
    searchQuery,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedScope('All');
    setSelectedIndiaRegion('All');
    setSelectedRegion('All');
    setSelectedCountry('All');
    setSelectedStyle('All');
    setSelectedDuration('All');
    setSelectedSeason('All');
    setSelectedBudget('All');
    setVisibleCount(12);
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedScope !== 'All' ||
    selectedIndiaRegion !== 'All' ||
    selectedRegion !== 'All' ||
    selectedCountry !== 'All' ||
    selectedStyle !== 'All' ||
    selectedDuration !== 'All' ||
    selectedSeason !== 'All' ||
    selectedBudget !== 'All';

  const displayedDestinations = filtered.slice(0, visibleCount);

  return (
    <>
      <SEOHead
        title="Explore Indian & International Travel Destinations — Domestic & Global Atlas"
        description="Discover 48 destinations across North, South, East, Northeast, West & Central India alongside 23 iconic international destinations across Asia, Middle East, Europe, and Australia."
        canonicalPath="/destinations"
        jsonLd={buildBreadcrumbJsonLd([{ label: 'Destinations', href: '/destinations' }])}
      />

      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-forest-deep py-16 text-ivory sm:py-22">
        <div className="absolute inset-0 opacity-45">
          <ResponsiveImage
            imageKey={selectedScope === 'domestic' ? 'kashmir-dal' : 'kyoto'}
            alt="Editorial destination landscape"
            sizes="100vw"
            priority
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/80 to-forest-deep/40" />
        </div>

        <div className="container-editorial relative z-10">
          <Breadcrumbs items={[{ label: 'Destinations' }]} light />
          <span className="eyebrow text-ivory-sand">India &amp; Global Destination Atlas</span>
          <h1 className="mt-2 max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            {selectedScope === 'domestic'
              ? 'Explore Incredible Journeys Across India'
              : selectedScope === 'international'
              ? 'Explore Iconic International Destinations'
              : 'From Himalayan Valleys to Global Shores'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory/80">
            Browse {domesticCount} destinations across North, South, East/Northeast, and
            West/Central India alongside {internationalCount} international favorites—complete with
            seasonal weather windows, attractions, and indicative pricing.
          </p>

          {/* Prominent Domestic vs International Scope Tabs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex flex-wrap rounded-sm border border-ivory/25 bg-forest-deep/75 p-1 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => handleScopeChange('All')}
                className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  selectedScope === 'All'
                    ? 'bg-ivory text-forest'
                    : 'text-ivory/80 hover:text-ivory'
                }`}
              >
                All Destinations ({destinations.length})
              </button>
              <button
                type="button"
                onClick={() => handleScopeChange('domestic')}
                className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  selectedScope === 'domestic'
                    ? 'bg-clay text-ivory'
                    : 'text-ivory/80 hover:text-ivory'
                }`}
              >
                India · Domestic ({domesticCount})
              </button>
              <button
                type="button"
                onClick={() => handleScopeChange('international')}
                className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  selectedScope === 'international'
                    ? 'bg-clay text-ivory'
                    : 'text-ivory/80 hover:text-ivory'
                }`}
              >
                International ({internationalCount})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowSmartFinder((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-sm border border-ivory/35 bg-ivory/10 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ivory backdrop-blur-[2px] transition-colors hover:bg-ivory hover:text-forest"
            >
              <Sparkles className="h-3.5 w-3.5 text-clay" />
              {showSmartFinder ? 'Hide Smart Finder' : 'Smart Destination Finder'}
            </button>
          </div>
        </div>
      </section>

      {showSmartFinder && (
        <section className="border-b border-ivory-border bg-ivory-stone/50 py-10">
          <div className="container-editorial">
            <SmartDestinationFinder compact />
          </div>
        </section>
      )}

      {/* Search & Multi-Facet Filter Bar */}
      <section className="border-b border-ivory-border bg-ivory-paper py-6">
        <div className="container-editorial space-y-4">
          {/* Row 1: Search + Country + Style + Duration + Season + Budget */}
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <label htmlFor="dest-search" className="sr-only">
                Search destinations
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-subtle" />
              <input
                id="dest-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Search Kashmir, Kerala, Meghalaya, Dubai, Bali, Switzerland..."
                className="input-editorial pl-10"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dest-country" className="sr-only">
                Filter by Country
              </label>
              <select
                id="dest-country"
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setVisibleCount(12);
                }}
                className="input-editorial"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Countries' : c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dest-style" className="sr-only">
                Filter by Travel Type
              </label>
              <select
                id="dest-style"
                value={selectedStyle}
                onChange={(e) => {
                  setSelectedStyle(e.target.value as TravelStyle | 'All');
                  setVisibleCount(12);
                }}
                className="input-editorial"
              >
                {STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Travel Types' : st}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dest-duration" className="sr-only">
                Filter by Duration
              </label>
              <select
                id="dest-duration"
                value={selectedDuration}
                onChange={(e) => {
                  setSelectedDuration(e.target.value as DurationBucket);
                  setVisibleCount(12);
                }}
                className="input-editorial"
              >
                <option value="All">Any Duration</option>
                <option value="weekend">Short / Weekend (2–4 Days)</option>
                <option value="medium">Classic Holiday (5–8 Days)</option>
                <option value="extended">Extended Journey (9+ Days)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 md:col-span-2">
              <div>
                <label htmlFor="dest-season" className="sr-only">
                  Filter by Best Season
                </label>
                <select
                  id="dest-season"
                  value={selectedSeason}
                  onChange={(e) => {
                    setSelectedSeason(e.target.value as Season | 'All');
                    setVisibleCount(12);
                  }}
                  className="input-editorial px-2.5"
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'All' ? 'Season' : s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dest-budget" className="sr-only">
                  Filter by Budget Tier
                </label>
                <select
                  id="dest-budget"
                  value={selectedBudget}
                  onChange={(e) => {
                    setSelectedBudget(e.target.value as BudgetTier | 'All');
                    setVisibleCount(12);
                  }}
                  className="input-editorial px-2.5"
                >
                  <option value="All">Budget</option>
                  <option value="essential">Essential ({formatPrice(500)}–{formatPrice(1200)})</option>
                  <option value="signature">Signature</option>
                  <option value="private-reserve">Luxury Reserve</option>
                </select>
              </div>
            </div>
          </div>

          {/* Row 2: Regional Pills (Indian Sub-Regions OR Global Continents) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-subtle">
                <SlidersHorizontal className="h-3.5 w-3.5 text-clay" />
                {selectedScope === 'international' ? 'World Region:' : 'India & World Zones:'}
              </span>

              {selectedScope !== 'international' &&
                INDIA_REGIONS.map((ir) => (
                  <button
                    key={ir}
                    type="button"
                    onClick={() =>
                      handleIndiaRegionChange(selectedIndiaRegion === ir ? 'All' : ir)
                    }
                    className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selectedIndiaRegion === ir
                        ? 'bg-forest text-ivory'
                        : 'border border-ivory-border bg-ivory text-forest hover:border-forest/40'
                    }`}
                  >
                    {ir}
                  </button>
                ))}

              {selectedScope !== 'domestic' &&
                GLOBAL_REGIONS.filter((r) => r !== 'All').map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => {
                      setSelectedIndiaRegion('All');
                      setSelectedRegion(selectedRegion === reg ? 'All' : reg);
                      setVisibleCount(12);
                    }}
                    className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedRegion === reg
                        ? 'bg-clay text-ivory'
                        : 'border border-ivory-border bg-ivory-paper text-charcoal-muted hover:text-forest'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-charcoal-muted">
              <span>
                Showing <strong className="text-forest">{filtered.length}</strong> destination
                {filtered.length === 1 ? '' : 's'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-clay hover:text-forest"
                >
                  <X className="h-3.5 w-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results Grid */}
      <section className="section-padding bg-ivory">
        <div className="container-editorial">
          {isLoading ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No Destinations Match Those Exact Filters"
              description="Try clearing a season, duration, or regional filter—or explore our full collection of 71 Indian and international destinations."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {displayedDestinations.map((dest) => (
                  <DestinationCard key={dest.id} destination={dest} />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="btn-secondary"
                  >
                    Load More Destinations ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default DestinationsPage;
