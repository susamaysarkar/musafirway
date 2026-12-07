import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { ItineraryDay } from '../../types/travel';
import { usePreferences } from '../../context/PreferencesContext';
import { trackEvent } from '../../hooks/useAnalytics';

interface InteractiveItineraryBuilderProps {
  tourTitle: string;
  basePriceUSD: number;
  itinerary: ItineraryDay[];
  onEnquireWithCustomizations: (payload: {
    estimatedPriceUSD: number;
    summaryText: string;
  }) => void;
}

type StayTierOption = 'signature' | 'premier-reserve' | 'intimate-heritage';

const STAY_TIER_META: Record<
  StayTierOption,
  { label: string; multiplier: number; description: string }
> = {
  'intimate-heritage': {
    label: 'Intimate Heritage Boutique',
    multiplier: 0.9,
    description: 'Charismatic owner-run guesthouses & classic 4-star heritage rooms (-10%)',
  },
  signature: {
    label: 'Published Sanctuary Tier',
    multiplier: 1.0,
    description: 'Handpicked 5-star boutique sanctuaries & ryokans as published',
  },
  'premier-reserve': {
    label: 'Premier Suite & Villa Reserve',
    multiplier: 1.22,
    description: 'Top-category view suites, private plunge pools & flagship properties (+22%)',
  },
};

export const InteractiveItineraryBuilder: React.FC<InteractiveItineraryBuilderProps> = ({
  tourTitle,
  basePriceUSD,
  itinerary,
  onEnquireWithCustomizations,
}) => {
  const { formatPrice } = usePreferences();
  const [expandedDays, setExpandedDays] = useState<number[]>(
    itinerary.map((d) => d.day) // Open by default so every day's rich content is immediately accessible
  );
  const [selectedUpgrades, setSelectedUpgrades] = useState<string[]>([]);
  const [stayTier, setStayTier] = useState<StayTierOption>('signature');
  const [extraNights, setExtraNights] = useState<number>(0);

  const toggleDay = (dayNum: number) => {
    setExpandedDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const toggleUpgrade = (upgradeId: string) => {
    setSelectedUpgrades((prev) => {
      const next = prev.includes(upgradeId)
        ? prev.filter((id) => id !== upgradeId)
        : [...prev, upgradeId];
      trackEvent('toggle_itinerary_upgrade', { tour: tourTitle, upgradeId, count: next.length });
      return next;
    });
  };

  const availableUpgrades = useMemo(
    () =>
      itinerary
        .filter((d) => Boolean(d.optionalUpgrade))
        .map((d) => ({ day: d.day, ...d.optionalUpgrade! })),
    [itinerary]
  );

  const calculation = useMemo(() => {
    const tierMultiplier = STAY_TIER_META[stayTier].multiplier;
    const adjustedBase = Math.round(basePriceUSD * tierMultiplier);
    const upgradesTotal = availableUpgrades
      .filter((u) => selectedUpgrades.includes(u.id))
      .reduce((sum, u) => sum + u.priceDeltaUSD, 0);
    const extraNightsCost = extraNights * 420;
    const estimatedPerPersonUSD = adjustedBase + upgradesTotal + extraNightsCost;

    const chosenLabels = availableUpgrades
      .filter((u) => selectedUpgrades.includes(u.id))
      .map((u) => `Day ${u.day}: ${u.label} (+${formatPrice(u.priceDeltaUSD)})`);

    const lines = [
      `Accommodation Tier: ${STAY_TIER_META[stayTier].label}`,
      extraNights > 0 ? `Added Restorative Nights: +${extraNights} night(s)` : null,
      chosenLabels.length > 0 ? `Selected Experiences: ${chosenLabels.join('; ')}` : null,
      `Indicative Customized Estimate: ${formatPrice(estimatedPerPersonUSD)} per traveler`,
    ].filter(Boolean);

    return {
      estimatedPerPersonUSD,
      summaryText: lines.join('\n'),
      hasCustomizations:
        stayTier !== 'signature' || extraNights > 0 || selectedUpgrades.length > 0,
    };
  }, [basePriceUSD, stayTier, selectedUpgrades, extraNights, availableUpgrades, formatPrice]);

  return (
    <div className="space-y-8">
      {/* Interactive Customization Toolbar */}
      <div className="rounded-sm border border-ivory-border bg-ivory p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Itinerary Builder
            </span>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
              Tailor Stays, Pacing & Signature Experiences
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setExpandedDays(itinerary.map((d) => d.day))}
              className="rounded-sm border border-ivory-border bg-ivory-paper px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest"
            >
              Expand All Days
            </button>
            <button
              type="button"
              onClick={() => setExpandedDays([1])}
              className="rounded-sm border border-ivory-border bg-ivory-paper px-3 py-1.5 text-xs font-medium text-charcoal hover:border-forest"
            >
              Compact View
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {/* Accommodation Tier Selector */}
          <div className="lg:col-span-2">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-forest">
              Select Accommodation Tier
            </span>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(Object.keys(STAY_TIER_META) as StayTierOption[]).map((key) => {
                const active = stayTier === key;
                const item = STAY_TIER_META[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStayTier(key)}
                    className={`rounded-sm border p-3 text-left transition-all ${
                      active
                        ? 'border-forest bg-forest text-ivory'
                        : 'border-ivory-border bg-ivory-paper text-charcoal hover:border-forest/40'
                    }`}
                  >
                    <span className="block text-xs font-semibold">{item.label}</span>
                    <span
                      className={`mt-1 block text-[11px] leading-snug ${
                        active ? 'text-ivory/80' : 'text-charcoal-subtle'
                      }`}
                    >
                      {item.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Extra Restorative Days */}
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-forest">
              Add Restorative Nights
            </span>
            <div className="flex gap-2">
              {[0, 1, 2].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setExtraNights(n)}
                  className={`flex-1 rounded-sm border py-2.5 text-xs font-semibold transition-colors ${
                    extraNights === n
                      ? 'border-forest bg-forest text-ivory'
                      : 'border-ivory-border bg-ivory-paper text-charcoal hover:border-forest/40'
                  }`}
                >
                  {n === 0 ? 'Published' : `+${n} Night${n > 1 ? 's' : ''}`}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-charcoal-subtle">
              Total length:{' '}
              <strong className="text-forest">{itinerary.length + extraNights} Days</strong> · Est.{' '}
              <strong className="text-forest">
                {formatPrice(calculation.estimatedPerPersonUSD)}
              </strong>{' '}
              / traveler
            </p>
          </div>
        </div>
      </div>

      {/* Day-by-Day Timeline */}
      <div className="space-y-4">
        {itinerary.map((dayItem) => {
          const isOpen = expandedDays.includes(dayItem.day);
          const upg = dayItem.optionalUpgrade;
          const upgChecked = upg ? selectedUpgrades.includes(upg.id) : false;

          return (
            <div
              key={dayItem.day}
              className="overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper transition-colors hover:border-forest/30"
            >
              <button
                type="button"
                onClick={() => toggleDay(dayItem.day)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
              >
                <div className="flex items-start gap-4 sm:items-center">
                  <span className="inline-flex h-9 w-16 shrink-0 items-center justify-center rounded-sm bg-ivory-stone font-serif text-sm font-semibold tracking-wide text-forest">
                    Day {String(dayItem.day).padStart(2, '0')}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-clay">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {dayItem.location}
                      </span>
                    </div>
                    <h4 className="mt-0.5 font-serif text-xl font-semibold text-forest sm:text-2xl">
                      {dayItem.title}
                    </h4>
                  </div>
                </div>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-charcoal-muted" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-charcoal-muted" />
                )}
              </button>

              {isOpen && (
                <div className="border-t border-ivory-border px-5 pb-6 pt-4 sm:px-6">
                  <p className="text-sm leading-relaxed text-charcoal-muted">{dayItem.summary}</p>

                  {/* Activities */}
                  <div className="mt-4">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
                      Curated Day Highlights
                    </span>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {dayItem.activities.map((act) => (
                        <li
                          key={act}
                          className="flex items-start gap-2 text-xs leading-relaxed text-charcoal"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-clay" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Logistics Strip: Accommodation, Transport, Meals */}
                  <div className="mt-5 grid gap-3 rounded-sm bg-ivory p-4 text-xs sm:grid-cols-3">
                    <div className="flex items-start gap-2.5">
                      <BedDouble className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <div>
                        <span className="block font-semibold text-forest">Accommodation</span>
                        <span className="text-charcoal-muted">{dayItem.accommodation}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Car className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <div>
                        <span className="block font-semibold text-forest">Transportation</span>
                        <span className="text-charcoal-muted">{dayItem.transport}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                      <div>
                        <span className="block font-semibold text-forest">Included Meals</span>
                        <span className="text-charcoal-muted">{dayItem.meals}</span>
                      </div>
                    </div>
                  </div>

                  {/* Optional Signature Add-On Toggle */}
                  {upg && (
                    <div
                      className={`mt-4 flex flex-col justify-between gap-3 rounded-sm border p-4 sm:flex-row sm:items-center ${
                        upgChecked
                          ? 'border-forest bg-forest/5'
                          : 'border-clay/30 bg-clay-light/40'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-clay">
                          Optional Bespoke Enhancement · +{formatPrice(upg.priceDeltaUSD)} / traveler
                        </span>
                        <p className="mt-0.5 text-xs font-semibold text-forest">{upg.label}</p>
                        <p className="mt-0.5 text-xs text-charcoal-muted">{upg.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleUpgrade(upg.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors ${
                          upgChecked
                            ? 'bg-forest text-ivory'
                            : 'border border-forest/30 bg-ivory-paper text-forest hover:border-forest'
                        }`}
                      >
                        {upgChecked ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Added to Route
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Add Experience
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Customized Summary Bar */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-sm border border-forest/20 bg-forest p-6 text-ivory sm:flex-row sm:items-center">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ivory-sand">
            {calculation.hasCustomizations
              ? 'Customized Itinerary Configuration'
              : 'Published Private Blueprint'}
          </span>
          <p className="mt-1 font-serif text-2xl font-semibold">
            Indicative Estimate: {formatPrice(calculation.estimatedPerPersonUSD)}{' '}
            <span className="font-sans text-xs font-normal text-ivory/75">per traveler</span>
          </p>
          <p className="mt-0.5 text-xs text-ivory/80">
            {STAY_TIER_META[stayTier].label} · {itinerary.length + extraNights} Days
            {selectedUpgrades.length > 0
              ? ` · ${selectedUpgrades.length} custom enhancement(s) included`
              : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onEnquireWithCustomizations({
              estimatedPriceUSD: calculation.estimatedPerPersonUSD,
              summaryText: calculation.summaryText,
            })
          }
          className="inline-flex items-center justify-center rounded-sm bg-ivory px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:bg-ivory-stone"
        >
          Enquire With This Configuration
        </button>
      </div>
    </div>
  );
};
