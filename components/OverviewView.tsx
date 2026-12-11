'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BatteryCharging,
  Check,
  ChevronDown,
  CloudSun,
  Cpu,
  Home,
  Minus,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { AppView, Language, SystemSizingResult } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';

interface OverviewViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  onNavigate: (view: AppView) => void;
}

export default function OverviewView({
  lang,
  t,
  sizing,
  onNavigate,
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

  const benchmarks = [
    {
      aspectEn: 'Visual Room & Appliance Sizing',
      aspectAr: 'تحجيم بصري للغرف والأجهزة',
      pvwatts: false,
      opensolar: false,
      energysage: false,
      suncell: true,
    },
    {
      aspectEn: 'Budget-Constrained MCKP Optimization',
      aspectAr: 'تحسين الميزانية بخوارزمية MCKP',
      pvwatts: false,
      opensolar: false,
      energysage: false,
      suncell: true,
    },
    {
      aspectEn: 'Off-Grid Battery & Night Autonomy',
      aspectAr: 'دعم المنظومات المستقلة والبطاريات',
      pvwatts: false,
      opensolar: 'partial',
      energysage: false,
      suncell: true,
    },
    {
      aspectEn: 'Catalog-Grounded RAG Assistant',
      aspectAr: 'مساعد تقني ذكي موثق (RAG)',
      pvwatts: false,
      opensolar: false,
      energysage: false,
      suncell: true,
    },
    {
      aspectEn: 'Weather-Linked Load Rationalization',
      aspectAr: 'توقعات الطقس وترشيد الأحمال',
      pvwatts: false,
      opensolar: false,
      energysage: false,
      suncell: true,
    },
    {
      aspectEn: 'New + Used Parts & Local Technicians',
      aspectAr: 'دعم السوق المحلي والمستعمل والفنيين',
      pvwatts: false,
      opensolar: false,
      energysage: false,
      suncell: true,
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
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
          <p className="text-sm font-semibold text-[#FF9A00] tracking-wide">
            {t.brandName} · {t.brandTagline}
          </p>
          <InteractiveHeading
            as="h1"
            text={t.overview.heroHeadline}
            className="text-3xl sm:text-5xl font-bold leading-tight text-[#071E3D] dark:text-white [text-wrap:balance]"
          />
          <p className="text-base sm:text-lg text-[#071E3D]/75 dark:text-slate-300 leading-relaxed max-w-xl">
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
              className="liquid-glass rounded-full px-6 py-3.5 text-sm sm:text-base font-semibold text-[#071E3D] dark:text-white hover:scale-[1.02] transition-transform whitespace-nowrap shrink-0"
            >
              {t.overview.heroSecondary}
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

      {/* 3-Phase Lifecycle Strip */}
      <section className="space-y-5">
        <InteractiveHeading
          as="h2"
          text={t.overview.lifecycleTitle}
          className="text-2xl font-bold text-[#071E3D] dark:text-white"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="liquid-glass rounded-[2rem] p-6 text-start hover:scale-[1.01] transition-transform flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-full bg-[#FF9A00]/20 flex items-center justify-center text-[#FF9A00]">
                <Home className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#071E3D] dark:text-white">
                {t.overview.preSaleTitle}
              </h3>
              <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
                {t.overview.preSaleDesc}
              </p>
            </div>
            <span className="text-xs font-bold text-[#FE2553] flex items-center gap-1">
              {t.nav.studio} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('optimizer')}
            className="liquid-glass rounded-[2rem] p-6 text-start hover:scale-[1.01] transition-transform flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-full bg-[#071E3D] flex items-center justify-center text-[#D4F128]">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#071E3D] dark:text-white">
                {t.overview.saleTitle}
              </h3>
              <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
                {t.overview.saleDesc}
              </p>
            </div>
            <span className="text-xs font-bold text-[#FE2553] flex items-center gap-1">
              {t.nav.optimizer} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('monitor')}
            className="liquid-glass rounded-[2rem] p-6 text-start hover:scale-[1.01] transition-transform flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="h-11 w-11 rounded-full bg-[#FE2553]/15 flex items-center justify-center text-[#FE2553]">
                <CloudSun className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#071E3D] dark:text-white">
                {t.overview.postSaleTitle}
              </h3>
              <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
                {t.overview.postSaleDesc}
              </p>
            </div>
            <span className="text-xs font-bold text-[#FE2553] flex items-center gap-1">
              {t.nav.monitor} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </span>
          </button>
        </div>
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

      {/* Competitive Benchmark Table from Chapter 3 (Table 1.3) */}
      <section className="liquid-glass rounded-[2.25rem] p-6 sm:p-8 space-y-5">
        <div>
          <InteractiveHeading
            as="h2"
            text={t.overview.benchmarkTitle}
            className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-sm text-[#071E3D]/70 dark:text-slate-300 mt-1">
            {t.overview.benchmarkSub}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#071E3D]/10 dark:border-white/10 text-[#071E3D]/70 dark:text-slate-300">
                <th className="py-3 px-3 text-start font-semibold">
                  {lang === 'ar' ? 'الميزة الهندسية' : 'Capability'}
                </th>
                <th className="py-3 px-3 text-center font-semibold">PVWatts</th>
                <th className="py-3 px-3 text-center font-semibold">OpenSolar</th>
                <th className="py-3 px-3 text-center font-semibold">EnergySage</th>
                <th className="py-3 px-3 text-center font-bold text-[#071E3D] dark:text-[#D4F128]">
                  {t.brandName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#071E3D]/8 dark:divide-white/8">
              {benchmarks.map((row) => (
                <tr key={row.aspectEn}>
                  <td className="py-3 px-3 font-medium text-[#071E3D] dark:text-slate-100">
                    {lang === 'ar' ? row.aspectAr : row.aspectEn}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Minus className="h-4 w-4 mx-auto text-slate-400" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    {row.opensolar === 'partial' ? (
                      <span className="text-xs font-semibold text-[#FF9A00]">
                        {lang === 'ar' ? 'محدود' : 'Partial'}
                      </span>
                    ) : (
                      <Minus className="h-4 w-4 mx-auto text-slate-400" />
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <Minus className="h-4 w-4 mx-auto text-slate-400" />
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#071E3D] text-[#D4F128]">
                      <Check className="h-4 w-4" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
