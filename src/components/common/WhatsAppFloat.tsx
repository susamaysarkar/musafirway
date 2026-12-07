import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, ExternalLink, Sparkles } from 'lucide-react';
import { useDestinations, useSiteConfig, useTours } from '../../hooks/useQueries';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { usePreferences } from '../../context/PreferencesContext';
import { trackEvent } from '../../hooks/useAnalytics';

export const WhatsAppFloat: React.FC = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { data: siteConfig } = useSiteConfig();
  const { data: destinations } = useDestinations();
  const { data: tours } = useTours();
  const { formatPrice } = usePreferences();

  const contextInfo = useMemo(() => {
    const path = location.pathname;
    if (path.startsWith('/destinations/')) {
      const slug = path.replace('/destinations/', '');
      const dest = destinations?.find((d) => d.slug === slug);
      if (dest) {
        return {
          badge: `Destination · ${dest.country}`,
          subject: `${dest.name} (${dest.suggestedDuration})`,
          duration: dest.suggestedDuration,
          budget: `From ${formatPrice(dest.startingPriceUSD)} per traveler`,
        };
      }
    }
    if (path.startsWith('/tours/')) {
      const slug = path.replace('/tours/', '');
      const tour = tours?.find((t) => t.slug === slug);
      if (tour) {
        return {
          badge: `Journey · ${tour.durationLabel}`,
          subject: tour.title,
          duration: tour.durationLabel,
          budget: `Starting at ${formatPrice(tour.startingPriceUSD)}`,
        };
      }
    }
    if (path.startsWith('/trip-planner')) {
      return {
        badge: 'Bespoke Trip Planner',
        subject: 'Custom Private Itinerary Consultation',
        duration: undefined,
        budget: undefined,
      };
    }
    return {
      badge: 'Travel Concierge',
      subject: undefined,
      duration: undefined,
      budget: undefined,
    };
  }, [location.pathname, destinations, tours, formatPrice]);

  // Hide floating CTA inside Admin Dashboard to keep CMS workspace uncluttered
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const brandName = siteConfig?.brandName || 'MusafirWay';
  const whatsappUrl = buildWhatsAppUrl({
    phone: siteConfig?.whatsappNumber || '15550192834',
    brandName,
    subject: contextInfo.subject,
    duration: contextInfo.duration,
    budget: contextInfo.budget,
  });

  const isTourDetailPage =
    location.pathname.startsWith('/tours/') && location.pathname !== '/tours';

  return (
    <div
      className={`fixed right-4 z-40 sm:bottom-6 sm:right-6 ${
        isTourDetailPage ? 'bottom-20' : 'bottom-4'
      }`}
    >
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp Travel Concierge"
          className="mb-3 w-[310px] rounded-sm border border-ivory-border bg-ivory-paper p-5 shadow-elevated sm:w-[340px]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-ivory-border pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-clay">
                <Sparkles className="h-3 w-3" />
                {contextInfo.badge}
              </span>
              <h3 className="mt-0.5 font-serif text-xl font-semibold text-forest">
                Speak with a Specialist
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp concierge preview"
              className="rounded-sm p-1 text-charcoal-muted hover:bg-ivory-stone hover:text-forest"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-charcoal-muted">
            {contextInfo.subject ? (
              <>
                Your message is pre-filled for{' '}
                <strong className="font-medium text-forest">{contextInfo.subject}</strong> so a
                regional designer can reply with availability and seasonal advice.
              </>
            ) : (
              <>
                Connect directly via WhatsApp for unhurried advice on seasons, private stays, or
                tailored itineraries.
              </>
            )}
          </p>

          <div className="mt-3 rounded-sm bg-ivory p-3 text-[11px] leading-relaxed text-charcoal">
            “Hello {brandName} Travel Specialists,{' '}
            {contextInfo.subject
              ? `I would like to enquire about ${contextInfo.subject}...`
              : 'I would like to plan an upcoming private journey...'}
            ”
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent('whatsapp_click', {
                context: contextInfo.subject || 'general',
                path: location.pathname,
              })
            }
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#1F5A3E] px-4 py-2.5 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-[#174630]"
          >
            <MessageCircle className="h-4 w-4" />
            Continue on WhatsApp
            <ExternalLink className="h-3.5 w-3.5 opacity-80" />
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          trackEvent('toggle_whatsapp_widget', { open: !open });
        }}
        aria-expanded={open}
        aria-label="WhatsApp Travel Specialist Inquiry"
        className="group inline-flex items-center gap-2.5 rounded-full border border-ivory/25 bg-[#1F5A3E] px-4 py-3 text-xs font-semibold tracking-wide text-ivory shadow-elevated transition-all duration-200 hover:bg-forest"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">
          {contextInfo.subject ? 'WhatsApp This Journey' : 'WhatsApp Concierge'}
        </span>
      </button>
    </div>
  );
};
