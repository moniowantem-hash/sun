'use client';

import React, { useEffect, useRef, useState } from 'react';

const FALLBACK_LIME = '#D4F128';

/**
 * Single custom sharp angular lightning-bolt pointer cursor (zero duplicate
 * cursor layers, zero bounding box). Dynamically samples the vibrant lime-green
 * computed color from the active Overview navigation label (falling back to
 * `--suncell-lime`), pins the sharp top-left tip directly to (clientX, clientY),
 * and hides cleanly on mouseleave / touch / coarse-pointer input.
 */
export default function LightningCursorOverlay() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [limeColor, setLimeColor] = useState<string>(FALLBACK_LIME);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!pointerQuery.matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const sampleOverviewLime = () => {
      const activeOverview = document.querySelector<HTMLElement>(
        'nav button[data-nav-id="overview"][data-active-nav="true"]'
      );
      if (activeOverview && !root.classList.contains('dark')) {
        const computed = getComputedStyle(activeOverview).color;
        if (computed) {
          setLimeColor(computed);
          return;
        }
      }
      const tokenLime = getComputedStyle(root)
        .getPropertyValue('--suncell-lime')
        .trim();
      if (tokenLime) {
        setLimeColor(tokenLime);
      }
    };

    sampleOverviewLime();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;

    const show = () => {
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
    };

    const hide = () => {
      visible = false;
      el.style.opacity = '0';
      el.classList.remove('is-interactive');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        hide();
        return;
      }

      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      show();

      if (!reducedMotion.matches) {
        const hit = (e.target as HTMLElement | null)?.closest(
          'a, button, [role="button"], input, select, textarea, summary, .interactive-card, .heading-hover-word'
        );
        el.classList.toggle('is-interactive', Boolean(hit));
      } else {
        el.classList.remove('is-interactive');
      }
    };

    const onMouseEnter = (e: MouseEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      show();
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hide();
      }
    };

    const onPointerCapabilityChange = (ev: MediaQueryListEvent) => {
      if (!ev.matches) {
        root.classList.remove('has-custom-cursor');
        hide();
      } else {
        root.classList.add('has-custom-cursor');
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseout', onMouseOut);
    window.addEventListener('blur', hide);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);
    document.documentElement.addEventListener('mouseleave', hide);
    pointerQuery.addEventListener('change', onPointerCapabilityChange);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('blur', hide);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
      document.documentElement.removeEventListener('mouseleave', hide);
      pointerQuery.removeEventListener('change', onPointerCapabilityChange);
    };
  }, []);

  return (
    <div ref={cursorRef} aria-hidden="true" className="lightning-cursor">
      <svg
        viewBox="0 0 34 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="lightning-cursor-glyph"
        style={{ color: limeColor }}
      >
        <path
          d="M 2 2 L 28.6 14.3 L 21.6 18 L 30.9 31.7 L 16.6 16.8 L 21.8 14.2 L 7.1 7.2 L 13.5 13.8 L 8.7 16.5 L 15.5 21 L 9.5 24.2 Z"
          fill="currentColor"
          stroke="rgba(8, 19, 38, 0.42)"
          strokeWidth={0.9}
          strokeLinejoin="miter"
        />
      </svg>
    </div>
  );
}
