import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getSiteOrigin } from './SEOHead';

export interface BreadcrumbCrumb {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbCrumb[];
  light?: boolean;
}

export const Breadcrumbs: React.FC<BreadcrumbCrumb[] extends never ? never : BreadcrumbsProps> = ({
  items,
  light = false,
}) => {
  return (
    <nav aria-label="Breadcrumb" className="mb-4">
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-xs tracking-wide ${
          light ? 'text-ivory/80' : 'text-charcoal-muted'
        }`}
      >
        <li>
          <Link
            to="/"
            className={`transition-colors ${
              light ? 'hover:text-ivory' : 'hover:text-forest'
            }`}
          >
            Home
          </Link>
        </li>
        {items.map((crumb, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              {crumb.href && !isLast ? (
                <Link
                  to={crumb.href}
                  className={`transition-colors ${
                    light ? 'hover:text-ivory' : 'hover:text-forest'
                  }`}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className={`font-medium ${light ? 'text-ivory' : 'text-forest'}`}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export function buildBreadcrumbJsonLd(items: BreadcrumbCrumb[]) {
  const base = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${base}/`,
      },
      ...items.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 2,
        name: crumb.label,
        ...(crumb.href ? { item: `${base}${crumb.href}` } : {}),
      })),
    ],
  };
}
