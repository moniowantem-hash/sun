'use client';

import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  ShoppingBag,
  Sun,
  TrendingUp,
} from 'lucide-react';
import {
  BatteryChemistry,
  Language,
  MckpSolution,
  RoiInputs,
  RoiResult,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';

interface OptimizerViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  budgetUsd: number;
  maxPanels: number;
  batteryPref: BatteryChemistry;
  includeUsed: boolean;
  mckp: MckpSolution;
  roiInputs: RoiInputs;
  roi: RoiResult;
  onChangeBudget: (val: number) => void;
  onChangeMaxPanels: (val: number) => void;
  onChangeBatteryPref: (val: BatteryChemistry) => void;
  onChangeIncludeUsed: (val: boolean) => void;
  onChangeRoiInputs: (patch: Partial<RoiInputs>) => void;
  onMatchMarketplace: () => void;
}

export default function OptimizerView({
  lang,
  t,
  sizing,
  budgetUsd,
  maxPanels,
  batteryPref,
  includeUsed,
  mckp,
  roiInputs,
  roi,
  onChangeBudget,
  onChangeMaxPanels,
  onChangeBatteryPref,
  onChangeIncludeUsed,
  onChangeRoiInputs,
  onMatchMarketplace,
}: OptimizerViewProps) {
  // SVG ROI Payback Curve geometry
  const maxCash = Math.max(
    4000,
    ...roi.yearlyCashflows.map((c) =>
      Math.max(c.cumulativeLegacyCost, c.cumulativeSolarCost)
    )
  );
  const w = 480;
  const h = 175;
  const toPoint = (yr: number, val: number) => {
    const x = (yr / 5) * (w - 48) + 24;
    const y = h - 24 - (val / maxCash) * (h - 42);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const legacyLine = roi.yearlyCashflows
    .map((c) => toPoint(c.year, c.cumulativeLegacyCost))
    .join(' ');
  const solarLine = roi.yearlyCashflows
    .map((c) => toPoint(c.year, c.cumulativeSolarCost))
    .join(' ');

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <InteractiveHeading
            as="h1"
            text={t.optimizer.title}
            className="text-2xl sm:text-3xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-sm sm:text-base text-[#071E3D]/75 dark:text-slate-300 mt-1 max-w-2xl">
            {t.optimizer.subtitle}
          </p>
        </div>

        {mckp.feasible && (
          <button
            type="button"
            onClick={onMatchMarketplace}
            className="rounded-full bg-[#FE2553] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#FE2553]/25 hover:bg-[#e11b47] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{t.optimizer.sendToMarketplace}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        )}
      </div>

      {/* Constraints & MCKP Controls + Live Solution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 liquid-glass rounded-[2rem] p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>{t.optimizer.budgetLabel}</span>
              <span className="font-mono-num text-lg font-bold text-[#FF9A00]">
                ${budgetUsd.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={800}
              max={10000}
              step={100}
              value={budgetUsd}
              onChange={(e) => onChangeBudget(Number(e.target.value))}
              className="w-full accent-[#FE2553]"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-[#071E3D]/60 dark:text-slate-400">
              <span>$800</span>
              <span>$5,000</span>
              <span>$10,000</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>{t.optimizer.maxPanelsLabel}</span>
              <span className="font-mono-num font-bold">
                {maxPanels} ({lang === 'ar' ? 'حد السطح' : 'Roof'}:{' '}
                {sizing.maxPanelsByRoof})
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={1}
              value={maxPanels}
              onChange={(e) => onChangeMaxPanels(Number(e.target.value))}
              className="w-full accent-[#FF9A00]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold">
              {t.optimizer.batteryPrefLabel}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ['any', t.optimizer.prefAny],
                  ['lithium', t.optimizer.prefLithium],
                  ['gel', t.optimizer.prefGel],
                ] as [BatteryChemistry, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeBatteryPref(key)}
                  className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    batteryPref === key
                      ? 'bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D]'
                      : 'bg-white/70 dark:bg-white/10 text-[#071E3D] dark:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-full bg-white/65 dark:bg-white/10 px-4 py-3 cursor-pointer">
            <span className="text-xs sm:text-sm font-medium text-[#071E3D] dark:text-slate-100">
              {t.optimizer.includeUsedLabel}
            </span>
            <input
              type="checkbox"
              checked={includeUsed}
              onChange={(e) => onChangeIncludeUsed(e.target.checked)}
              className="h-4 w-4 accent-[#FE2553]"
            />
          </label>
        </section>

        {/* MCKP Optimal Output Card */}
        <section className="lg:col-span-7 liquid-glass rounded-[2rem] p-6 space-y-5">
          {mckp.feasible && mckp.panel && mckp.inverter && mckp.battery ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#071E3D] dark:text-white">
                  <CheckCircle2 className="h-5 w-5 text-[#FF9A00]" />
                  <span>{t.optimizer.feasibleBadge}</span>
                </div>
                <div className="rounded-full bg-[#071E3D] px-4 py-1.5 text-xs font-bold font-mono-num text-[#D4F128]">
                  {t.optimizer.efficiencyScore}: {mckp.objectiveScoreZ}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-3xl bg-[#071E3D] text-white p-4">
                  <p className="text-xs text-slate-300">
                    {t.optimizer.totalSystemCost}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#D4F128] mt-1">
                    ${mckp.effectiveCostAfterPromoUsd.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10">
                  <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                    {t.optimizer.coverage}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#FF9A00] mt-1">
                    {mckp.loadCoveragePct}%
                  </p>
                </div>
                <div className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10">
                  <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                    {lang === 'ar' ? 'توافق السطح' : 'Panels Fit'}
                  </p>
                  <p className="text-2xl font-bold font-mono-num text-[#071E3D] dark:text-white mt-1">
                    {mckp.panelCount} / {maxPanels}
                  </p>
                </div>
              </div>

              {/* 3 Hardware Slots */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#071E3D]/70 dark:text-slate-300">
                  {t.optimizer.recommendedStack}
                </h3>

                {[
                  {
                    role: t.optimizer.panelsLabel,
                    icon: <Sun className="h-5 w-5 text-[#FF9A00]" />,
                    qty: mckp.panelCount,
                    item: mckp.panel,
                  },
                  {
                    role: t.optimizer.inverterLabel,
                    icon: <Cpu className="h-5 w-5 text-[#FE2553]" />,
                    qty: 1,
                    item: mckp.inverter,
                  },
                  {
                    role: t.optimizer.batteryLabel,
                    icon: <BatteryCharging className="h-5 w-5 text-[#071E3D] dark:text-[#D4F128]" />,
                    qty: mckp.batteryCount,
                    item: mckp.battery,
                  },
                ].map((slot) => (
                  <div
                    key={slot.role}
                    className="rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/10 dark:border-white/10 px-5 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-full bg-[#FF9A00]/15 flex items-center justify-center shrink-0">
                        {slot.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-[#071E3D]/65 dark:text-slate-300">
                          {slot.role} ·{' '}
                          {lang === 'ar'
                            ? slot.item.supplierNameAr
                            : slot.item.supplierNameEn}
                        </p>
                        <p className="text-sm font-bold text-[#071E3D] dark:text-white truncate">
                          <span className="font-mono-num text-[#FE2553]">
                            {slot.qty}×
                          </span>{' '}
                          {slot.item.brand}{' '}
                          {lang === 'ar'
                            ? slot.item.modelAr
                            : slot.item.modelEn}
                        </p>
                      </div>
                    </div>

                    <div className="text-end font-mono-num">
                      <p className="text-sm font-bold text-[#071E3D] dark:text-white">
                        $
                        {(
                          Math.round(
                            slot.item.priceUsd *
                              (1 - slot.item.promoPercent / 100)
                          ) * slot.qty
                        ).toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#071E3D]/60 dark:text-slate-400">
                        {slot.item.condition === 'used'
                          ? lang === 'ar'
                            ? 'مستعمل مفحوص'
                            : 'Certified Used'
                          : lang === 'ar'
                          ? 'جديد'
                          : 'New'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-xs text-[#071E3D]/75 dark:text-slate-300 pt-1">
                {(lang === 'ar'
                  ? mckp.constraintNotesAr
                  : mckp.constraintNotesEn
                ).map((note, idx) => (
                  <p key={idx}>• {note}</p>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-3xl bg-[#FE2553]/10 border border-[#FE2553]/30 p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#FE2553] font-bold">
                <AlertCircle className="h-5 w-5" />
                <span>{t.optimizer.infeasibleBadge}</span>
              </div>
              <p className="text-sm text-[#071E3D]/80 dark:text-slate-200 leading-relaxed">
                {t.optimizer.infeasibleHint}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onChangeIncludeUsed(true)}
                  className="rounded-full bg-[#071E3D] text-[#D4F128] px-4 py-2 text-xs font-bold"
                >
                  {lang === 'ar'
                    ? 'تفعيل القطع المستعملة'
                    : 'Enable Certified Used Parts'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBudget(budgetUsd + 800)}
                  className="rounded-full bg-[#FE2553] text-white px-4 py-2 text-xs font-bold"
                >
                  +$800
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ROI & Financial Savings Calculator (Section 3.6) */}
      <section className="liquid-glass rounded-[2rem] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 rounded-full bg-[#071E3D] text-[#D4F128] flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </span>
          <div>
            <InteractiveHeading
              as="h2"
              text={t.optimizer.roiTitle}
              className="text-xl font-bold text-[#071E3D] dark:text-white"
            />
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300">
              {t.optimizer.roiSubtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>{t.optimizer.genCostLabel}</span>
                <span className="font-mono-num font-bold text-[#FE2553]">
                  ${roiInputs.monthlyGeneratorUsd}/mo
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={400}
                step={5}
                value={roiInputs.monthlyGeneratorUsd}
                onChange={(e) =>
                  onChangeRoiInputs({
                    monthlyGeneratorUsd: Number(e.target.value),
                  })
                }
                className="w-full accent-[#FE2553]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span>{t.optimizer.gridCostLabel}</span>
                <span className="font-mono-num font-bold text-[#FF9A00]">
                  ${roiInputs.monthlyGridUsd}/mo
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                step={5}
                value={roiInputs.monthlyGridUsd}
                onChange={(e) =>
                  onChangeRoiInputs({ monthlyGridUsd: Number(e.target.value) })
                }
                className="w-full accent-[#FF9A00]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-3xl bg-[#071E3D] text-white p-4">
                <p className="text-xs text-slate-300">{t.optimizer.paybackPeriod}</p>
                <p className="text-xl font-bold font-mono-num text-[#D4F128] mt-1">
                  {roi.paybackYears} {t.optimizer.yearsUnit}
                </p>
              </div>
              <div className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 border border-[#071E3D]/10 dark:border-white/10">
                <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                  {t.optimizer.fiveYearGain}
                </p>
                <p className="text-xl font-bold font-mono-num text-[#FF9A00] mt-1">
                  ${roi.fiveYearNetGainUsd.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Cumulative Break-Even Chart */}
          <div className="lg:col-span-7 rounded-3xl bg-white/75 dark:bg-[#041226]/70 border border-[#071E3D]/10 dark:border-white/10 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#071E3D] dark:text-slate-200">
                {t.optimizer.annualSavings}:{' '}
                <strong className="font-mono-num text-[#FF9A00]">
                  ${roi.annualSavingsUsd.toLocaleString()}/yr
                </strong>
              </span>
              <div className="flex items-center gap-4 text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-full bg-[#FE2553]" />
                  {lang === 'ar' ? 'تكلفة البديل التقليدي' : 'Legacy Bills'}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-full bg-[#071E3D] dark:bg-[#D4F128]" />
                  {lang === 'ar' ? 'تكلفة الطاقة الشمسية' : 'Solar Cost'}
                </span>
              </div>
            </div>
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-44">
              <polyline
                fill="none"
                stroke="#FE2553"
                strokeWidth="3"
                strokeLinecap="round"
                points={legacyLine}
              />
              <polyline
                fill="none"
                stroke="#FF9A00"
                strokeWidth="3"
                strokeDasharray="6 4"
                strokeLinecap="round"
                points={solarLine}
              />
              {roi.yearlyCashflows.map((c) => {
                const x = (c.year / 5) * (w - 48) + 24;
                return (
                  <text
                    key={c.year}
                    x={x}
                    y={h - 4}
                    textAnchor="middle"
                    className="fill-[#071E3D]/70 dark:fill-slate-400 text-[10px] font-mono-num"
                  >
                    Y{c.year}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
}
