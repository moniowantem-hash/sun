'use client';

import React from 'react';

interface LiquidWaveFillProps {
  compact?: boolean;
}

export default function LiquidWaveFill({ compact = false }: LiquidWaveFillProps) {
  const waveHeightClass = compact ? 'h-[14px]' : 'h-[26px]';

  return (
    <span aria-hidden="true" className="suncell-budget-liquid-clip">
      <span className="suncell-budget-liquid-riser suncell-budget-liquid-riser--back">
        <span className="suncell-budget-liquid-stream suncell-budget-liquid-stream--back">
          <svg
            viewBox="0 0 720 28"
            preserveAspectRatio="none"
            className={`block ${waveHeightClass} w-full shrink-0`}
          >
            <path
              d="M 0 14 C 22 14, 38 3, 60 3 C 84 3, 102 22, 126 22 C 150 22, 168 6, 192 6 C 214 6, 232 20, 256 20 C 278 20, 294 4, 316 4 C 334 4, 344 14, 360 14 C 382 14, 398 3, 420 3 C 444 3, 462 22, 486 22 C 510 22, 528 6, 552 6 C 574 6, 592 20, 616 20 C 638 20, 654 4, 676 4 C 694 4, 704 14, 720 14 L 720 28 L 0 28 Z"
              fill="currentColor"
            />
          </svg>
          <span className="block w-full flex-1 -mt-px bg-current" />
        </span>
      </span>
      <span className="suncell-budget-liquid-riser suncell-budget-liquid-riser--front">
        <span className="suncell-budget-liquid-stream suncell-budget-liquid-stream--front">
          <svg
            viewBox="0 0 720 28"
            preserveAspectRatio="none"
            className={`block ${waveHeightClass} w-full shrink-0`}
          >
            <path
              d="M 0 5 C 24 5, 40 23, 64 23 C 88 23, 106 8, 128 8 C 148 8, 168 19, 188 19 C 208 19, 228 3, 250 3 C 272 3, 288 21, 308 21 C 328 21, 342 5, 360 5 C 384 5, 400 23, 424 23 C 448 23, 466 8, 488 8 C 508 8, 528 19, 548 19 C 568 19, 588 3, 610 3 C 632 3, 648 21, 668 21 C 688 21, 702 5, 720 5 L 720 28 L 0 28 Z"
              fill="currentColor"
            />
          </svg>
          <span className="block w-full flex-1 -mt-px bg-current" />
        </span>
      </span>
    </span>
  );
}
