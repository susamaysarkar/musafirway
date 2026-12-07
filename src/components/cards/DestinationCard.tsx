import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Clock } from 'lucide-react';
import { Destination } from '../../types/travel';
import { ResponsiveImage } from '../common/ResponsiveImage';
import { usePreferences } from '../../context/PreferencesContext';

interface DestinationCardProps {
  destination: Destination;
  featuredLayout?: boolean;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  featuredLayout = false,
}) => {
  const { formatPrice, t } = usePreferences();

  const badgeText =
    destination.scope === 'domestic'
      ? `India · ${destination.indiaRegion || destination.stateOrTerritory || 'Domestic'}`
      : `${destination.region} · ${destination.country}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper transition-all duration-300 hover:border-forest/35 hover:shadow-editorial">
      <Link
        to={`/destinations/${destination.slug}`}
        className="relative block overflow-hidden bg-ivory-stone"
      >
        <div className={featuredLayout ? 'aspect-[16/10]' : 'aspect-[4/3]'}>
          <ResponsiveImage
            imageKey={destination.heroImage.key}
            alt={destination.heroImage.alt}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-sm bg-forest/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory backdrop-blur-[2px]">
            {badgeText}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-charcoal-subtle">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-clay" aria-hidden="true" />
              <span className="line-clamp-1">{destination.bestTimeToVisit}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0 text-clay" aria-hidden="true" />
              {destination.suggestedDuration}
            </span>
          </div>

          <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug text-forest">
            <Link
              to={`/destinations/${destination.slug}`}
              className="transition-colors group-hover:text-clay"
            >
              {destination.name}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-charcoal-muted">
            {destination.shortDescription}
          </p>
        </div>

        <div className="mt-6 flex items-end justify-between border-t border-ivory-border pt-4">
          <div>
            <span className="block text-[11px] uppercase tracking-[0.14em] text-charcoal-subtle">
              {t.common.startingFrom}
            </span>
            <span className="font-serif text-xl font-semibold tabular-nums text-forest">
              {formatPrice(destination.startingPriceUSD)}
            </span>
            <span className="ml-1 text-xs text-charcoal-subtle">/ {t.common.perPerson}</span>
          </div>

          <Link
            to={`/destinations/${destination.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest transition-colors group-hover:text-clay"
          >
            {t.common.viewDestination}
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
