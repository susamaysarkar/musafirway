import React from 'react';
import { Compass } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="rounded-sm border border-ivory-border bg-ivory-paper px-6 py-14 text-center">
      <Compass className="mx-auto mb-3 h-8 w-8 text-clay" aria-hidden="true" />
      <h3 className="font-serif text-2xl font-semibold text-forest">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal-muted">
        {description}
      </p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-secondary mt-6">
          {actionLabel}
        </button>
      )}
    </div>
  );
};
