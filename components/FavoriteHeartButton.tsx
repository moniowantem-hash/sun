'use client';

import React, { useState } from 'react';
import { Heart } from 'lucide-react';

interface FavoriteHeartButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  addLabel?: string;
  removeLabel?: string;
  size?: 'sm' | 'md';
  variant?: 'card' | 'modal';
  animationDelay?: string;
  className?: string;
}

/**
 * Frameless vector Favorite / Like heart toggle.
 *
 * - Zero circular, pill, or box backing: `background: transparent; border: 0; padding: 0;`
 *   so the heart SVG floats directly over the product photography.
 * - Hover scales `1 -> 1.15` with a soft crimson drop-shadow, and activating triggers
 *   a 320ms elastic spring pop (`0 -> 1.3 -> 0.92 -> 1`).
 */
export default function FavoriteHeartButton({
  isFavorite,
  onToggle,
  addLabel = 'Add to favorites',
  removeLabel = 'Remove from favorites',
  size = 'md',
  variant = 'card',
  animationDelay,
  className = '',
}: FavoriteHeartButtonProps) {
  const [popping, setPopping] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setPopping(!isFavorite);
    onToggle();
  };

  const iconSizeClass =
    variant === 'modal' || size === 'md'
      ? 'h-5 w-5'
      : 'h-[18px] w-[18px]';

  const variantClass =
    variant === 'modal'
      ? 'suncell-fav-btn suncell-fav-btn--modal modal-badge-pop'
      : 'suncell-fav-btn suncell-fav-btn--card';

  return (
    <button
      type="button"
      style={animationDelay ? { animationDelay } : undefined}
      onClick={handleClick}
      aria-label={isFavorite ? removeLabel : addLabel}
      aria-pressed={isFavorite}
      data-favorited={isFavorite ? 'true' : 'false'}
      className={`${variantClass} inline-flex items-center justify-center bg-transparent border-0 p-0 shadow-none pointer-events-auto focus-visible:outline-2 focus-visible:outline-[#FFB000] focus-visible:outline-offset-2 ${className}`}
    >
      <Heart
        strokeWidth={2.15}
        onAnimationEnd={() => setPopping(false)}
        className={`${iconSizeClass} suncell-fav-heart ${
          popping ? 'suncell-fav-heart--pop' : ''
        } ${
          isFavorite
            ? 'fill-[#FF224C] text-[#FF224C]'
            : variant === 'modal'
            ? 'text-[#0A192F] dark:text-white'
            : 'text-white'
        }`}
      />
    </button>
  );
}
