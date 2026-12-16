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
  X,
} from 'lucide-react';
import { Language, MckpSolution, RoiResult } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface BudgetPreviewModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  budgetUsd: number;
  includeUsed: boolean;
  mckp: MckpSolution;
  roi: RoiResult;
  onChangeBudget: (val: number) => void;
  onChangeIncludeUsed: (val: boolean) => void;
  onClose: () => void;
  onOpenFullOptimizer: () => void;
  onMatchMarketplace: () => void;
}

export default function BudgetPreviewModal({
  open,
  lang,
  t,
  budgetUsd,
  includeUsed,
  mckp,
  roi,
  onChangeBudget,
  onChangeIncludeUsed,
  onClose,
  onOpenFullOptimizer,
  onMatchMarketplace,
}: BudgetPreviewModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#08142B]/55 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.optimizer.title}
    >
      <div className="liquid-glass bg-[#FFFDF7] dark:bg-[#08142B] rounded-[2rem] max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#08142B] dark:text-white">
              {t.optimizer.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#08142B]/70 dark:text-slate-300 mt-0.5">
              {t.optimizer.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
            aria-label="Close"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Budget Slider + Certified Used Toggle */}
        <div className="rounded-3xl bg-[#FAF7F0] dark:bg-white/5 border border-[#E6DEC8] dark:border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>{t.optimizer.budgetLabel}</span>
            <span className="font-mono-num text-lg font-bold text-[#FFB000]">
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
            className="w-full accent-[#FF2A55]"
          />
          <label className="flex items-center justify-between gap-2 text-xs font-medium cursor-pointer pt-1">
            <span>{t.optimizer.includeUsedLabel}</span>
            <input
              type="checkbox"
              checked={includeUsed}
              onChange={(e) => onChangeIncludeUsed(e.target.checked)}
              className="h-4 w-4 accent-[#FF2A55]"
            />
          </label>
        </div>

        {/* Live MCKP Result Summary */}
        {mckp.feasible && mckp.panel && mckp.inverter && mckp.battery ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-bold text-[#08142B] dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-[#FFB000]" />
                {t.optimizer.feasibleBadge}
              </span>
              <span className="rounded-full bg-[#08142B] text-[#D4F128] px-3 py-1 text-xs font-mono-num font-bold">
                {t.optimizer.coverage}: {mckp.loadCoveragePct}%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-[#08142B] text-white p-3">
                <p className="text-[11px] text-slate-300">
                  {t.optimizer.totalSystemCost}
                </p>
                <p className="text-lg font-bold font-mono-num text-[#D4F128]">
                  ${mckp.effectiveCostAfterPromoUsd.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/10 p-3 border border-[#E6DEC8] dark:border-white/10">
                <p className="text-[11px] text-[#08142B]/70 dark:text-slate-300">
                  {t.optimizer.paybackPeriod}
                </p>
                <p className="text-lg font-bold font-mono-num text-[#FFB000]">
                  {roi.paybackYears} {t.optimizer.yearsUnit}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/10 p-3 border border-[#E6DEC8] dark:border-white/10">
                <p className="text-[11px] text-[#08142B]/70 dark:text-slate-300">
                  {t.optimizer.fiveYearGain}
                </p>
                <p className="text-lg font-bold font-mono-num text-[#08142B] dark:text-white">
                  ${roi.fiveYearNetGainUsd.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="rounded-full bg-[#FAF7F0] dark:bg-white/10 border border-[#E6DEC8] dark:border-white/10 px-4 py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <Sun className="h-4 w-4 text-[#FFB000]" />
                  {mckp.panelCount}× {mckp.panel.brand}{' '}
                  {lang === 'ar' ? mckp.panel.modelAr : mckp.panel.modelEn}
                </span>
                <span className="font-mono-num font-bold">
                  ${(mckp.panel.priceUsd * mckp.panelCount).toLocaleString()}
                </span>
              </div>
              <div className="rounded-full bg-[#FAF7F0] dark:bg-white/10 border border-[#E6DEC8] dark:border-white/10 px-4 py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <Cpu className="h-4 w-4 text-[#FF2A55]" />
                  1× {mckp.inverter.brand}{' '}
                  {lang === 'ar' ? mckp.inverter.modelAr : mckp.inverter.modelEn}
                </span>
                <span className="font-mono-num font-bold">
                  ${mckp.inverter.priceUsd.toLocaleString()}
                </span>
              </div>
              <div className="rounded-full bg-[#FAF7F0] dark:bg-white/10 border border-[#E6DEC8] dark:border-white/10 px-4 py-2.5 flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  <BatteryCharging className="h-4 w-4 text-[#08142B] dark:text-[#D4F128]" />
                  {mckp.batteryCount}× {mckp.battery.brand}{' '}
                  {lang === 'ar' ? mckp.battery.modelAr : mckp.battery.modelEn}
                </span>
                <span className="font-mono-num font-bold">
                  ${(mckp.battery.priceUsd * mckp.batteryCount).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-[#FF2A55]/10 border border-[#FF2A55]/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#FF2A55]">
              <AlertCircle className="h-4 w-4" />
              <span>{t.optimizer.infeasibleBadge}</span>
            </div>
            <p className="text-xs text-[#08142B]/80 dark:text-slate-200">
              {t.optimizer.infeasibleHint}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onOpenFullOptimizer}
            className="rounded-full bg-[#08142B] text-[#D4F128] px-5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-1.5"
          >
            <span>{t.studio.openFullOptimizer}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>

          {mckp.feasible && (
            <button
              type="button"
              onClick={onMatchMarketplace}
              className="rounded-full bg-[#FF2A55] hover:bg-[#e11b47] text-white px-5 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-1.5"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t.optimizer.sendToMarketplace}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
