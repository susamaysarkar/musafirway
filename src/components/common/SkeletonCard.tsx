import React from 'react';

export const SkeletonCard: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse overflow-hidden rounded-sm border border-ivory-border bg-ivory-paper"
    >
      <div className="aspect-[16/10] w-full bg-ivory-stone" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-24 rounded-sm bg-ivory-stone" />
        <div className="h-6 w-3/4 rounded-sm bg-ivory-stone" />
        <div className="h-4 w-full rounded-sm bg-ivory-stone" />
        <div className="h-4 w-2/3 rounded-sm bg-ivory-stone" />
      </div>
    </div>
  );
};
