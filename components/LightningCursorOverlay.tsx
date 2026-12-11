'use client';

import React, { useEffect, useRef } from 'react';
import { Zap } from 'lucide-react';

/**
 * Single custom vector lightning-bolt mouse cursor (zero duplicate cursor layers,
 * zero bounding box). Uses `--suncell-lime` (#D4F128), matching the active Overview
 * navigation pill, and aligns its top tip directly to the pointer hotspot via translate3d.
 */
export default function LightningCursorOverlay() {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const el = cursorRef.current;
    if (!el) return;

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    let visible = false;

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
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }

      const hit = (e.target as HTMLElement | null)?.closest(
        'a, button, [role="button"], input, select, textarea, summary, .interactive-card, .heading-hover-word'
      );
      el.classList.toggle('is-interactive', Boolean(hit));
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        hide();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseout', onMouseOut);
    window.addEventListener('blur', hide);
    document.addEventListener('mouseleave', hide);

    return () => {
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('blur', hide);
      document.removeEventListener('mouseleave', hide);
    };
  }, []);

  return (
    <div ref={cursorRef} aria-hidden="true" className="lightning-cursor">
      <Zap
        className="lightning-cursor-glyph"
        fill="currentColor"
        stroke="#08142B"
        strokeWidth={1.35}
      />
    </div>
  );
}
