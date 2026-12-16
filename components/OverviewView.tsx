'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BatteryCharging,
  ChevronDown,
  Cpu,
  Home,
  Sun,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  AppView,
  Language,
  SolarComponent,
  SolarStore,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';
import StoreCard from './StoreCard';
import ProductRail from './ProductRail';
import SolarVillaShowcase3D from './SolarVillaShowcase3D';
import LiquidWaveFill from './LiquidWaveFill';

interface OverviewViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  stores: SolarStore[];
  inventory: SolarComponent[];
  favoriteProductIds: string[];
  onNavigate: (view: AppView) => void;
  onVisitStore: (storeId: string) => void;
  onAddToCart: (
    componentId: string,
    qty?: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onInspectProduct: (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
  onToggleFavoriteProduct: (componentId: string) => void;
}

export default function OverviewView({
  lang,
  t,
  sizing,
  stores,
  inventory,
  favoriteProductIds,
  onNavigate,
  onVisitStore,
  onAddToCart,
  onInspectProduct,
  onToggleFavoriteProduct,
}: OverviewViewProps) {
  const [expandedRoom, setExpandedRoom] = useState<string>('living');

  const damascusRooms = [
    {
      id: 'living',
      nameEn: 'Living Room',
      nameAr: 'غرفة المعيشة',
      kwh: '1.93 kWh/day',
      peakW: '265 W',
      sharePct: 5,
      loadsEn: 'Smart TV (55") 120W · LED Lighting Pack 60W · Wi-Fi & Laptop 85W',
      loadsAr: 'تلفاز ذكي 120W · إنارة LED 60W · راوتر وحاسوب 85W',
    },
    {
      id: 'kitchen',
      nameEn: 'Kitchen',
      nameAr: 'المطبخ',
      kwh: '2.92 kWh/day',
      peakW: '700 W',
      sharePct: 8,
      loadsEn: 'Inverter Refrigerator 150W (24h) · Washing Machine 550W daytime',
      loadsAr: 'براد انفرتر 150W (24 ساعة) · غسالة أوتوماتيك 550W نهاراً',
    },
    {
      id: 'master',
      nameEn: 'Master Bedroom',
      nameAr: 'غرفة النوم الرئيسية',
      kwh: '4.50 kWh/day',
      peakW: '900 W',
      sharePct: 13,
      loadsEn: 'Inverter AC (1 Ton) 900W · Evening & Night Cooling Schedule',
      loadsAr: 'مكيف انفرتر 1 طن 900W · جدول تبريد مسائي وليلي',
    },
    {
      id: 'room4',
      nameEn: 'Room 4',
      nameAr: 'الغرفة الرابعة (أحمال ثقيلة)',
      kwh: '26.52 kWh/day',
      peakW: '2070 W',
      sharePct: 74,
      loadsEn: 'Inverter AC (2 Ton) 1650W · Water Pump (0.5 HP) 420W · Heavy Continuous',
      loadsAr: 'مكيف انفرتر 2 طن 1650W · مضخة مياه 420W · تشغيل مكثف',
    },
  ];

  return (
    <div className="space-y-10">
      {/* Hero Section with Single Dominant Visual Anchor */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        <div className="lg:col-span-6 flex flex-col justify-center space-y-5 py-2">
          <InteractiveHeading
            as="h1"
            text={t.overview.heroHeadline}
            className="font-editorial-serif font-semibold text-[2rem] sm:text-[2.65rem] lg:text-[clamp(2.1rem,3.35vw,3.15rem)] leading-[1.12] tracking-[-0.02em] text-[#0A192F] dark:text-white"
          />
          <p className="text-[15.5px] sm:text-[17px] font-normal text-[#0A192F]/72 dark:text-slate-300/90 leading-[1.68] tracking-[-0.005em] max-w-[33.5rem]">
            {t.overview.heroSubhead}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {/* Primary Highlight CTA bound to --accent-watermelon (#FE2553) */}
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="rounded-full bg-[var(--accent-watermelon)] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#FE2553]/25 hover:bg-[#e11b47] transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>{t.overview.heroCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('optimizer')}
              className="liquid-glass suncell-budget-liquid-btn rounded-full px-6 py-3.5 text-sm sm:text-base font-semibold whitespace-nowrap shrink-0"
            >
              <LiquidWaveFill />
              <span className="relative z-10 inline-flex items-center gap-2 suncell-budget-liquid-label">
                {t.overview.heroSecondary}
              </span>
            </button>
          </div>
        </div>

        {/* Live Stand-Alone Solar Architecture Schematic (Figure 2-1 synced to state) */}
        <div className="lg:col-span-6">
          <div className="liquid-glass rounded-[2.25rem] p-6 sm:p-7 h-full flex flex-col justify-between gap-5">
            <div>
              <InteractiveHeading
                as="h2"
                text={t.overview.flowTitle}
                className="text-lg font-bold text-[#071E3D] dark:text-white"
              />
              <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-1">
                {t.overview.flowSubtitle}
              </p>
            </div>

            {/* Clean Architectural Flow Nodes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-3xl bg-[#071E3D] text-white p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs text-slate-300">{t.overview.pvNode}</span>
                  <p className="text-xl font-bold font-mono-num text-[#D4F128]">
                    {(sizing.requiredPvW / 1000).toFixed(2)} kWp
                  </p>
                  <p className="text-xs text-slate-300 font-mono-num">
                    {sizing.recommendedPanels550W} × 550W · {sizing.perezPOA} W/m²
                  </p>
                </div>
                <Sun className="h-8 w-8 text-[#FF9A00] shrink-0" />
              </div>

              <div className="rounded-3xl bg-white/70 dark:bg-white/10 p-4 flex items-center justify-between border border-[#071E3D]/10 dark:border-white/10">
                <div className="space-y-1">
                  <span className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                    {t.overview.mpptNode}
                  </span>
                  <p className="text-xl font-bold font-mono-num text-[#071E3D] dark:text-white">
                    {sizing.inverterEffPct}% Eff.
                  </p>
                  <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
                    Cell {sizing.cellTempC}°C (-{sizing.thermalDeratingPct}%)
                  </p>
                </div>
                <Cpu className="h-8 w-8 text-[#FF9A00] shrink-0" />
              </div>

              <div className="rounded-3xl bg-white/70 dark:bg-white/10 p-4 flex items-center justify-between border border-[#071E3D]/10 dark:border-white/10">
                <div className="space-y-1">
                  <span className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                    {t.overview.inverterNode}
                  </span>
                  <p className="text-xl font-bold font-mono-num text-[#071E3D] dark:text-white">
                    {(sizing.recommendedInverterW / 1000).toFixed(1)} kW
                  </p>
                  <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
                    Peak {sizing.pPeakW}W · Surge {sizing.pSurgePeakW}W
                  </p>
                </div>
                <Zap className="h-8 w-8 text-[#FE2553] shrink-0" />
              </div>

              <div className="rounded-3xl bg-[#071E3D] text-white p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs text-slate-300">{t.overview.batteryNode}</span>
                  <p className="text-xl font-bold font-mono-num text-[#D4F128]">
                    {sizing.requiredBatteryAh} Ah
                  </p>
                  <p className="text-xs text-slate-300 font-mono-num">
                    Night {(sizing.eNightWh / 1000).toFixed(1)} kWh · 48V Bus
                  </p>
                </div>
                <BatteryCharging className="h-8 w-8 text-[#D4F128] shrink-0" />
              </div>
            </div>

            <div className="rounded-full bg-[#FF9A00]/15 dark:bg-[#FF9A00]/20 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-semibold text-[#071E3D] dark:text-amber-200">
              <span className="flex items-center gap-2">
                <Home className="h-4 w-4 text-[#FF9A00]" />
                {t.overview.loadNode}
              </span>
              <span className="font-mono-num">
                {(sizing.eTotalWh / 1000).toFixed(2)} kWh / day
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Interactive 3D Solar Villa Lifecycle Showcase */}
      <section className="space-y-5">
        <InteractiveHeading
          as="h2"
          text={t.overview.lifecycleTitle}
          className="text-2xl font-bold text-[#071E3D] dark:text-white"
        />
        <SolarVillaShowcase3D
          lang={lang}
          t={t}
          sizing={sizing}
          onNavigate={onNavigate}
        />
      </section>

      {/* Independent Solar Stores & Merchandising Showcase */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <InteractiveHeading
              as="h2"
              text={t.marketplace.featuredStoresTitle}
              className="text-2xl font-bold text-[#071E3D] dark:text-white"
            />
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-1">
              {t.marketplace.featuredStoresSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap hover:opacity-90 transition-opacity"
          >
            <span>{t.marketplace.exploreAllStoresCta}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stores
            .filter((s) => s.isFeatured)
            .slice(0, 3)
            .map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                productCount={
                  inventory.filter((item) => item.supplierId === store.id).length
                }
                lang={lang}
                t={t}
                onVisitStore={onVisitStore}
                compact
              />
            ))}
        </div>

        <ProductRail
          title={t.marketplace.railBestProducts}
          items={inventory.filter((i) => i.isFeatured || i.promoPercent > 0).slice(0, 8)}
          storesById={Object.fromEntries(stores.map((s) => [s.id, s]))}
          favoriteProductIds={favoriteProductIds}
          lang={lang}
          t={t}
          onAddToCart={onAddToCart}
          onVisitStore={onVisitStore}
          onInspectProduct={onInspectProduct}
          onToggleFavoriteProduct={onToggleFavoriteProduct}
        />
      </section>

      {/* SunCell Solar Engineering & Feasibility Report — Damascus Villa Reference */}
      <section className="liquid-glass rounded-[2.25rem] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#071E3D]/10 dark:border-white/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF9A00]">
              {lang === 'ar'
                ? 'المشروع: فيلا دمشق / منظومة منزلية · المنشأة: سكني'
                : 'Project: Damascus Villa / Home System · Facility: RESIDENTIAL · Generated: 2026-12-10'}
            </p>
            <InteractiveHeading
              as="h2"
              text={
                lang === 'ar'
                  ? 'تقرير صن سيل للهندسة الشمسية ودراسة الجدوى'
                  : 'SunCell Solar Engineering & Feasibility Report'
              }
              className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white mt-1"
            />
          </div>
          <span className="rounded-full bg-[#071E3D] text-[#D4F128] px-4 py-1.5 text-xs font-mono-num font-bold self-start md:self-auto">
            OFF-GRID STAND-ALONE
          </span>
        </div>

        {/* Section 1: Engineering Sizing Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="interactive-card rounded-3xl bg-[#071E3D] text-white p-4 space-y-1">
            <span className="text-[11px] text-slate-300">Daily Energy</span>
            <p className="text-lg font-bold font-mono-num text-[#D4F128]">
              35.88 kWh/day
            </p>
            <p className="text-[11px] text-slate-300 font-mono-num">
              Day: 18.98 | Night: 16.90 kWh
            </p>
          </div>
          <div className="interactive-card rounded-3xl bg-white/80 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10 space-y-1">
            <span className="text-[11px] text-[#071E3D]/70 dark:text-slate-300">
              Continuous Peak Power
            </span>
            <p className="text-lg font-bold font-mono-num text-[#071E3D] dark:text-white">
              3,185 W
            </p>
            <p className="text-[11px] text-[#FF224C] font-mono-num font-semibold">
              Surge Peak: 3,663 W
            </p>
          </div>
          <div className="interactive-card rounded-3xl bg-white/80 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10 space-y-1">
            <span className="text-[11px] text-[#071E3D]/70 dark:text-slate-300">
              Required PV Array
            </span>
            <p className="text-lg font-bold font-mono-num text-[#FF9A00]">
              11,057 W
            </p>
            <p className="text-[11px] text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
              ~21 × 550W (Roof Limit: 11)
            </p>
          </div>
          <div className="interactive-card rounded-3xl bg-[#071E3D] text-white p-4 space-y-1">
            <span className="text-[11px] text-slate-300">
              Required Battery Bank
            </span>
            <p className="text-lg font-bold font-mono-num text-[#D4F128]">
              479 Ah @ 48V
            </p>
            <p className="text-[11px] text-slate-300 font-mono-num">
              DoD 80% · Autonomy 1 day
            </p>
          </div>
          <div className="interactive-card rounded-3xl bg-white/80 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10 space-y-1">
            <span className="text-[11px] text-[#071E3D]/70 dark:text-slate-300">
              Perez POA Peak Irradiance
            </span>
            <p className="text-lg font-bold font-mono-num text-[#071E3D] dark:text-white">
              874 W/m²
            </p>
            <p className="text-[11px] text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
              Cell 51.4°C (Derate -8.4%)
            </p>
          </div>
        </div>

        {/* Section 2: Expandable Room-by-Room Load Breakdown */}
        <div className="space-y-3">
          <InteractiveHeading
            as="h3"
            text={
              lang === 'ar'
                ? 'توزيع الأحمال حسب الغرف (فيلا دمشق)'
                : 'Room-by-Room Load Breakdown'
            }
            className="text-base font-bold text-[#071E3D] dark:text-white"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {damascusRooms.map((room) => {
              const isOpen = expandedRoom === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() =>
                    setExpandedRoom((prev) => (prev === room.id ? '' : room.id))
                  }
                  className="interactive-card rounded-3xl bg-white/80 dark:bg-white/10 border border-[#071E3D]/10 dark:border-white/10 p-4 text-start transition-colors hover:border-[#FF224C]/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#071E3D] dark:text-white">
                        {lang === 'ar' ? room.nameAr : room.nameEn}
                      </p>
                      <p className="text-xs font-mono-num text-[#FF9A00] font-semibold">
                        {room.kwh} · Peak {room.peakW}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#071E3D] text-[#D4F128] px-2.5 py-0.5 text-[11px] font-mono-num font-bold">
                        {room.sharePct}%
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#071E3D] dark:text-white transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>
                  {isOpen && (
                    <p className="mt-2.5 pt-2.5 border-t border-[#071E3D]/10 dark:border-white/10 text-xs text-[#071E3D]/75 dark:text-slate-300">
                      {lang === 'ar' ? room.loadsAr : room.loadsEn}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3 & Section 4: MCKP Hardware Selection & Financial ROI */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-3xl bg-white/80 dark:bg-white/10 border border-[#071E3D]/10 dark:border-white/10 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <InteractiveHeading
                as="h3"
                text="MCKP Budget-Optimized Hardware Selection"
                className="text-base font-bold text-[#071E3D] dark:text-white"
              />
              <span className="rounded-full bg-[#071E3D] text-[#D4F128] px-3 py-1 text-xs font-mono-num font-bold">
                Total: $3,262 · Coverage: 57% · Score Z: 178
              </span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#071E3D]/85 dark:text-slate-200 font-mono-num">
              <li className="flex justify-between gap-2 rounded-2xl bg-[#FAF7F0] dark:bg-white/5 px-3.5 py-2">
                <span>11× Jinko Solar Tiger Neo N-Type 580W</span>
                <span className="font-bold text-[#FF9A00]">$148 ea</span>
              </li>
              <li className="flex justify-between gap-2 rounded-2xl bg-[#FAF7F0] dark:bg-white/5 px-3.5 py-2">
                <span>1× Growatt SPF 5000ES Hybrid 5kW</span>
                <span className="font-bold text-[#FF224C]">$620</span>
              </li>
              <li className="flex justify-between gap-2 rounded-2xl bg-[#FAF7F0] dark:bg-white/5 px-3.5 py-2">
                <span>1× Pylontech US5000 LiFePO4 48V 100Ah</span>
                <span className="font-bold text-[#071E3D] dark:text-[#D4F128]">
                  $1,120 ea
                </span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#071E3D] text-white p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#D4F128] shrink-0" />
              <InteractiveHeading
                as="h3"
                text="Financial ROI Projection"
                className="text-base font-bold text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono-num">
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Monthly Savings</p>
                <p className="text-lg font-bold text-[#D4F128]">$135/mo</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Annual Savings</p>
                <p className="text-lg font-bold text-[#FF9A00]">$1,620/yr</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">Payback Period</p>
                <p className="text-lg font-bold text-white">2 years</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <p className="text-[11px] text-slate-300">5-Yr Net Gain</p>
                <p className="text-lg font-bold text-[#D4F128]">$5,544</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
