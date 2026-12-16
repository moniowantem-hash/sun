'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import { AppView, Language } from '@/lib/types';
import { Translations } from '@/lib/i18n';

export type DockModalType = 'favorites' | 'cart' | null;

interface FloatingBottomActionBarProps {
  lang: Language;
  t: Translations;
  activeView: AppView;
  favoritesCount: number;
  cartCount: number;
  cartPulseKey: number;
  activeModal: DockModalType;
  aiOpen: boolean;
  cartButtonRef: React.RefObject<HTMLButtonElement | null>;
  aiButtonRef: React.RefObject<HTMLButtonElement | null>;
  onOpenFavorites: () => void;
  onOpenCart: () => void;
  onToggleAi: () => void;
}

export default function FloatingBottomActionBar({
  lang,
  t,
  activeView,
  favoritesCount,
  cartCount,
  cartPulseKey,
  activeModal,
  aiOpen,
  cartButtonRef,
  aiButtonRef,
  onOpenFavorites,
  onOpenCart,
  onToggleAi,
}: FloatingBottomActionBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = lang === 'ar';
  const cartIconWrapRef = useRef<HTMLSpanElement | null>(null);
  const cartBadgeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (cartPulseKey === 0) return;
    const bounceFrames: Keyframe[] = [
      { transform: 'scale(1)' },
      { transform: 'scale(1.24)', offset: 0.36 },
      { transform: 'scale(0.95)', offset: 0.72 },
      { transform: 'scale(1)' },
    ];
    const badgeFrames: Keyframe[] = [
      { transform: 'scale(1)' },
      { transform: 'scale(1.3)', offset: 0.38 },
      { transform: 'scale(0.94)', offset: 0.74 },
      { transform: 'scale(1)' },
    ];
    if (!prefersReducedMotion) {
      cartButtonRef.current?.animate?.(bounceFrames, {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
      cartIconWrapRef.current?.animate?.(bounceFrames, {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
      cartBadgeRef.current?.animate?.(badgeFrames, {
        duration: 380,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      });
    }
  }, [cartPulseKey, prefersReducedMotion, cartButtonRef]);

  const isLoadStudio = activeView === 'studio';
  const hoverAnim = prefersReducedMotion ? undefined : { y: -2, scale: 1.07 };
  const tapAnim = prefersReducedMotion ? undefined : { scale: 0.92 };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      aria-hidden={isLoadStudio}
      className="fixed inset-x-0 bottom-4 sm:bottom-5 z-[60] flex justify-center pointer-events-none px-4"
    >
      <motion.nav
        aria-label={t.dock.barAriaLabel}
        aria-hidden={isLoadStudio}
        initial={
          isLoadStudio
            ? { opacity: 0, y: 20, scale: 0.96 }
            : prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 16, scale: 0.94 }
        }
        animate={
          isLoadStudio
            ? prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 20, scale: 0.96 }
            : prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.14 }
            : { duration: isLoadStudio ? 0.27 : 0.3, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ willChange: 'transform, opacity' }}
        className={`${
          isLoadStudio ? 'pointer-events-none' : 'pointer-events-auto'
        } rounded-full px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center gap-2.5 sm:gap-3.5 bg-[#FFFDF7]/94 dark:bg-[#081326]/92 backdrop-blur-xl border border-[#E6DEC8] dark:border-[#FFB000]/30 shadow-[0_16px_40px_-10px_rgba(8,20,43,0.24),0_2px_12px_-2px_rgba(255,176,0,0.16)]`}
      >
        {/* 1. Favorites — Heart Icon */}
        <motion.button
          type="button"
          onClick={onOpenFavorites}
          tabIndex={isLoadStudio ? -1 : 0}
          whileHover={hoverAnim}
          whileTap={tapAnim}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          aria-label={t.dock.favoritesLabel}
          aria-pressed={activeModal === 'favorites'}
          title={t.dock.favoritesLabel}
          className={`relative h-11 w-11 sm:h-12 sm:w-12 rounded-full flex items-center justify-center transition-colors border ${
            activeModal === 'favorites'
              ? 'bg-[#FF224C]/16 border-[#FF224C]/55 ring-2 ring-[#FF224C]/35'
              : 'bg-[#FF224C]/8 dark:bg-[#FF224C]/14 border-[#FF224C]/15 hover:bg-[#FF224C]/15'
          }`}
        >
          <Heart
            className={`h-5 w-5 text-[#FF224C] transition-transform ${
              favoritesCount > 0 || activeModal === 'favorites'
                ? 'fill-[#FF224C]'
                : ''
            }`}
          />
          {favoritesCount > 0 && (
            <span className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#081326] dark:bg-[#FFB000] text-[#D4F128] dark:text-[#081326] text-[10px] font-mono-num font-bold flex items-center justify-center shadow-sm border border-[#FFFDF7] dark:border-[#081326]">
              {favoritesCount > 99 ? '99+' : favoritesCount}
            </span>
          )}
        </motion.button>

        {/* 2. Shopping Cart — Bag Icon with Count Badge & Arrival Pulse */}
        <motion.button
          ref={cartButtonRef}
          type="button"
          onClick={onOpenCart}
          tabIndex={isLoadStudio ? -1 : 0}
          whileHover={hoverAnim}
          whileTap={tapAnim}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          aria-label={t.dock.cartLabel}
          aria-pressed={activeModal === 'cart'}
          title={t.dock.cartLabel}
          className={`relative h-11 w-11 sm:h-12 sm:w-12 rounded-full flex items-center justify-center transition-colors border ${
            activeModal === 'cart'
              ? 'bg-[#081326] text-[#D4F128] border-[#081326] dark:bg-[#FFB000] dark:text-[#081326] dark:border-[#FFB000] ring-2 ring-[#FFB000]/45'
              : 'bg-[#0A192F]/6 dark:bg-white/10 text-[#081326] dark:text-[#FFFDF7] border-[#E6DEC8]/80 dark:border-white/15 hover:bg-[#0A192F]/12 dark:hover:bg-white/18'
          }`}
        >
          {cartPulseKey > 0 && (
            <span
              key={`cart-ring-${cartPulseKey}`}
              aria-hidden="true"
              className="suncell-cart-arrival-ring"
            />
          )}
          <span ref={cartIconWrapRef} className="inline-flex items-center justify-center">
            <ShoppingBag className="h-5 w-5" />
          </span>
          {cartCount > 0 && (
            <span
              ref={cartBadgeRef}
              className="absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF224C] text-white text-[10px] font-mono-num font-bold flex items-center justify-center shadow-sm border border-[#FFFDF7] dark:border-[#081326]"
            >
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </motion.button>

        {/* 3. AI Assistant — Golden Sparkles Button (Zero-CLS Slot + Smooth Organic Enter/Exit) */}
        <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 flex items-center justify-center">
          <motion.button
            ref={aiButtonRef}
            type="button"
            onClick={onToggleAi}
            tabIndex={isLoadStudio || aiOpen ? -1 : 0}
            aria-hidden={isLoadStudio || aiOpen}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.86 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: aiOpen ? 0 : 1 }
                : aiOpen
                  ? { opacity: 0, y: 6, scale: 0.84 }
                  : { opacity: 1, y: 0, scale: 1 }
            }
            whileHover={!aiOpen ? hoverAnim : undefined}
            whileTap={!aiOpen ? tapAnim : undefined}
            transition={
              prefersReducedMotion
                ? { duration: 0.14 }
                : aiOpen
                  ? { duration: 0.29, ease: [0.25, 0.8, 0.25, 1] }
                  : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
            }
            aria-label={t.dock.aiAssistantLabel}
            aria-expanded={aiOpen}
            title={t.dock.aiAssistantLabel}
            style={{ willChange: 'transform, opacity' }}
            className={`relative h-11 w-11 sm:h-12 sm:w-12 rounded-full flex items-center justify-center transition-colors duration-200 border ${
              isLoadStudio || aiOpen
                ? 'pointer-events-none bg-[#081326] text-[#FFB000] border-[#FFB000] ring-2 ring-[#FFB000]/65 shadow-[0_0_18px_rgba(255,176,0,0.45)]'
                : 'pointer-events-auto bg-gradient-to-br from-[#FFF4D2] via-[#FFE8A3] to-[#FFD66B] dark:from-[#FFB000]/28 dark:via-[#FF9A00]/18 dark:to-[#0D2240] text-[#9A5B00] dark:text-[#FFB000] border-[#FFB000]/65 hover:border-[#FFB000] shadow-sm'
            }`}
          >
            <Sparkles
              className={`h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                aiOpen ? 'scale-110 rotate-12' : ''
              }`}
            />
          </motion.button>
        </div>
      </motion.nav>
    </div>
  );
}
