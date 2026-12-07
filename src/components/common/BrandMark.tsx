import React from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'forest' | 'clay' | 'light';
}

/**
 * MusafirWay Emblem — Twin-peak "M" monogram crowned by a terracotta compass star,
 * honoring the existing editorial forest (#162A22), clay (#9E6B4B), and ivory (#F8F6F1) palette.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'h-10 w-10',
  variant = 'forest',
}) => {
  const bg =
    variant === 'clay' ? '#9E6B4B' : variant === 'light' ? '#F8F6F1' : '#162A22';
  const fg = variant === 'light' ? '#162A22' : '#F8F6F1';
  const star = variant === 'clay' ? '#F8F6F1' : '#9E6B4B';
  const border = variant === 'light' ? '#162A22' : '#9E6B4B';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="8" fill={bg} />
      <rect
        x="3.5"
        y="3.5"
        width="57"
        height="57"
        rx="6"
        stroke={border}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <path
        d="M15 47V20.5H20.4L32 36.2L43.6 20.5H49V47H43.5V29.8L33.6 43H30.4L20.5 29.8V47H15Z"
        fill={fg}
      />
      <path
        d="M32 10.5L33.8 14.7L38 16.5L33.8 18.3L32 22.5L30.2 18.3L26 16.5L30.2 14.7L32 10.5Z"
        fill={star}
      />
    </svg>
  );
};
