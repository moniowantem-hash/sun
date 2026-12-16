'use client';

import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Language } from '@/lib/types';

interface BackToTopButtonProps {
  lang: Language;
  label: string;
}

const SCROLL_SHOW_THRESHOLD_PX = 260;

export default function BackToTopButton({ lang, label }: BackToTopButtonProps) {
  const uid = useId().replace(/:/g, '');
  const [visible, setVisible] = useState(false);
  const progressPathRef = useRef<SVGPathElement | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return () => {};
      }
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    () => false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId: number | null = null;

    const syncScroll = () => {
      rafId = null;
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      const shouldShow =
        maxScroll > 120 && scrollTop >= SCROLL_SHOW_THRESHOLD_PX;
      setVisible((prev) => (prev === shouldShow ? prev : shouldShow));

      const progress =
        maxScroll > 8 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

      const pathEl = progressPathRef.current;
      if (pathEl) {
        pathEl.style.strokeDashoffset = `${1000 * (1 - progress)}`;
        pathEl.style.opacity = progress > 0.004 ? '1' : '0';
      }
    };

    const scheduleSync = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    const bodyObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleSync)
        : null;
    if (bodyObserver && document.body) {
      bodyObserver.observe(document.body);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      bodyObserver?.disconnect();
    };
  }, [lang]);

  const handleScrollToTop = () => {
    if (typeof window === 'undefined') return;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const isRtl = lang === 'ar';

  // G1-smooth outer rounded-hexagon contour starting dead-center at top apex (12 o'clock)
  const outerRingPath = isRtl
    ? 'M 44 7.70 Q 40.94 7.70 37.88 9.40 L 14.12 22.60 Q 8 26 8 33 L 8 71 Q 8 78 14.12 81.40 L 37.88 94.60 Q 44 98 50.12 94.60 L 73.88 81.40 Q 80 78 80 71 L 80 33 Q 80 26 73.88 22.60 L 50.12 9.40 Q 47.06 7.70 44 7.70 Z'
    : 'M 44 7.70 Q 47.06 7.70 50.12 9.40 L 73.88 22.60 Q 80 26 80 33 L 80 71 Q 80 78 73.88 81.40 L 50.12 94.60 Q 44 98 37.88 94.60 L 14.12 81.40 Q 8 78 8 71 L 8 33 Q 8 26 14.12 22.60 L 37.88 9.40 Q 40.94 7.70 44 7.70 Z';

  // Equidistant inner faceted watermelon-pink shield contour
  const innerShieldPath =
    'M 44 16.49 Q 46.60 16.49 49.20 17.99 L 65.80 27.51 Q 71 30.5 71 36.5 L 71 67.5 Q 71 73.5 65.80 76.49 L 49.20 86.01 Q 44 89 38.80 86.01 L 22.20 76.49 Q 17 73.5 17 67.5 L 17 36.5 Q 17 30.5 22.20 27.51 L 38.80 17.99 Q 41.40 16.49 44 16.49 Z';

  // Slightly inset beveled inner facet line
  const innerBevelPath =
    'M 44 19.6 Q 46.2 19.6 48.5 20.9 L 63.4 29.4 Q 67.8 32 67.8 37.2 L 67.8 66.8 Q 67.8 72 63.4 74.6 L 48.5 83.1 Q 44 85.7 39.5 83.1 L 24.6 74.6 Q 20.2 72 20.2 66.8 L 20.2 37.2 Q 20.2 32 24.6 29.4 L 39.5 20.9 Q 41.8 19.6 44 19.6 Z';

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={label}
      title={label}
      data-visible={visible ? 'true' : 'false'}
      className={`suncell-back-to-top fixed bottom-5 end-4 sm:bottom-6 sm:end-6 z-[60] bg-transparent border-0 p-0 shadow-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF224C]/70 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-full ${
        visible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
      }`}
    >
      <svg
        width="64"
        height="76"
        viewBox="0 0 88 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block w-[58px] h-[68px] sm:w-[64px] sm:h-[76px] overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Glossy watermelon-pink glass shield gradient */}
          <linearGradient
            id={`shield-grad-${uid}`}
            x1="16"
            y1="16"
            x2="72"
            y2="90"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FF718B" />
            <stop offset="46%" stopColor="#FF224C" />
            <stop offset="100%" stopColor="#D61138" />
          </linearGradient>

          {/* Diagonal top glass specular highlight */}
          <linearGradient
            id={`glass-sheen-${uid}`}
            x1="20"
            y1="16"
            x2="58"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.44" />
            <stop offset="55%" stopColor="#FFB8C6" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FF224C" stopOpacity="0" />
          </linearGradient>

          {/* Outer faceted shield rim highlight */}
          <linearGradient
            id={`bevel-rim-${uid}`}
            x1="18"
            y1="18"
            x2="70"
            y2="86"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFE5EA" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#FF7A93" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#8E0824" stopOpacity="0.55" />
          </linearGradient>

          {/* Sculpted 3D lightning-bolt shading */}
          <linearGradient
            id={`bolt-face-${uid}`}
            x1="31"
            y1="30"
            x2="56"
            y2="74"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFE9EE" />
            <stop offset="42%" stopColor="#FF8FA4" />
            <stop offset="100%" stopColor="#E11B42" />
          </linearGradient>

          <linearGradient
            id={`bolt-highlight-${uid}`}
            x1="31"
            y1="31"
            x2="48"
            y2="55"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FFD2DB" stopOpacity="0.25" />
          </linearGradient>

          <filter
            id={`bolt-depth-${uid}`}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
          >
            <feDropShadow
              dx="0"
              dy="2.2"
              stdDeviation="1.8"
              floodColor="#6E041B"
              floodOpacity="0.52"
            />
          </filter>

          <filter
            id={`ring-glow-${uid}`}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
          >
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="2.4"
              floodColor="#FF224C"
              floodOpacity="0.62"
            />
          </filter>

          <clipPath id={`shield-clip-${uid}`}>
            <path d={innerShieldPath} />
          </clipPath>
        </defs>

        {/* Faint Watermelon Perimeter Track */}
        <path
          d={outerRingPath}
          fill="none"
          stroke="#FF224C"
          strokeOpacity="0.22"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Dynamic Watermelon-Pink Scroll Progress Outline */}
        <path
          ref={progressPathRef}
          d={outerRingPath}
          pathLength={1000}
          fill="none"
          stroke="#FF224C"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={1000}
          strokeDashoffset={1000}
          filter={`url(#ring-glow-${uid})`}
          style={{ opacity: 0 }}
        />

        {/* Glossy Watermelon Hexagonal Glass Shield */}
        <path
          d={innerShieldPath}
          fill={`url(#shield-grad-${uid})`}
          stroke="#FF9EB0"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />

        {/* Upper Glass Specular Sheen */}
        <g clipPath={`url(#shield-clip-${uid})`}>
          <path
            d="M 12 14 L 74 14 L 62 56 Q 38 46 14 58 Z"
            fill={`url(#glass-sheen-${uid})`}
          />
        </g>

        {/* Inner Faceted Bevel Frame */}
        <path
          d={innerBevelPath}
          fill="none"
          stroke={`url(#bevel-rim-${uid})`}
          strokeWidth="1.4"
        />

        {/* Sculpted 3D Faceted Lightning Bolt Emblem */}
        <g filter={`url(#bolt-depth-${uid})`}>
          <path
            d="M 48.8 30.5 L 30.8 54.6 L 42.6 54.6 L 38.6 73.5 L 57.2 48.4 L 45.2 48.4 Z"
            fill={`url(#bolt-face-${uid})`}
            stroke="#FFE5EA"
            strokeOpacity="0.72"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Sculpted Upper-Left Specular Facet */}
          <path
            d="M 48.3 31.6 L 32.1 53.7 L 43.3 53.7 L 44.8 48.6 L 44.1 48.6 Z"
            fill={`url(#bolt-highlight-${uid})`}
          />
        </g>
      </svg>
    </button>
  );
}
