import React, { useState } from 'react';

interface ResponsiveImageProps {
  imageKey: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  aspectClassName?: string;
  width?: number;
  height?: number;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  imageKey,
  alt,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
  className = '',
  width = 1400,
  height = 768,
}) => {
  const [loaded, setLoaded] = useState(priority);
  const safeKey = imageKey || 'dolomites';
  const isDirectUrl =
    safeKey.startsWith('/') || safeKey.startsWith('http://') || safeKey.startsWith('https://');

  const src480 = `/images/${safeKey}-480.webp`;
  const src960 = isDirectUrl ? safeKey : `/images/${safeKey}-960.webp`;
  const src1400 = `/images/${safeKey}-1400.webp`;

  return (
    <img
      src={src960}
      srcSet={isDirectUrl ? undefined : `${src480} 480w, ${src960} 960w, ${src1400} 1400w`}
      sizes={isDirectUrl ? undefined : sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      // @ts-expect-error React 18 fetchpriority lowercase compatibility
      fetchpriority={priority ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-500 ${
        loaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    />
  );
};
