import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star } from 'lucide-react';
import { CustomerReview } from '../../types/travel';

interface ReviewCardProps {
  review: CustomerReview;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  return (
    <article className="flex h-full flex-col justify-between rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-editorial">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1" aria-label={`Rated ${review.rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < review.rating ? 'fill-clay text-clay' : 'text-ivory-sand'
                }`}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 rounded-sm bg-ivory-stone px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest">
            <ShieldCheck className="h-3 w-3 text-forest" />
            Verified Ref: {review.bookingReferenceMasked}
          </span>
        </div>

        <h3 className="mt-4 font-serif text-xl font-semibold leading-snug text-forest">
          “{review.title}”
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted">{review.comment}</p>
      </div>

      <div className="mt-6 border-t border-ivory-border pt-4 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-semibold text-forest">{review.reviewerName}</p>
            <p className="text-charcoal-subtle">
              {review.reviewerLocation} · {review.travelMonth}
            </p>
          </div>
          {review.isSampleSeed && (
            <span
              title="Illustrative demo entry showing the Verified Booking Moderation system. Toggleable in Studio CMS."
              className="rounded-sm border border-clay/30 bg-clay-light px-2 py-0.5 text-[10px] font-medium text-clay-dark"
            >
              Demo Seed
            </span>
          )}
        </div>

        {review.tourSlug && (
          <Link
            to={`/tours/${review.tourSlug}`}
            className="mt-2 inline-block text-[11px] font-medium text-clay underline-offset-4 hover:underline"
          >
            Journey: {review.tourTitle}
          </Link>
        )}
      </div>
    </article>
  );
};
