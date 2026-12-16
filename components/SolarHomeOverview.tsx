'use client';

import React from 'react';
import {
  BatteryCharging,
  Cpu,
  Home,
  Power,
  Sun,
  Zap,
} from 'lucide-react';
import {
  AdvancedSolarParams,
  Language,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface SolarHomeOverviewProps {
  lang: Language;
  t: Translations;
  homeName: string;
  sizing: SystemSizingResult;
  params: AdvancedSolarParams;
  masterPower: boolean;
}

export default function SolarHomeOverview({
  lang,
  t,
  homeName,
  sizing,
  params,
  masterPower,
}: SolarHomeOverviewProps) {
  const pvKwp = ((sizing.recommendedPanels550W * 550) / 1000).toFixed(2);
  const batteryAh = sizing.recommendedBatteries100Ah * 100;
  const batteryKwh = ((batteryAh * params.systemVoltage) / 1000).toFixed(1);
  const inverterKw = (sizing.recommendedInverterW / 1000).toFixed(1);
  const dailyKwh = (sizing.eTotalWh / 1000).toFixed(1);

  return (
    <section className="space-y-3" aria-label={t.dock.solarHomeOverviewTitle}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#081326]/75 dark:text-slate-300 flex items-center gap-2">
          <Sun className="h-4 w-4 text-[#FFB000]" />
          <span>{t.dock.solarHomeOverviewTitle}</span>
        </h3>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold border ${
            masterPower
              ? 'bg-[#081326] text-[#C6FF1A] border-[#081326] dark:bg-[#C6FF1A]/15 dark:text-[#C6FF1A] dark:border-[#C6FF1A]/40'
              : 'bg-[#FF224C]/10 text-[#FF224C] border-[#FF224C]/30'
          }`}
        >
          <Power className="h-3 w-3" />
          <span>
            {masterPower
              ? t.dock.systemStatusLive
              : t.dock.systemStatusStandby}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {/* Project / Home Name */}
        <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 flex items-start gap-3">
          <span className="h-9 w-9 rounded-xl bg-[#081326]/6 dark:bg-white/10 text-[#081326] dark:text-[#FFB000] flex items-center justify-center shrink-0">
            <Home className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400">
              {t.dock.projectNameField}
            </p>
            <p className="text-sm font-bold text-[#081326] dark:text-white truncate mt-0.5">
              {homeName}
            </p>
            <p className="text-[11px] font-mono-num text-[#081326]/65 dark:text-slate-300 mt-0.5">
              {dailyKwh} {lang === 'ar' ? 'ك.و.س/يوم' : 'kWh/day'}
            </p>
          </div>
        </div>

        {/* PV Array Capacity & Panels */}
        <div className="rounded-2xl bg-[#081326] text-white border border-[#081326] dark:border-[#D4F128]/25 p-3.5 flex items-start gap-3">
          <span className="h-9 w-9 rounded-xl bg-[#C6FF1A]/15 text-[#C6FF1A] flex items-center justify-center shrink-0">
            <Sun className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white/70">
              {t.dock.systemCapacityField}
            </p>
            <p className="text-base font-bold font-mono-num text-[#C6FF1A] mt-0.5">
              {pvKwp} kWp
            </p>
            <p className="text-[11px] text-white/80 mt-0.5 font-mono-num">
              {sizing.recommendedPanels550W} × 550W{' '}
              <span className="font-sans opacity-80">
                ({t.dock.installedPanelsField})
              </span>
            </p>
          </div>
        </div>

        {/* Battery Bank */}
        <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 flex items-start gap-3">
          <span className="h-9 w-9 rounded-xl bg-emerald-500/12 text-emerald-700 dark:text-[#D4F128] flex items-center justify-center shrink-0">
            <BatteryCharging className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400">
              {t.dock.batteryCapacityField}
            </p>
            <p className="text-base font-bold font-mono-num text-[#081326] dark:text-white mt-0.5">
              {batteryAh} Ah{' '}
              <span className="text-xs font-semibold text-[#081326]/65 dark:text-slate-300">
                / {batteryKwh} kWh
              </span>
            </p>
            <p className="text-[11px] font-mono-num text-[#081326]/65 dark:text-slate-300 mt-0.5">
              {sizing.recommendedBatteries100Ah} × 100Ah · {params.systemVoltage}V
            </p>
          </div>
        </div>

        {/* Inverter Capacity */}
        <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 flex items-start gap-3 sm:col-span-2 lg:col-span-3">
          <span className="h-9 w-9 rounded-xl bg-[#FFB000]/18 text-[#9A5B00] dark:text-[#FFB000] flex items-center justify-center shrink-0">
            <Cpu className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400">
                {t.dock.inverterCapacityField}
              </p>
              <p className="text-sm font-bold font-mono-num text-[#081326] dark:text-white mt-0.5">
                {inverterKw} kW ({sizing.recommendedInverterW.toLocaleString()} W)
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-num text-[#081326]/75 dark:text-slate-300">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 text-[#FFB000]" />
                {Math.round(sizing.pPeakW).toLocaleString()} W{' '}
                <span className="font-sans opacity-75">
                  {lang === 'ar' ? 'ذروة' : 'peak'}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {sizing.inverterEffPct}%{' '}
                <span className="font-sans opacity-75">
                  {lang === 'ar' ? 'كفاءة' : 'eff.'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
