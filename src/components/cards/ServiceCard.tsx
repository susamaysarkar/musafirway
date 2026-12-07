import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Compass,
  Globe2,
  Heart,
  Landmark,
  Mountain,
  Plane,
  Sparkles,
  Sun,
  Users,
  UsersRound,
} from 'lucide-react';
import { TravelService } from '../../types/travel';
import { ResponsiveImage } from '../common/ResponsiveImage';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  Globe2,
  Sparkles,
  Users,
  Heart,
  Mountain,
  UsersRound,
  Briefcase,
  Building2,
  Plane,
  Sun,
  Landmark,
};

interface ServiceCardProps {
  service: TravelService;
  onEnquire?: (service: TravelService) => void;
  compact?: boolean;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  onEnquire,
  compact = false,
}) => {
  const IconComponent = ICON_MAP[service.iconName] || Compass;
  const scopeLabel =
    service.scope === 'domestic'
      ? 'Within India'
      : service.scope === 'international'
      ? 'Outside India'
      : 'India & International';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper transition-all duration-300 hover:border-forest/35 hover:shadow-editorial">
      <Link to={`/services/${service.slug}`} className="relative block overflow-hidden bg-ivory-stone">
        <div className={compact ? 'aspect-[16/9]' : 'aspect-[16/10]'}>
          <ResponsiveImage
            imageKey={service.heroImage.key}
            alt={service.heroImage.alt}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-sm bg-forest/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-ivory backdrop-blur-[2px]">
            {scopeLabel}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-ivory-stone text-forest">
              <IconComponent className="h-4 w-4 text-clay" />
            </div>
            <h3 className="font-serif text-2xl font-semibold leading-snug text-forest">
              <Link
                to={`/services/${service.slug}`}
                className="transition-colors group-hover:text-clay"
              >
                {service.title}
              </Link>
            </h3>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
            {service.shortDescription}
          </p>

          {!compact && service.keyBenefits.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-ivory-border/70 pt-4 text-xs text-charcoal">
              {service.keyBenefits.slice(0, 3).map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-ivory-border pt-4">
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-clay"
          >
            Service Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {onEnquire ? (
            <button
              type="button"
              onClick={() => onEnquire(service)}
              className="rounded-sm bg-forest px-3.5 py-2 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-forest-muted"
            >
              Enquire Now
            </button>
          ) : (
            <Link
              to={`/services/${service.slug}`}
              className="rounded-sm bg-forest px-3.5 py-2 text-xs font-semibold tracking-wide text-ivory transition-colors hover:bg-forest-muted"
            >
              Enquire Now
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};
