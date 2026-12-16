'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Globe, Menu, Moon, Settings, Sun, X } from 'lucide-react';
import {
  getPopoverFlipVariants,
  getReverseCardDealVariants,
} from '@/lib/studio-motion';
import {
  AppView,
  Language,
  RoomNode,
  SellerSession,
  SolarComponent,
  SolarStore,
  ThemeMode,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import HeaderSearchBar from './HeaderSearchBar';
import SunCellLogo from './SunCellLogo';
import SolarContourBackdrop from './SolarContourBackdrop';
import AccountCapsule from './AccountCapsule';

export interface AccountModalOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
}

interface AuroraShellProps {
  lang: Language;
  theme: ThemeMode;
  activeView: AppView;
  t: Translations;
  session: SellerSession;
  accountModalOpen: boolean;
  settingsOpenSignal?: number;
  inventory?: SolarComponent[];
  stores?: SolarStore[];
  rooms?: RoomNode[];
  onToggleLang: () => void;
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onNavigate: (view: AppView) => void;
  onVisitStore?: (storeId: string) => void;
  onInspectProduct?: (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
  onOpenAccountFromCapsule: (
    originRect: AccountModalOrigin | null,
    getLiveRect: () => AccountModalOrigin | null
  ) => void;
  children: React.ReactNode;
}

export default function AuroraShell({
  lang,
  theme,
  activeView,
  t,
  session,
  accountModalOpen,
  settingsOpenSignal = 0,
  inventory = [],
  stores = [],
  rooms = [],
  onToggleLang,
  onToggleTheme,
  onNavigate,
  onVisitStore,
  onInspectProduct,
  onOpenAccountFromCapsule,
  children,
}: AuroraShellProps) {
  const prefersReducedMotion = useReducedMotion();
  const popoverFlipVariants = useMemo(
    () => getPopoverFlipVariants(prefersReducedMotion),
    [prefersReducedMotion]
  );
  const cardDealVariants = useMemo(
    () => getReverseCardDealVariants(prefersReducedMotion),
    [prefersReducedMotion]
  );

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchCollapseSignal, setSearchCollapseSignal] = useState(0);
  const [popoverCoords, setPopoverCoords] = useState<PopoverCoords | null>(null);
  const [pillSize, setPillSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [hasScrollablePage, setHasScrollablePage] = useState(false);

  const settingsRef = useRef<HTMLDivElement>(null);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const accountCapsuleRef = useRef<HTMLButtonElement>(null);
  const navPillRef = useRef<HTMLDivElement>(null);
  const progressPathRef = useRef<SVGPathElement>(null);

  const measurePopoverCoords = useCallback((): PopoverCoords | null => {
    const btn = settingsBtnRef.current;
    if (!btn) return null;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const width = Math.min(308, vw - 24);
    const isRtl = document.documentElement.dir === 'rtl' || lang === 'ar';
    const preferredLeft = isRtl ? rect.left : rect.right - width;
    const clampedLeft = Math.max(
      12,
      Math.min(preferredLeft, vw - width - 12)
    );
    const top = rect.bottom + 10;
    const estHeight = popoverRef.current?.offsetHeight || 336;
    const scaleX = Math.max(0.08, Math.min(1, rect.width / width));
    const scaleY = Math.max(0.08, Math.min(1, rect.height / estHeight));
    const originX = (rect.left - clampedLeft) / Math.max(0.01, 1 - scaleX);
    const originY = (rect.top - top) / Math.max(0.01, 1 - scaleY);
    return {
      top,
      left: clampedLeft,
      width,
      originX,
      originY,
      scaleX,
      scaleY,
    };
  }, [lang]);

  useEffect(() => {
    if (settingsOpenSignal > 0) {
      queueMicrotask(() => {
        const measured = measurePopoverCoords();
        if (measured) setPopoverCoords(measured);
        setSettingsOpen(true);
        setSearchCollapseSignal((c) => c + 1);
        setMobileMenuOpen(false);
      });
    }
  }, [settingsOpenSignal, measurePopoverCoords]);

  useEffect(() => {
    if (!settingsOpen) return;

    const updatePosition = () => {
      const measured = measurePopoverCoords();
      if (measured) {
        setPopoverCoords(measured);
      }
    };

    const rafId = requestAnimationFrame(updatePosition);

    const handlePointerDown = (e: MouseEvent) => {
      if (accountModalOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        (target && target.closest('[data-suncell-account-overlay]')) ||
        (target && settingsRef.current?.contains(target)) ||
        (target && popoverRef.current?.contains(target))
      ) {
        return;
      }
      setSettingsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (accountModalOpen) return;
      if (e.key === 'Escape') {
        setSettingsOpen(false);
      }
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [settingsOpen, accountModalOpen, measurePopoverCoords]);

  // Track exact outer dimensions of the top bar pill for the perimeter progress border
  useEffect(() => {
    const el = navPillRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      setPillSize((prev) =>
        Math.abs(prev.width - rect.width) < 0.5 &&
        Math.abs(prev.height - rect.height) < 0.5
          ? prev
          : { width: rect.width, height: rect.height }
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lang, activeView]);

  // Smooth rAF scroll-progress updater (0% -> 100%) driving SVG strokeDashoffset with zero scroll re-renders
  useEffect(() => {
    let rafId: number | null = null;

    const syncScrollProgress = () => {
      rafId = null;
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const scrollable = maxScroll > 8;
      setHasScrollablePage((prev) => (prev === scrollable ? prev : scrollable));

      const progress = scrollable
        ? Math.min(1, Math.max(0, scrollTop / maxScroll))
        : 0;

      const pathEl = progressPathRef.current;
      if (pathEl) {
        const dashOffset = 1000 * (1 - progress);
        pathEl.style.strokeDashoffset = `${dashOffset}`;
        pathEl.style.opacity = progress > 0.002 ? '1' : '0';
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(syncScrollProgress);
    };

    syncScrollProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const bodyObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null;
    if (bodyObserver && document.body) {
      bodyObserver.observe(document.body);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      bodyObserver?.disconnect();
    };
  }, [activeView, lang, pillSize.width, pillSize.height]);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: t.nav.overview },
    { id: 'studio', label: t.nav.studio },
    { id: 'optimizer', label: t.nav.optimizer },
    { id: 'marketplace', label: t.nav.marketplace },
    { id: 'monitor', label: t.nav.monitor },
    { id: 'supplier', label: t.nav.supplier },
    { id: 'about', label: t.nav.about },
  ];

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setSettingsOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isStudio = activeView === 'studio';

  return (
    <div
      className={`relative flex flex-col selection:bg-[#FF9A00]/30 ${
        isStudio ? 'h-[100dvh] overflow-hidden bg-[var(--cad-shell-bg)]' : 'min-h-screen'
      }`}
    >
      {/* Aurora UI Backdrop + Whisper-Quiet Solar Irradiance Contours */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="aurora-blob-a absolute -top-32 -start-24 h-[32rem] w-[32rem] rounded-full bg-[#FFB000]/16 dark:bg-[#FFB000]/14 blur-[110px]" />
        <div className="aurora-blob-b absolute top-1/4 -end-28 h-[34rem] w-[34rem] rounded-full bg-[#08142B]/8 dark:bg-[#0B356D]/40 blur-[120px]" />
        <div className="aurora-blob-a absolute bottom-0 start-1/3 h-[24rem] w-[24rem] rounded-full bg-[#FF2A55]/8 dark:bg-[#FF2A55]/10 blur-[120px]" />
        <SolarContourBackdrop />
      </div>

      {/* Capsule Liquid Glass Top Bar — Clean Nav + Single Settings Popover Control */}
      <header
        className={`${
          isStudio ? 'relative shrink-0 pt-2.5 pb-2' : 'sticky top-3'
        } z-40 mx-auto w-full max-w-[1440px] px-4 sm:px-6`}
      >
        <div
          ref={navPillRef}
          className="liquid-glass rounded-full px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3"
        >
          {/* Scroll-Driven Perimeter Progress Border (--accent-watermelon: #FF224C) */}
          {pillSize.width > 0 && pillSize.height > 0 && (() => {
            const sw = 2.5;
            const half = sw / 2;
            const w = pillSize.width;
            const h = pillSize.height;
            const r = Math.max(0, (h - sw) / 2);
            const leftX = half + r;
            const rightX = Math.max(leftX, w - half - r);
            const topY = half;
            const bottomY = h - half;
            const cx = w / 2;
            const isRtl = lang === 'ar';

            const perimeterPath = isRtl
              ? `M ${cx} ${topY} L ${leftX} ${topY} A ${r} ${r} 0 0 0 ${leftX} ${bottomY} L ${rightX} ${bottomY} A ${r} ${r} 0 0 0 ${rightX} ${topY} Z`
              : `M ${cx} ${topY} L ${rightX} ${topY} A ${r} ${r} 0 0 1 ${rightX} ${bottomY} L ${leftX} ${bottomY} A ${r} ${r} 0 0 1 ${leftX} ${topY} Z`;

            return (
              <svg
                aria-hidden="true"
                width={w}
                height={h}
                viewBox={`0 0 ${w} ${h}`}
                className="pointer-events-none absolute inset-0 overflow-visible z-10"
              >
                {hasScrollablePage && (
                  <path
                    d={perimeterPath}
                    fill="none"
                    stroke="var(--accent-watermelon, #FF224C)"
                    strokeWidth={1.5}
                    strokeOpacity={0.16}
                  />
                )}
                <path
                  ref={progressPathRef}
                  d={perimeterPath}
                  pathLength={1000}
                  fill="none"
                  stroke="var(--accent-watermelon, #FF224C)"
                  strokeWidth={sw}
                  strokeLinecap="round"
                  strokeDasharray={1000}
                  strokeDashoffset={1000}
                  style={{ opacity: 0 }}
                />
              </svg>
            );
          })()}
          {/* Brand Logo linking back to Overview/Home — Direct Transparent Engraved Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center bg-transparent border-0 shadow-none px-1 sm:px-2 py-0 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF224C]/60 rounded-lg shrink-0"
            aria-label={t.brandName}
          >
            <SunCellLogo />
          </button>

          {/* Concise Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-0.5 xl:gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-nav-id={item.id}
                  data-active-nav={isActive ? 'true' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-2.5 xl:px-3.5 py-2 rounded-full text-[13px] xl:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--suncell-navy-deep)] text-[var(--suncell-lime)] shadow-sm dark:bg-[var(--suncell-amber)] dark:text-[var(--suncell-navy-deep)]'
                      : 'text-[var(--suncell-navy)]/80 hover:text-[var(--suncell-navy)] hover:bg-[var(--suncell-navy)]/6 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Expandable Search + Consolidated Settings Button + Mobile Drawer Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <HeaderSearchBar
              lang={lang}
              t={t}
              activeView={activeView}
              inventory={inventory}
              stores={stores}
              rooms={rooms}
              forceCollapseSignal={searchCollapseSignal}
              onExpandStart={() => {
                setSettingsOpen(false);
                setMobileMenuOpen(false);
              }}
              onNavigate={handleNavClick}
              onVisitStore={onVisitStore}
              onInspectProduct={onInspectProduct}
            />

            <div ref={settingsRef} className="relative">
              <button
                ref={settingsBtnRef}
                type="button"
                onClick={() => {
                  const measured = measurePopoverCoords();
                  if (measured) setPopoverCoords(measured);
                  setSettingsOpen((prev) => {
                    const next = !prev;
                    if (next) {
                      setSearchCollapseSignal((c) => c + 1);
                      setMobileMenuOpen(false);
                    }
                    return next;
                  });
                }}
                aria-label={t.global.settings}
                aria-expanded={settingsOpen}
                aria-haspopup="menu"
                className={`h-10 w-10 rounded-full bg-[var(--suncell-navy-deep)] text-[var(--suncell-lime)] border border-[var(--suncell-lime)]/30 shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-[1.04] hover:ring-2 hover:ring-[var(--suncell-watermelon)]/60 ${
                  settingsOpen
                    ? 'ring-2 ring-[var(--suncell-lime)]/70'
                    : ''
                }`}
              >
                <Settings
                  className={`h-4.5 w-4.5 transition-transform duration-300 ${
                    settingsOpen ? 'rotate-45' : ''
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`lg:hidden liquid-glass rounded-full h-10 w-10 flex items-center justify-center shrink-0 transition-colors ${
                mobileMenuOpen
                  ? 'suncell-close-btn'
                  : 'text-[#08142B] dark:text-white'
              }`}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4 suncell-close-icon stroke-[2.25]" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Capsule Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 liquid-glass rounded-3xl p-3 flex flex-wrap gap-2">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#08142B] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#08142B]'
                      : 'bg-white/60 dark:bg-white/5 text-[#08142B] dark:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Detached Fixed Floating Settings Popover — Gear-Anchored FLIP + Card Deal */}
      <AnimatePresence>
        {settingsOpen && popoverCoords && (
          <motion.div
            key="settings-popover"
            ref={popoverRef}
            role="menu"
            aria-label={t.global.settings}
            variants={popoverFlipVariants}
            custom={{
              scaleX: popoverCoords.scaleX,
              scaleY: popoverCoords.scaleY,
            }}
            initial="closed"
            animate="open"
            exit="closed"
            style={{
              position: 'fixed',
              top: popoverCoords.top,
              left: popoverCoords.left,
              width: popoverCoords.width,
              zIndex: 65,
              transformOrigin: `${popoverCoords.originX.toFixed(1)}px ${popoverCoords.originY.toFixed(1)}px`,
            }}
            className="overflow-hidden rounded-3xl bg-[#FFFDF7]/95 dark:bg-[#081326]/95 backdrop-blur-xl border border-[#E6DEC8] dark:border-white/15 border-b-2 border-b-[#FFB000]/45 p-4 shadow-2xl space-y-3.5"
          >
            <motion.div
              variants={cardDealVariants}
              custom={{ index: 0, total: 6, isHeader: true }}
              className="flex items-center justify-between border-b border-[#0A192F]/10 dark:border-white/10 pb-2.5"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A192F] dark:text-white flex items-center gap-1.5">
                <Settings className="h-3.5 w-3.5 text-[#FFB000]" />
                {t.global.settings}
              </span>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close settings"
                className="suncell-close-btn rounded-full min-w-[28px] min-h-[28px] p-1.5 flex items-center justify-center shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>

            {/* Language Switcher */}
            <div className="space-y-1.5">
              <motion.span
                variants={cardDealVariants}
                custom={{ index: 1, total: 6 }}
                className="text-[11px] font-bold text-[#0A192F]/70 dark:text-slate-300 flex items-center gap-1.5"
              >
                <Globe className="h-3.5 w-3.5 text-[#FFB000]" />
                {t.global.languageLabel}
              </motion.span>
              <motion.div
                variants={cardDealVariants}
                custom={{ index: 2, total: 6 }}
                className="grid grid-cols-2 gap-1.5 rounded-full bg-[#0A192F]/6 dark:bg-white/8 p-1"
              >
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang === 'en'}
                  onClick={() => {
                    if (lang !== 'en') onToggleLang();
                  }}
                  className={`rounded-full py-1.5 px-3 text-xs font-bold transition-colors ${
                    lang === 'en'
                      ? 'bg-[#081326] text-[#D4F128] shadow-sm dark:bg-[#FFB000] dark:text-[#081326]'
                      : 'text-[#0A192F]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang === 'ar'}
                  onClick={() => {
                    if (lang !== 'ar') onToggleLang();
                  }}
                  className={`rounded-full py-1.5 px-3 text-xs font-bold transition-colors ${
                    lang === 'ar'
                      ? 'bg-[#081326] text-[#D4F128] shadow-sm dark:bg-[#FFB000] dark:text-[#081326]'
                      : 'text-[#0A192F]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  <span lang="ar">العربية</span>
                </button>
              </motion.div>
            </div>

            {/* Appearance / Theme Switcher */}
            <div className="space-y-1.5">
              <motion.span
                variants={cardDealVariants}
                custom={{ index: 3, total: 6 }}
                className="text-[11px] font-bold text-[#0A192F]/70 dark:text-slate-300 flex items-center gap-1.5"
              >
                {theme === 'light' ? (
                  <Sun className="h-3.5 w-3.5 text-[#FFB000]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[#D4F128]" />
                )}
                {t.global.themeLabel}
              </motion.span>
              <motion.div
                variants={cardDealVariants}
                custom={{ index: 4, total: 6 }}
                className="grid grid-cols-2 gap-1.5 rounded-full bg-[#0A192F]/6 dark:bg-white/8 p-1"
              >
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === 'light'}
                  onClick={(e) => {
                    if (theme !== 'light') onToggleTheme(e);
                  }}
                  className={`rounded-full py-1.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    theme === 'light'
                      ? 'bg-[#081326] text-[#D4F128] shadow-sm'
                      : 'text-[#0A192F]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  <span>{t.global.lightMode}</span>
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === 'dark'}
                  onClick={(e) => {
                    if (theme !== 'dark') onToggleTheme(e);
                  }}
                  className={`rounded-full py-1.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    theme === 'dark'
                      ? 'bg-[#FFB000] text-[#081326] shadow-sm'
                      : 'text-[#0A192F]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  <span>{t.global.darkMode}</span>
                </button>
              </motion.div>
            </div>

            {/* Account Entry Capsule */}
            <motion.div
              variants={cardDealVariants}
              custom={{ index: 5, total: 6 }}
              className="pt-2 border-t border-[#0A192F]/10 dark:border-white/10"
            >
              <AccountCapsule
                lang={lang}
                t={t}
                session={session}
                capsuleRef={accountCapsuleRef}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  const initialRect: AccountModalOrigin = {
                    left: r.left,
                    top: r.top,
                    width: r.width,
                    height: r.height,
                  };
                  const getLiveRect = (): AccountModalOrigin | null => {
                    const capEl = accountCapsuleRef.current;
                    if (capEl && capEl.isConnected) {
                      const cr = capEl.getBoundingClientRect();
                      if (cr.width > 0 && cr.height > 0) {
                        return {
                          left: cr.left,
                          top: cr.top,
                          width: cr.width,
                          height: cr.height,
                        };
                      }
                    }
                    const btnEl = settingsBtnRef.current;
                    if (btnEl && btnEl.isConnected) {
                      const br = btnEl.getBoundingClientRect();
                      return {
                        left: br.left,
                        top: br.top,
                        width: br.width,
                        height: br.height,
                      };
                    }
                    return initialRect;
                  };
                  onOpenAccountFromCapsule(initialRect, getLiveRect);
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Viewport */}
      {isStudio ? (
        <main className="relative z-10 flex-1 min-h-0 w-full overflow-hidden">
          {children}
        </main>
      ) : (
        <main className="relative z-10 flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 pt-6 pb-28">
          {children}
        </main>
      )}
    </div>
  );
}
