import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { newsletterSchema, NewsletterValues } from '../../utils/validation';
import { travelApi } from '../../services/travelApi';
import { trackEvent } from '../../hooks/useAnalytics';

export const NewsletterForm: React.FC = () => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
  });

  const onSubmit = async (values: NewsletterValues) => {
    const res = await travelApi.subscribeNewsletter(values.email);
    trackEvent('newsletter_subscribe', { subscribed: res.subscribed });
    setStatusMessage('Thank you. Seasonal dispatches recorded (Preview Mode).');
    reset();
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-2.5 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="footer-newsletter-email" className="sr-only">
            Email address for seasonal travel journal dispatches
          </label>
          <input
            id="footer-newsletter-email"
            type="email"
            placeholder="Your email address"
            className="w-full rounded-sm border border-ivory/20 bg-ivory/10 px-4 py-3 text-sm text-ivory placeholder:text-ivory/55 focus:border-ivory focus:outline-none"
            {...register('email')}
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-clay px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-clay-dark disabled:opacity-60"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Subscribe
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>
      {errors.email && <p className="mt-1.5 text-xs text-amber-200">{errors.email.message}</p>}
      {statusMessage && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-200">
          <Check className="h-3.5 w-3.5" />
          {statusMessage}
        </p>
      )}
    </div>
  );
};
