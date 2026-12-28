import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  fallbackTitle?: string;
  onClick?: () => void;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  category,
  className = '',
  fallbackTitle,
  onClick,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center p-5 text-center bg-[var(--bg-card)] text-[var(--text-muted)] ${className}`}
      >
        <ImageOff className="w-6 h-6 mb-2 opacity-50" />
        {category && <p className="text-[11px] mb-0.5">{category}</p>}
        <p className="text-xs font-medium text-[var(--text-secondary)] line-clamp-2">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      onClick={onClick}
      className={className}
    />
  );
};
