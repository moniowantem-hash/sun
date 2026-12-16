'use client';

import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

export interface QuantityPillProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (nextValue: number) => void;
  size?: 'xs' | 'sm' | 'md';
  decreaseLabel?: string;
  increaseLabel?: string;
  disabled?: boolean;
  className?: string;
}

interface StepAnimState {
  from: number;
  expectedTo: number;
  dir: 'inc' | 'dec';
  seq: number;
}

/**
 * Reusable SunCell animated capsule quantity selector.
 * Combines a subtle directional pill nudge, 180deg glyph spin, and
 * directional 3D X-axis flip + slide transition on every quantity change.
 */
export default function QuantityPill({
  value,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  onChange,
  size = 'sm',
  decreaseLabel = 'Decrease quantity',
  increaseLabel = 'Increase quantity',
  disabled = false,
  className = '',
}: QuantityPillProps) {
  const [stepAnim, setStepAnim] = useState<StepAnimState>({
    from: value,
    expectedTo: value,
    dir: 'inc',
    seq: 0,
  });

  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && value < max;

  const handleStep = (dir: 'inc' | 'dec') => {
    if (disabled) return;
    const rawNext = dir === 'inc' ? value + 1 : value - 1;
    const clampedNext = Math.max(min, Math.min(max, rawNext));
    if (clampedNext === value) return;

    setStepAnim((prev) => ({
      from: value,
      expectedTo: clampedNext,
      dir,
      seq: prev.seq + 1,
    }));
    onChange(clampedNext);
  };

  const hasActiveTransition =
    stepAnim.seq > 0 && stepAnim.expectedTo === value;
  const parity = stepAnim.seq % 2 === 0 ? 'a' : 'b';

  const pillNudgeClass = hasActiveTransition
    ? stepAnim.dir === 'inc'
      ? `sc-qty-nudge-right-${parity}`
      : `sc-qty-nudge-left-${parity}`
    : '';

  const minusSpinClass =
    hasActiveTransition && stepAnim.dir === 'dec'
      ? `sc-qty-spin-ccw-${parity}`
      : '';

  const plusSpinClass =
    hasActiveTransition && stepAnim.dir === 'inc'
      ? `sc-qty-spin-cw-${parity}`
      : '';

  const sizeConfig =
    size === 'xs'
      ? {
          pill: 'h-7 p-0.5 gap-0.5',
          btn: 'h-6 w-6',
          icon: 'h-3 w-3',
          viewport: 'w-6 h-5 text-[11.5px]',
        }
      : size === 'md'
      ? {
          pill: 'h-10 p-1 gap-1',
          btn: 'h-8 w-8',
          icon: 'h-4 w-4',
          viewport: 'w-8 h-7 text-sm',
        }
      : {
          pill: 'h-8 p-0.5 gap-0.5',
          btn: 'h-7 w-7',
          icon: 'h-3.5 w-3.5',
          viewport: 'w-7 h-6 text-xs',
        };

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Quantity selector"
      className={`sc-qty-pill inline-flex items-center rounded-full shrink-0 select-none border transition-all duration-200 ${sizeConfig.pill} ${
        disabled
          ? 'opacity-50 pointer-events-none'
          : ''
      } bg-[#FFFDF7] border-[#E6DEC8] text-[#0A192F] shadow-[0_4px_12px_-6px_rgba(10,25,47,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] hover:bg-white hover:border-[#FFB000]/55 hover:shadow-[0_6px_16px_-6px_rgba(10,25,47,0.18)] dark:bg-[#081326] dark:border-white/15 dark:text-[#F7F9FC] dark:shadow-[0_6px_16px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:bg-[#0D2240] dark:hover:border-[#D4F128]/45 ${pillNudgeClass} ${className}`}
    >
      {/* Minus / Decrement Button */}
      <button
        type="button"
        disabled={!canDecrease}
        onClick={() => handleStep('dec')}
        aria-label={decreaseLabel}
        className={`sc-qty-btn relative inline-flex items-center justify-center rounded-full touch-manipulation transition-all duration-200 ${sizeConfig.btn} text-[#0A192F]/80 hover:text-[#0A192F] hover:bg-[#0A192F]/8 active:scale-90 active:bg-[#FFB000]/25 dark:text-slate-200 dark:hover:text-[#D4F128] dark:hover:bg-white/10 dark:active:bg-[#D4F128]/20 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-current disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000]/75`}
      >
        <span
          className={`inline-flex items-center justify-center ${minusSpinClass}`}
        >
          <Minus strokeWidth={2.3} className={sizeConfig.icon} />
        </span>
      </button>

      {/* 3D Perspective Slide + Flip Quantity Viewport */}
      <span
        aria-live="polite"
        aria-atomic="true"
        className={`sc-qty-viewport relative inline-flex items-center justify-center overflow-hidden font-mono-num font-bold tabular-nums leading-none ${sizeConfig.viewport}`}
      >
        {hasActiveTransition && (
          <span
            key={`out-${stepAnim.seq}`}
            aria-hidden="true"
            className={`sc-qty-digit sc-qty-digit--out ${
              stepAnim.dir === 'inc' ? 'sc-qty-out-inc' : 'sc-qty-out-dec'
            }`}
          >
            {stepAnim.from}
          </span>
        )}
        <span
          key={hasActiveTransition ? `in-${stepAnim.seq}` : 'steady'}
          className={`sc-qty-digit ${
            hasActiveTransition
              ? stepAnim.dir === 'inc'
                ? 'sc-qty-in-inc'
                : 'sc-qty-in-dec'
              : ''
          }`}
        >
          {value}
        </span>
      </span>

      {/* Plus / Increment Button */}
      <button
        type="button"
        disabled={!canIncrease}
        onClick={() => handleStep('inc')}
        aria-label={increaseLabel}
        className={`sc-qty-btn relative inline-flex items-center justify-center rounded-full touch-manipulation transition-all duration-200 ${sizeConfig.btn} text-[#0A192F]/80 hover:text-[#0A192F] hover:bg-[#0A192F]/8 active:scale-90 active:bg-[#D4F128]/45 dark:text-slate-200 dark:hover:text-[#D4F128] dark:hover:bg-white/10 dark:active:bg-[#D4F128]/25 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-current disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F128]/80`}
      >
        <span
          className={`inline-flex items-center justify-center ${plusSpinClass}`}
        >
          <Plus strokeWidth={2.3} className={sizeConfig.icon} />
        </span>
      </button>
    </div>
  );
}
