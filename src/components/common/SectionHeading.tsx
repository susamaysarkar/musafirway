import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
  action?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  light = false,
  action,
}) => {
  if (align === 'center') {
    return (
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow && (
          <span className={`eyebrow mb-3 ${light ? 'text-ivory-sand' : 'text-clay'}`}>
            {eyebrow}
          </span>
        )}
        <h2
          className={`font-serif text-3xl font-semibold leading-[1.15] sm:text-4xl lg:text-[2.75rem] ${
            light ? 'text-ivory' : 'text-forest'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-4 text-base leading-relaxed ${
              light ? 'text-ivory/80' : 'text-charcoal-muted'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <span className={`eyebrow mb-3 ${light ? 'text-ivory-sand' : 'text-clay'}`}>
            {eyebrow}
          </span>
        )}
        <h2
          className={`font-serif text-3xl font-semibold leading-[1.14] sm:text-4xl lg:text-[2.65rem] ${
            light ? 'text-ivory' : 'text-forest'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-3.5 text-base leading-relaxed ${
              light ? 'text-ivory/80' : 'text-charcoal-muted'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
