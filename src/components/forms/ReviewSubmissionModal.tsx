import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';
import { reviewSubmissionSchema, ReviewSubmissionValues } from '../../utils/validation';
import { useSubmitReview, useTours } from '../../hooks/useQueries';
import { trackEvent } from '../../hooks/useAnalytics';

interface ReviewSubmissionModalProps {
  open: boolean;
  onClose: () => void;
  defaultTourSlug?: string;
}

export const ReviewSubmissionModal: React.FC<ReviewSubmissionModalProps> = ({
  open,
  onClose,
  defaultTourSlug = '',
}) => {
  const { data: tours = [] } = useTours();
  const submitReview = useSubmitReview();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewSubmissionValues>({
    resolver: zodResolver(reviewSubmissionSchema),
    defaultValues: {
      reviewerName: '',
      reviewerLocation: '',
      bookingReference: '',
      tourSlug: defaultTourSlug || tours[0]?.slug || '',
      travelMonth: '',
      rating: 5,
      title: '',
      comment: '',
      honeypot: '',
    },
  });

  if (!open) return null;

  const onSubmit = async (values: ReviewSubmissionValues) => {
    const matchedTour = tours.find((t) => t.slug === values.tourSlug);
    await submitReview.mutateAsync({
      reviewerName: values.reviewerName,
      reviewerLocation: values.reviewerLocation,
      bookingReference: values.bookingReference,
      tourSlug: values.tourSlug,
      tourTitle: matchedTour?.title || 'Custom Private Journey',
      destinationName: matchedTour?.destinationName || 'Bespoke Route',
      travelMonth: values.travelMonth,
      rating: values.rating,
      title: values.title,
      comment: values.comment,
    });
    trackEvent('submit_verified_review', { tourSlug: values.tourSlug });
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    reset();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/65 p-4 backdrop-blur-[2px]"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-sm border border-ivory-border bg-ivory-paper p-6 shadow-elevated sm:p-8">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close review submission modal"
          className="absolute right-4 top-4 rounded-sm p-1.5 text-charcoal-muted hover:bg-ivory-stone hover:text-forest"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-4">
            <CheckCircle2 className="h-9 w-9 text-forest" />
            <h2 id="review-modal-title" className="mt-3 font-serif text-3xl font-semibold text-forest">
              Submitted for Booking Verification
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Thank you for sharing your journey reflections. To ensure every published review is
              authentic, your submission is now in the{' '}
              <strong className="text-forest">Pending Verification Queue</strong>. You can inspect
              and approve it live inside <strong className="text-forest">Studio CMS (/admin)</strong>.
            </p>
            <button type="button" onClick={handleClose} className="btn-primary mt-6">
              Close Window
            </button>
          </div>
        ) : (
          <div>
            <span className="eyebrow">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Traveler Feedback
            </span>
            <h2 id="review-modal-title" className="mt-1 font-serif text-3xl font-semibold text-forest">
              Share Your Journey Experience
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
              We publish feedback exclusively from verified travelers. Enter your booking dossier
              reference (format <code className="rounded bg-ivory-stone px-1">MW-2026</code>) for
              moderation review.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
              <input type="text" className="hidden" tabIndex={-1} {...register('honeypot')} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rev-name" className="mb-1 block text-xs font-medium text-forest">
                    Traveler Name *
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    placeholder="M. & S. Patel"
                    className="input-editorial"
                    {...register('reviewerName')}
                  />
                  {errors.reviewerName && (
                    <p className="mt-1 text-xs text-red-700">{errors.reviewerName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="rev-loc" className="mb-1 block text-xs font-medium text-forest">
                    City & Country *
                  </label>
                  <input
                    id="rev-loc"
                    type="text"
                    placeholder="London, UK"
                    className="input-editorial"
                    {...register('reviewerLocation')}
                  />
                  {errors.reviewerLocation && (
                    <p className="mt-1 text-xs text-red-700">{errors.reviewerLocation.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rev-ref" className="mb-1 block text-xs font-medium text-forest">
                    Booking Dossier Code *
                  </label>
                  <input
                    id="rev-ref"
                    type="text"
                    placeholder="MW-2026"
                    className="input-editorial uppercase"
                    {...register('bookingReference')}
                  />
                  {errors.bookingReference && (
                    <p className="mt-1 text-xs text-red-700">{errors.bookingReference.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="rev-month" className="mb-1 block text-xs font-medium text-forest">
                    Month of Travel *
                  </label>
                  <input
                    id="rev-month"
                    type="text"
                    placeholder="October 2026"
                    className="input-editorial"
                    {...register('travelMonth')}
                  />
                  {errors.travelMonth && (
                    <p className="mt-1 text-xs text-red-700">{errors.travelMonth.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="rev-tour" className="mb-1 block text-xs font-medium text-forest">
                    Completed Journey *
                  </label>
                  <select id="rev-tour" className="input-editorial" {...register('tourSlug')}>
                    {tours.map((tour) => (
                      <option key={tour.id} value={tour.slug}>
                        {tour.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rev-rating" className="mb-1 block text-xs font-medium text-forest">
                    Overall Rating *
                  </label>
                  <select id="rev-rating" className="input-editorial" {...register('rating')}>
                    <option value={5}>5 — Exceptional</option>
                    <option value={4}>4 — Memorable</option>
                    <option value={3}>3 — Good</option>
                    <option value={2}>2 — Fair</option>
                    <option value={1}>1 — Poor</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rev-title" className="mb-1 block text-xs font-medium text-forest">
                  Review Headline *
                </label>
                <input
                  id="rev-title"
                  type="text"
                  placeholder="Thoughtful pacing and extraordinary local guides"
                  className="input-editorial"
                  {...register('title')}
                />
                {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title.message}</p>}
              </div>

              <div>
                <label htmlFor="rev-comment" className="mb-1 block text-xs font-medium text-forest">
                  Your Reflections *
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  placeholder="Share highlights of the guides, stays, and pacing..."
                  className="input-editorial"
                  {...register('comment')}
                />
                {errors.comment && (
                  <p className="mt-1 text-xs text-red-700">{errors.comment.message}</p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit for Verification'
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
