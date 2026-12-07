import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, Users } from 'lucide-react';
import { CustomerReview, TourPackage } from '../../types/travel';
import { ResponsiveImage } from '../common/ResponsiveImage';
import { usePreferences } from '../../context/PreferencesContext';

interface TourCardProps {
  tour: TourPackage;
  verifiedReviews?: CustomerReview[];
}

export const TourCard: React.FC<TourCardProps> = ({ tour, verifiedReviews = [] }) => {
  const { formatPrice, t } = usePreferences();

  const matchingReviews = verifiedReviews.filter(
    (r) => r.tourSlug === tour.slug && r.verifiedBooking && r.moderationStatus === 'approved'
  );
  const averageRating =
    matchingReviews.length > 0
      ? (
          matchingReviews.reduce((acc, item) => acc + item.rating, 0) / matchingReviews.length
        ).toFixed(1)
      : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper transition-all duration-300 hover:border-forest/35 hover:shadow-editorial">
      <Link to={`/tours/${tour.slug}`} className="relative block overflow-hidden bg-ivory-stone">
        <div className="aspect-[16/10]">
          <ResponsiveImage
            imageKey={tour.heroImage.key}
            alt={tour.heroImage.alt}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded-sm bg-forest/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-ivory">
            {tour.scope === 'domestic' ? 'India' : 'International'}
          </span>
          <span className="rounded-sm bg-ivory-paper/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-forest">
            {tour.category}
          </span>
          {tour.featured && (
            <span className="rounded-sm bg-clay px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-ivory">
              Signature
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-subtle">
            <span className="font-medium uppercase tracking-[0.12em] text-clay">
              {tour.destinationName}
            </span>
            {averageRating && (
              <span
                title="Verified booking review average"
                className="inline-flex items-center gap-1 rounded-sm bg-ivory-stone px-2 py-0.5 text-[11px] font-medium text-forest"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-forest" />
                {averageRating}/5 ({matchingReviews.length})
              </span>
            )}
          </div>

          <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-forest">
            <Link to={`/tours/${tour.slug}`} className="transition-colors group-hover:text-clay">
              {tour.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal-muted">
            {tour.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-ivory-border/70 pt-3.5 text-xs text-charcoal-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-clay" />
              {tour.durationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-clay" />
              {tour.groupSize}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-ivory-border pt-4">
          <div>
            <span className="block text-[11px] uppercase tracking-[0.14em] text-charcoal-subtle">
              {t.common.startingFrom}
            </span>
            <span className="font-serif text-2xl font-semibold tabular-nums text-forest">
              {formatPrice(tour.startingPriceUSD)}
            </span>
            <span className="ml-1 text-xs text-charcoal-subtle">/ {t.common.perPerson}</span>
          </div>

          <Link
            to={`/tours/${tour.slug}`}
            className="inline-flex items-center gap-1.5 rounded-sm border border-forest/20 bg-ivory px-3.5 py-2 text-xs font-semibold tracking-wide text-forest transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-ivory"
          >
            {t.common.viewDetails}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
