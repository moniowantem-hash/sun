'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  ShoppingBag,
  Store,
  Wrench,
} from 'lucide-react';
import {
  AppView,
  Language,
  SolarComponent,
  SolarStore,
  SystemSizingResult,
  TechnicianProfile,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';
import LiquidWaveFill from './LiquidWaveFill';

interface AboutUsViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  stores: SolarStore[];
  inventory: SolarComponent[];
  technicians: TechnicianProfile[];
  onNavigate: (view: AppView) => void;
  onNavigateTechnicians: () => void;
}

interface FeaturePillar {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  meta: string;
  ctaLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  iconSurfaceClass: string;
  accentBarGradient: string;
  action: () => void;
}

export default function AboutUsView({
  lang,
  t,
  sizing,
  stores,
  inventory,
  technicians,
  onNavigate,
  onNavigateTechnicians,
}: AboutUsViewProps) {
  const [pressedCardId, setPressedCardId] = useState<string | null>(null);
  const cardsGridRef = useRef<HTMLDivElement>(null);

  const releaseCardPress = useCallback(() => {
    setPressedCardId(null);
  }, []);

  useEffect(() => {
    if (!pressedCardId) return;
    window.addEventListener('pointerup', releaseCardPress);
    window.addEventListener('pointercancel', releaseCardPress);
    return () => {
      window.removeEventListener('pointerup', releaseCardPress);
      window.removeEventListener('pointercancel', releaseCardPress);
    };
  }, [pressedCardId, releaseCardPress]);

  useEffect(() => {
    const grid = cardsGridRef.current;
    if (!grid) return;

    const updateCardScales = () => {
      const cards = grid.querySelectorAll<HTMLElement>('.about-feature-card');
      cards.forEach((card) => {
        const w = card.offsetWidth;
        const h = card.offsetHeight;
        if (!w || !h) return;
        // Center of 7.5rem (120px) circle at bottom: -2.75rem (-44px), inset-inline-end: -2.25rem (-36px)
        // lies 24px inside the inline-end edge and 16px inside the bottom edge.
        const maxDist = Math.hypot(Math.max(w - 24, 24), Math.max(h - 16, 16));
        const expandScale = Math.max(12, (maxDist + 36) / 60);
        const ringExpandScale = Math.max(9, (maxDist + 90) / 88);
        card.style.setProperty('--expand-scale', expandScale.toFixed(3));
        card.style.setProperty('--ring-expand-scale', ringExpandScale.toFixed(3));
      });
    };

    updateCardScales();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateCardScales)
        : null;
    observer?.observe(grid);
    window.addEventListener('resize', updateCardScales);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateCardScales);
    };
  }, [lang]);

  const dailyKwh = (sizing.eTotalWh / 1000).toFixed(2);

  const pillars: FeaturePillar[] = [
    {
      id: 'purchasing',
      indexLabel: t.about.featMarketplaceIndex,
      title: t.about.featMarketplaceTitle,
      description: t.about.featMarketplaceDesc,
      meta: t.about.featMarketplaceMeta,
      ctaLabel: t.about.featMarketplaceCta,
      icon: ShoppingBag,
      iconSurfaceClass:
        'bg-[#081326] text-[#D4F128] border border-[#D4F128]/30 dark:bg-[#FF224C]/18 dark:text-[#FF224C] dark:border-[#FF224C]/35',
      accentBarGradient:
        'from-[#FF224C] via-[#FFB000] to-[#D4F128]',
      action: () => onNavigate('marketplace'),
    },
    {
      id: 'monitoring',
      indexLabel: t.about.featMonitorIndex,
      title: t.about.featMonitorTitle,
      description: t.about.featMonitorDesc,
      meta: t.about.featMonitorMeta,
      ctaLabel: t.about.featMonitorCta,
      icon: Activity,
      iconSurfaceClass:
        'bg-[#081326] text-[#FFB000] border border-[#FFB000]/30 dark:bg-[#D4F128]/16 dark:text-[#D4F128] dark:border-[#D4F128]/35',
      accentBarGradient:
        'from-[#D4F128] via-[#FFB000] to-[#FF224C]',
      action: () => onNavigate('monitor'),
    },
    {
      id: 'store-creation',
      indexLabel: t.about.featStoreIndex,
      title: t.about.featStoreTitle,
      description: t.about.featStoreDesc,
      meta: t.about.featStoreMeta,
      ctaLabel: t.about.featStoreCta,
      icon: Store,
      iconSurfaceClass:
        'bg-[#FF224C] text-white border border-[#FF224C]/30 dark:bg-[#FFB000]/18 dark:text-[#FFB000] dark:border-[#FFB000]/35',
      accentBarGradient:
        'from-[#0A192F] via-[#FF224C] to-[#FFB000] dark:from-[#FFB000] dark:via-[#FF224C] dark:to-[#D4F128]',
      action: () => onNavigate('supplier'),
    },
    {
      id: 'technicians',
      indexLabel: t.about.featTechIndex,
      title: t.about.featTechTitle,
      description: t.about.featTechDesc,
      meta: t.about.featTechMeta,
      ctaLabel: t.about.featTechCta,
      icon: Wrench,
      iconSurfaceClass:
        'bg-[#081326] text-[#38BDF8] border border-[#38BDF8]/30 dark:bg-[#38BDF8]/16 dark:text-[#38BDF8] dark:border-[#38BDF8]/35',
      accentBarGradient:
        'from-[#38BDF8] via-[#D4F128] to-[#FF224C]',
      action: onNavigateTechnicians,
    },
  ];

  const lifecycleSteps = [
    {
      id: 'step-1',
      title: t.about.step1Title,
      desc: t.about.step1Desc,
      onClick: () => onNavigate('studio'),
    },
    {
      id: 'step-2',
      title: t.about.step2Title,
      desc: t.about.step2Desc,
      onClick: () => onNavigate('marketplace'),
    },
    {
      id: 'step-3',
      title: t.about.step3Title,
      desc: t.about.step3Desc,
      onClick: () => onNavigate('monitor'),
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Proposition & Live Ecosystem Snapshot */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6 py-2">
          <p className="text-sm font-semibold text-[#FF9A00] tracking-wide">
            {t.about.eyebrow}
          </p>

          <InteractiveHeading
            as="h1"
            text={t.about.heroTitle}
            className="text-3xl sm:text-5xl font-bold leading-tight text-[#0A192F] dark:text-white [text-wrap:balance]"
          />

          <p className="text-base sm:text-lg text-[#0A192F]/75 dark:text-slate-300 leading-relaxed max-w-2xl">
            {t.about.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="rounded-full bg-[var(--accent-watermelon)] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#FF224C]/25 hover:bg-[#e11b47] transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{t.about.primaryCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="liquid-glass suncell-budget-liquid-btn rounded-full px-6 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap shrink-0"
            >
              <LiquidWaveFill />
              <span className="relative z-10 inline-flex items-center gap-2 suncell-budget-liquid-label">
                {t.about.secondaryCta}
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="liquid-glass rounded-[2rem] p-6 sm:p-7 h-full flex flex-col justify-between gap-6">
            <div>
              <InteractiveHeading
                as="h2"
                text={t.about.snapshotTitle}
                className="text-lg font-bold text-[#0A192F] dark:text-white"
              />
              <p className="text-xs sm:text-sm text-[#4B5A73] dark:text-slate-300 mt-1 leading-relaxed">
                {t.about.snapshotSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl bg-[#081326] text-white p-4 border border-white/10">
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-[#D4F128]">
                  {stores.length}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  {t.about.metricStores}
                </p>
              </div>

              <div className="rounded-2xl bg-white/75 dark:bg-white/6 p-4 border border-[#E6DEC8] dark:border-white/10">
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-[#0A192F] dark:text-white">
                  {inventory.length}
                </p>
                <p className="text-xs text-[#4B5A73] dark:text-slate-300 mt-1">
                  {t.about.metricProducts}
                </p>
              </div>

              <div className="rounded-2xl bg-white/75 dark:bg-white/6 p-4 border border-[#E6DEC8] dark:border-white/10">
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-[#FF224C]">
                  {technicians.length}
                </p>
                <p className="text-xs text-[#4B5A73] dark:text-slate-300 mt-1">
                  {t.about.metricTechs}
                </p>
              </div>

              <div className="rounded-2xl bg-[#081326] text-white p-4 border border-[#FFB000]/25">
                <p className="text-2xl sm:text-3xl font-bold font-mono-num text-[#FFB000]">
                  {dailyKwh}{' '}
                  <span className="text-sm font-semibold text-slate-300">
                    {lang === 'ar' ? 'ك.و.س' : 'kWh'}
                  </span>
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  {t.about.metricDailyLoad}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Core Platform Feature Boxes */}
      <section className="space-y-6">
        <div className="max-w-3xl space-y-2">
          <InteractiveHeading
            as="h2"
            text={t.about.featuresTitle}
            className="text-2xl sm:text-3xl font-bold text-[#0A192F] dark:text-white [text-wrap:balance]"
          />
          <p className="text-sm sm:text-base text-[#4B5A73] dark:text-slate-300 leading-relaxed">
            {t.about.featuresSubtitle}
          </p>
        </div>

        <div ref={cardsGridRef} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            const isPressed = pressedCardId === pillar.id;
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full"
              >
                <article
                  data-pressed={isPressed ? 'true' : undefined}
                  onPointerDown={(e) => {
                    if (e.pointerType !== 'mouse') {
                      setPressedCardId(pillar.id);
                    }
                  }}
                  onPointerUp={releaseCardPress}
                  onPointerCancel={releaseCardPress}
                  onPointerLeave={() => {
                    if (pressedCardId === pillar.id) {
                      releaseCardPress();
                    }
                  }}
                  className="about-feature-card h-full rounded-[1.75rem] bg-[#FFFDF7] dark:bg-[#081326] border border-[#E6DEC8] dark:border-white/12 shadow-[0_14px_34px_-18px_rgba(10,25,47,0.12)] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  {/* Layered Decorative Corner Circles & Expanding Navy Fill Wave (Behind Card Content) */}
                  <span aria-hidden="true" className="about-card-corner-ring" />
                  <span aria-hidden="true" className="about-card-corner-disc" />
                  <span aria-hidden="true" className="about-card-navy-wave" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="about-card-index text-xs font-semibold text-[#4B5A73] dark:text-slate-300">
                          {pillar.indexLabel}
                        </p>
                        <InteractiveHeading
                          as="h3"
                          text={pillar.title}
                          className="about-card-title text-xl sm:text-2xl font-bold text-[#0A192F] dark:text-white leading-snug"
                        />
                      </div>

                      <div
                        className={`about-feature-icon h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${pillar.iconSurfaceClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="about-card-desc text-sm sm:text-[15px] text-[#0A192F]/80 dark:text-slate-300 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="about-card-divider relative z-10 pt-4 border-t border-[#E6DEC8]/75 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="about-card-meta text-xs font-medium text-[#4B5A73] dark:text-slate-400">
                      {pillar.meta}
                    </span>

                    <button
                      type="button"
                      onClick={pillar.action}
                      className="about-card-cta inline-flex items-center gap-2 rounded-full bg-[#0A192F]/6 text-[#0A192F] dark:bg-white/8 dark:text-white px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F128]"
                    >
                      <span>{pillar.ctaLabel}</span>
                      <ArrowRight className="about-feature-arrow h-3.5 w-3.5 rtl:rotate-180" />
                    </button>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Quiet Lifecycle Integration Summary */}
      <section className="liquid-glass rounded-[2rem] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <InteractiveHeading
            as="h2"
            text={t.about.workflowTitle}
            className="text-xl sm:text-2xl font-bold text-[#0A192F] dark:text-white"
          />
          <p className="text-sm text-[#4B5A73] dark:text-slate-300">
            {t.about.workflowSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-[#E6DEC8]/80 dark:border-white/10">
          {lifecycleSteps.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={step.onClick}
              className="group text-start space-y-2 rounded-2xl p-3 -m-3 hover:bg-[#0A192F]/4 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF224C]"
            >
              <h3 className="text-base font-bold text-[#0A192F] dark:text-white group-hover:text-[#FF224C] dark:group-hover:text-[#D4F128] transition-colors flex items-center justify-between gap-2">
                <span>{step.title}</span>
                <ArrowRight className="h-4 w-4 opacity-60 group-hover:opacity-100 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 shrink-0" />
              </h3>
              <p className="text-sm text-[#4B5A73] dark:text-slate-300 leading-relaxed">
                {step.desc}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
