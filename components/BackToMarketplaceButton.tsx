'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import LiquidWaveFill from './LiquidWaveFill';

interface BackToMarketplaceButtonProps {
  label: string;
  onClick: () => void;
  className?: string;
}

export default function BackToMarketplaceButton({
  label,
  onClick,
  className = '',
}: BackToMarketplaceButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`liquid-glass suncell-budget-liquid-btn suncell-budget-liquid-btn--compact suncell-back-liquid-btn rounded-full px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF1A] ${className}`.trim()}
    >
      <LiquidWaveFill compact />
      <span className="relative z-10 inline-flex items-center gap-2 suncell-budget-liquid-label">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180 suncell-back-liquid-icon" />
        <span>{label}</span>
      </span>
    </button>
  );
}
