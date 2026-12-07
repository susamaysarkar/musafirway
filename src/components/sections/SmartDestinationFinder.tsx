import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Compass, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Destination, SeasonTag, TravelScope, TravelStyle } from '../../types/travel';
import { useDestinations, useTours } from '../../hooks/useQueries';
import { usePreferences } from '../../context/PreferencesContext';
import { ResponsiveImage } from '../common/ResponsiveImage';
import { trackEvent } from '../../hooks/useAnalytics';

const SEASONS: (SeasonTag | 'Any')[] = ['Any', 'Spring', 'Summer', 'Autumn', 'Winter'];
const STYLES: (TravelStyle | 'Any')[] = [
  'Any',
  'Cultural & Heritage',
  'Mountain & Alpine',
  'Coastal & Islands',
  'Wilderness & Expedition',
  'Luxury Sanctuary',
  'Culinary & Craft',
];

interface ScoredDestination {
  destination: Destination;
  score: number;
  reasons: string[];
  matchingTourSlug?: string;
}

export const SmartDestinationFinder: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { data: destinations = [] } = useDestinations();
  const { data: tours = [] } = useTours();
  const { formatPrice } = usePreferences();

  const [scope, setScope] = useState<'Any' | TravelScope>('Any');
  const [season, setSeason] = useState<SeasonTag | 'Any'>('Autumn');
  const [style, setStyle] = useState<TravelStyle | 'Any'>('Any');
  const [days, setDays] = useState<number>(6);
  const [budgetUSD, setBudgetUSD] = useState<number>(2500);

  const recommendations = useMemo<ScoredDestination[]>(() => {
    const pool =
      scope === 'Any' ? destinations : destinations.filter((d) => d.scope === scope);
    return pool
      .map((dest) => {
        let score = 40;
        const reasons: string[] = [];

        if (season === 'Any' || dest.idealSeasons.includes(season)) {
          score += 22;
          reasons.push(season === 'Any' ? `Best: ${dest.idealSeasons.join(' / ')}` : `Ideal in ${season}`);
        }

        if (style === 'Any' || dest.travelStyles.includes(style)) {
          score += 20;
          reasons.push(style === 'Any' ? dest.travelStyles[0] : style);
        }

        if (days >= dest.minDays && days <= dest.maxDays) {
          score += 10;
          reasons.push(`Fits ${days}-day pace`);
        } else if (Math.abs(days - dest.minDays) <= 2 || Math.abs(days - dest.maxDays) <= 2) {
          score += 5;
        }

        if (dest.startingPriceUSD <= budgetUSD) {
          score += 8;
          reasons.push('Within indicative budget');
        } else if (dest.startingPriceUSD <= budgetUSD * 1.18) {
          score += 3;
        }

        const linkedTour = tours.find((t) => t.destinationSlug === dest.slug);

        return {
          destination: dest,
          score: Math.min(99, score),
          reasons: reasons.slice(0, 3),
          matchingTourSlug: linkedTour?.slug,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, compact ? 3 : 4);
  }, [destinations, tours, scope, season, style, days, budgetUSD, compact]);

  return (
    <div className="rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial sm:p-8 lg:p-10">
      <div className="flex flex-col gap-3 border-b border-ivory-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="eyebrow">
            <Sparkles className="h-3.5 w-3.5" />
            Smart Destination Finder
          </span>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-forest sm:text-4xl">
            Match Your Season, Rhythm &amp; Budget
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-charcoal-muted">
            Compare Indian and international destinations side-by-side—adjust your season, travel
            style, trip length, and indicative per-traveler budget.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'Any', label: 'India + Global' },
              { id: 'domestic', label: 'India Only' },
              { id: 'international', label: 'International Only' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setScope(opt.id)}
              className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                scope === opt.id
                  ? 'bg-forest text-ivory'
                  : 'border border-ivory-border bg-ivory text-charcoal hover:border-forest/40'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls Grid */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Season */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-forest">
            1. Travel Season
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SEASONS.map((s) => {
              const active = season === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSeason(s);
                    trackEvent('smart_finder_filter', { filter: 'season', value: s });
                  }}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-forest text-ivory'
                      : 'border border-ivory-border bg-ivory text-charcoal hover:border-forest/40'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Travel Style */}
        <div>
          <label
            htmlFor="smart-finder-style"
            className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-forest"
          >
            2. Travel Style
          </label>
          <select
            id="smart-finder-style"
            value={style}
            onChange={(e) => {
              const val = e.target.value as TravelStyle | 'Any';
              setStyle(val);
              trackEvent('smart_finder_filter', { filter: 'style', value: val });
            }}
            className="input-editorial py-2.5 text-xs"
          >
            {STYLES.map((st) => (
              <option key={st} value={st}>
                {st === 'Any' ? 'All Travel Styles' : st}
              </option>
            ))}
          </select>
        </div>

        {/* Number of Days */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="smart-finder-days"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-forest"
            >
              3. Number of Days
            </label>
            <span className="font-serif text-lg font-semibold tabular-nums text-clay">
              {days} Days
            </span>
          </div>
          <input
            id="smart-finder-days"
            type="range"
            min={2}
            max={14}
            step={1}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-sm bg-ivory-stone accent-forest"
          />
          <div className="mt-1 flex justify-between text-[11px] text-charcoal-subtle">
            <span>2 days</span>
            <span>7 days</span>
            <span>14+ days</span>
          </div>
        </div>

        {/* Budget */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="smart-finder-budget"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-forest"
            >
              4. Budget / Traveler
            </label>
            <span className="font-serif text-lg font-semibold tabular-nums text-clay">
              Up to {formatPrice(budgetUSD)}
            </span>
          </div>
          <input
            id="smart-finder-budget"
            type="range"
            min={350}
            max={6500}
            step={150}
            value={budgetUSD}
            onChange={(e) => setBudgetUSD(Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-sm bg-ivory-stone accent-forest"
          />
          <div className="mt-1 flex justify-between text-[11px] text-charcoal-subtle">
            <span>{formatPrice(350)}</span>
            <span>{formatPrice(3000)}</span>
            <span>{formatPrice(6500)}+</span>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className={`mt-8 grid gap-5 ${compact ? 'lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        {recommendations.map(({ destination, score, reasons, matchingTourSlug }) => (
          <div
            key={destination.id}
            className="group flex flex-col justify-between overflow-hidden rounded-sm border border-ivory-border bg-ivory transition-all duration-200 hover:border-forest/40"
          >
            <div>
              <div className="relative aspect-[16/10] overflow-hidden bg-ivory-stone">
                <ResponsiveImage
                  imageKey={destination.heroImage.key}
                  alt={destination.heroImage.alt}
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 rounded-sm bg-forest px-2.5 py-1 text-[11px] font-semibold tabular-nums text-ivory">
                  {score}% Match
                </span>
              </div>

              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-clay">
                  {destination.country} · {destination.suggestedDuration}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
                  {destination.name}
                </h3>

                <ul className="mt-2.5 space-y-1">
                  {reasons.map((r) => (
                    <li
                      key={r}
                      className="flex items-center gap-1.5 text-xs text-charcoal-muted"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-forest" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-ivory-border bg-ivory-paper px-4 py-3">
              <span className="text-xs font-semibold tabular-nums text-forest">
                From {formatPrice(destination.startingPriceUSD)}
              </span>
              <div className="flex items-center gap-3">
                {matchingTourSlug && (
                  <Link
                    to={`/tours/${matchingTourSlug}`}
                    className="text-[11px] font-semibold text-clay hover:underline"
                  >
                    Journey
                  </Link>
                )}
                <Link
                  to={`/destinations/${destination.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:text-clay"
                >
                  Explore
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-ivory-border pt-5 text-xs text-charcoal-muted sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-2">
          <Compass className="h-4 w-4 text-clay" />
          Want to combine two regions or travel on exact dates?
        </span>
        <Link
          to={`/trip-planner?days=${days}&style=${encodeURIComponent(style)}`}
          className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-forest hover:text-clay"
        >
          Open Bespoke Trip Planner
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
