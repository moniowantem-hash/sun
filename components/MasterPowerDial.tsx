'use client';

import React, { useId } from 'react';
import { Power } from 'lucide-react';
import { Language } from '@/lib/types';

interface MasterPowerDialProps {
  masterPower: boolean;
  lang: Language;
  onLabel: string;
  offLabel: string;
  ariaLabel: string;
  onToggle: () => void;
}

/**
 * Industrial-grade Master Home Power Switch & Circular Hover Liquid-Fill Dial.
 * Hovering smoothly fills the outer ring clockwise with flowing energy without
 * altering power state; clicking toggles the global house power simulation.
 */
export default function MasterPowerDial({
  masterPower,
  lang,
  onLabel,
  offLabel,
  ariaLabel,
  onToggle,
}: MasterPowerDialProps) {
  const uid = useId().replace(/:/g, '');
  const flowMainId = `sc-dial-flow-main-${uid}`;
  const flowTrailId = `sc-dial-flow-trail-${uid}`;
  const statusText = masterPower ? onLabel : offLabel;

  return (
    <button
      type="button"
      aria-pressed={masterPower}
      aria-label={`${ariaLabel}: ${statusText}`}
      title={statusText}
      data-power-on={masterPower ? 'true' : 'false'}
      onClick={onToggle}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="suncell-power-dial-housing group/dial relative inline-flex h-8 w-8 items-center justify-center rounded-full bg-transparent border-0 shadow-none p-0 overflow-visible select-none shrink-0 transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF1A]/80 focus-visible:ring-offset-1 focus-visible:ring-offset-transparent"
    >
      <span className="sr-only">{statusText}</span>

      {/* Circular Precision Switch Dial */}
      <span className="suncell-power-dial-orb relative flex h-8 w-8 items-center justify-center rounded-full overflow-visible shrink-0">
        {/* SVG Circular Progress & Liquid-Energy Ring */}
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90 overflow-visible"
        >
          <defs>
            <linearGradient id={flowMainId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFB000" />
              <stop offset="52%" stopColor="#C6FF1A" />
              <stop offset="100%" stopColor="#FFFDF7" />
            </linearGradient>
            <linearGradient id={flowTrailId} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C6FF1A" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFB000" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Recessed Precision Track */}
          <circle
            cx="20"
            cy="20"
            r="17"
            fill="none"
            className="suncell-power-dial-track"
            strokeWidth="2.4"
          />

          {/* Persistent Power State Ring (Active lime indicator when ON; muted when OFF) */}
          <circle
            cx="20"
            cy="20"
            r="17"
            pathLength={100}
            fill="none"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={`suncell-power-dial-state-ring ${
              masterPower
                ? 'suncell-power-dial-state-ring--on'
                : 'suncell-power-dial-state-ring--off'
            }`}
          />

          {/* Trailing Soft Liquid Wave Edge (Hover Clockwise Fill) */}
          <circle
            cx="20"
            cy="20"
            r="17"
            pathLength={100}
            fill="none"
            stroke={`url(#${flowTrailId})`}
            strokeWidth="4"
            strokeLinecap="round"
            className="suncell-power-dial-hover-trail"
          />

          {/* Primary Flowing Liquid-Energy Arc (Hover Clockwise Fill) */}
          <circle
            cx="20"
            cy="20"
            r="17"
            pathLength={100}
            fill="none"
            stroke={`url(#${flowMainId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            className="suncell-power-dial-hover-fill"
          />
        </svg>

        {/* Tactile Deep-Navy Circular Control Core */}
        <span
          className={`suncell-power-dial-core relative z-10 flex h-[25px] w-[25px] items-center justify-center rounded-full border transition-all duration-300 ${
            masterPower
              ? 'bg-[#0A192F] text-[#C6FF1A] border-[#C6FF1A]/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_2px_8px_rgba(10,25,47,0.34)] dark:bg-[#0A192F] dark:text-[#C6FF1A] dark:border-[#C6FF1A]/70 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_0_10px_rgba(198,255,26,0.22)]'
              : 'bg-[#1E293B] text-slate-400 border-slate-500/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] dark:bg-[#0D2240]/90 dark:text-slate-500 dark:border-slate-600/75 dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]'
          }`}
        >
          {/* Subtle inner energy accumulation wash on hover */}
          <span
            aria-hidden="true"
            className="suncell-power-dial-core-wash pointer-events-none absolute inset-0 rounded-full"
          />
          <Power
            strokeWidth={2.4}
            className={`suncell-power-dial-icon relative z-10 h-3.5 w-3.5 transition-all duration-300 ${
              masterPower ? 'opacity-100' : 'opacity-65'
            }`}
          />
        </span>

        {/* Anchored Active/Inactive Status Indicator Dot */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-0.5 -end-0.5 z-20 h-2.5 w-2.5 rounded-full border-[1.5px] border-[#FFFDF7] dark:border-[#0A192F] transition-all duration-300 ${
            masterPower
              ? 'bg-[#C6FF1A] shadow-[0_0_8px_rgba(198,255,26,0.92)] scale-100'
              : 'bg-slate-400 dark:bg-slate-600 shadow-none scale-95'
          }`}
        />
      </span>
    </button>
  );
}
