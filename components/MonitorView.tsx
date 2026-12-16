'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Archive,
  BatteryCharging,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  CloudLightning,
  CloudSun,
  Package,
  RotateCcw,
  Settings,
  Sun,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  Language,
  MaintenanceTask,
  PurchaseOrder,
  ServiceRequest,
  SystemSizingResult,
  WeatherForecastDay,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import { computeWeatherForecast } from '@/lib/solar-engine';
import { launchOrderFlyToBin } from '@/lib/fly-to-bin';
import InteractiveHeading from './InteractiveHeading';
import OrderTrashBinModal from './OrderTrashBinModal';
import CitySelectDropdown from './CitySelectDropdown';

interface MonitorViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  maintenanceTasks: MaintenanceTask[];
  maintenanceCycleDays: number;
  maintenanceCycleStartedAt: number;
  orders: PurchaseOrder[];
  trashedOrders: PurchaseOrder[];
  serviceRequests: ServiceRequest[];
  highlightedOrderId?: string | null;
  onToggleMaintenance: (id: string) => void;
  onChangeMaintenanceCycleDays: (days: number) => void;
  onResetMaintenanceCycleNow: () => void;
  onArchiveAllOrders: () => void;
  onRestoreTrashedOrder: (orderId: string) => void;
  onRestoreAllTrashedOrders: () => void;
}

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Tartus'];
const CYCLE_PRESETS = [7, 14, 30, 90] as const;
const MS_PER_DAY = 86_400_000;
const MS_PER_HOUR = 3_600_000;

export default function MonitorView({
  lang,
  t,
  sizing,
  maintenanceTasks,
  maintenanceCycleDays,
  maintenanceCycleStartedAt,
  orders,
  trashedOrders,
  serviceRequests,
  highlightedOrderId,
  onToggleMaintenance,
  onChangeMaintenanceCycleDays,
  onResetMaintenanceCycleNow,
  onArchiveAllOrders,
  onRestoreTrashedOrder,
  onRestoreAllTrashedOrders,
}: MonitorViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = lang === 'ar';

  const [city, setCity] = useState('Damascus');
  const [scenario, setScenario] = useState<'live' | 'cloudy' | 'storm'>('cloudy');
  const [forecast, setForecast] = useState<WeatherForecastDay[]>(() =>
    computeWeatherForecast('Damascus', 'cloudy', Math.max(4000, sizing.eTotalWh * 1.1))
  );

  // Maintenance cycle countdown ticker + settings popover state
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [cycleMenuOpen, setCycleMenuOpen] = useState(false);
  const [customDaysInput, setCustomDaysInput] = useState<string>(() =>
    String(maintenanceCycleDays)
  );
  const cycleSettingsRef = useRef<HTMLDivElement>(null);

  // Red Trash Bin animation & archive modal state
  const [binLidOpen, setBinLidOpen] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [flyingOrderIds, setFlyingOrderIds] = useState<string[]>([]);
  const [binCatchKey, setBinCatchKey] = useState(0);
  const [trashModalOpen, setTrashModalOpen] = useState(false);
  const trashBinBtnRef = useRef<HTMLButtonElement>(null);
  const orderCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const mountedRef = useRef(true);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    const activeTimers = timersRef.current;
    return () => {
      mountedRef.current = false;
      activeTimers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  // Close cycle settings popover on outside click or Escape
  useEffect(() => {
    if (!cycleMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        cycleSettingsRef.current &&
        target &&
        !cycleSettingsRef.current.contains(target)
      ) {
        setCycleMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCycleMenuOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [cycleMenuOpen]);

  useEffect(() => {
    if (!highlightedOrderId || typeof document === 'undefined') return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById('monitor-orders-section');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedOrderId]);

  useEffect(() => {
    let active = true;
    const baseWh = Math.max(4000, sizing.requiredPvW * 5.4 * 0.82);

    fetch(
      `/api/weather?city=${encodeURIComponent(city)}&scenario=${scenario}&baseWh=${Math.round(
        baseWh
      )}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.forecast) {
          setForecast(data.forecast);
        }
      })
      .catch(() => {
        if (active) {
          setForecast(computeWeatherForecast(city, scenario, baseWh));
        }
      });

    return () => {
      active = false;
    };
  }, [city, scenario, sizing.requiredPvW, sizing.eTotalWh]);

  const { remainingWholeDays, remainingRemHours } = useMemo(() => {
    const cycleDurationMs = Math.max(1, maintenanceCycleDays) * MS_PER_DAY;
    const elapsed = Math.max(0, nowMs - maintenanceCycleStartedAt);
    const modElapsed = elapsed % cycleDurationMs;
    const remainingMs = Math.max(0, cycleDurationMs - modElapsed);
    const wholeDays = Math.min(
      maintenanceCycleDays,
      Math.max(0, Math.ceil(remainingMs / MS_PER_DAY))
    );
    const remDaysFloor = Math.floor(remainingMs / MS_PER_DAY);
    const remHours = Math.floor((remainingMs - remDaysFloor * MS_PER_DAY) / MS_PER_HOUR);
    return {
      remainingWholeDays: wholeDays,
      remainingRemHours: remHours,
    };
  }, [nowMs, maintenanceCycleDays, maintenanceCycleStartedAt]);

  const countdownPillLabel =
    lang === 'ar'
      ? `${remainingWholeDays}${t.monitor.cycleDayUnit}`
      : `${remainingWholeDays}D`;

  const scheduleTimeout = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });

  const handleApplyCustomDays = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(customDaysInput));
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const clamped = Math.min(365, Math.max(1, parsed));
    onChangeMaintenanceCycleDays(clamped);
    setNowMs(Date.now());
    setCustomDaysInput(String(clamped));
    setCycleMenuOpen(false);
  };

  const handleTrashBinClick = async () => {
    if (isArchiving) return;

    if (orders.length === 0) {
      if (!prefersReducedMotion) {
        setBinLidOpen(true);
        await scheduleTimeout(150);
        if (!mountedRef.current) return;
        setBinLidOpen(false);
      }
      setTrashModalOpen(true);
      return;
    }

    setIsArchiving(true);
    setBinLidOpen(true);

    // Let the red Trash Bin lid hinge open visibly before orders begin flying
    await scheduleTimeout(prefersReducedMotion ? 50 : 190);
    if (!mountedRef.current) return;

    const snapshotOrders = [...orders];
    const targetEl = trashBinBtnRef.current;
    const isDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');
    const staggerMs = snapshotOrders.length > 5 ? 75 : 105;

    const flightPromises = snapshotOrders.map(
      (ord, idx) =>
        new Promise<void>((resolve) => {
          const launchTimer = window.setTimeout(() => {
            if (!mountedRef.current) {
              resolve();
              return;
            }
            const cardEl = orderCardRefs.current[ord.id] ?? null;
            const subtitle = ord.items
              .map(
                (i) => `${i.quantity}× ${lang === 'ar' ? i.labelAr : i.labelEn}`
              )
              .join(', ');

            setFlyingOrderIds((prev) =>
              prev.includes(ord.id) ? prev : [...prev, ord.id]
            );

            void launchOrderFlyToBin({
              sourceEl: cardEl,
              targetEl,
              orderId: `${ord.id} · ${ord.createdAt}`,
              subtitle,
              totalUsd: ord.totalUsd,
              isDark,
              onArrive: () => {
                if (mountedRef.current) {
                  setBinCatchKey((k) => k + 1);
                }
              },
            }).then(resolve);
          }, (prefersReducedMotion ? 20 : staggerMs) * idx);
          timersRef.current.push(launchTimer);
        })
    );

    await Promise.all(flightPromises);
    if (!mountedRef.current) return;

    await scheduleTimeout(prefersReducedMotion ? 40 : 90);
    if (!mountedRef.current) return;

    onArchiveAllOrders();
    setFlyingOrderIds([]);

    await scheduleTimeout(prefersReducedMotion ? 40 : 150);
    if (!mountedRef.current) return;

    setBinLidOpen(false);
    await scheduleTimeout(prefersReducedMotion ? 40 : 240);
    if (!mountedRef.current) return;

    setIsArchiving(false);
  };

  const today = forecast[0];
  const deficitWh = Math.max(0, sizing.eTotalWh - (today?.forecastYieldWh ?? 0));
  const isCritical = deficitWh > 350;
  const projectedReservePct = Math.max(
    18,
    Math.min(
      96,
      Math.round(((today?.forecastYieldWh ?? 0) / Math.max(1, sizing.eTotalWh)) * 78)
    )
  );

  const renderWeatherIcon = (cond: WeatherForecastDay['condition']) => {
    switch (cond) {
      case 'storm':
        return <CloudLightning className="h-5 w-5 text-[#FE2553]" />;
      case 'overcast':
        return <Cloud className="h-5 w-5 text-slate-400" />;
      case 'partly_cloudy':
        return <CloudSun className="h-5 w-5 text-[#FF9A00]" />;
      default:
        return <Sun className="h-5 w-5 text-[#FF9A00]" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <InteractiveHeading
            as="h1"
            text={t.monitor.title}
            className="text-2xl sm:text-3xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-sm sm:text-base text-[#071E3D]/75 dark:text-slate-300 mt-1 max-w-2xl">
            {t.monitor.subtitle}
          </p>
        </div>

        {/* City & Weather Scenario Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <CitySelectDropdown
            cities={CITIES}
            value={city}
            onChange={setCity}
            ariaLabel={t.monitor.cityLabel}
            lang={lang}
          />

          <div className="liquid-glass rounded-full p-1 flex items-center gap-1">
            {(
              [
                ['live', t.monitor.scenarioLive],
                ['cloudy', t.monitor.scenarioCloudy],
                ['storm', t.monitor.scenarioStorm],
              ] as ['live' | 'cloudy' | 'storm', string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setScenario(key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  scenario === key
                    ? key === 'storm'
                      ? 'bg-[#FE2553] text-white'
                      : 'bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D]'
                    : 'text-[#071E3D]/75 dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Proactive Weather Rationalization Alert */}
      {isCritical ? (
        <div className="rounded-[2rem] bg-[#071E3D] text-white p-6 border border-[#FE2553]/60 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="h-11 w-11 rounded-full bg-[#FE2553] flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-white" />
            </span>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#D4F128]">
                {t.monitor.alertCriticalTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {lang === 'ar'
                  ? `الغطاء السحابي ${today?.cloudCoverPct}% يخفض الإنتاج المتوقع إلى ${(
                      (today?.forecastYieldWh ?? 0) / 1000
                    ).toFixed(2)} ك.و.س مقابل حمل ${(
                      sizing.eTotalWh / 1000
                    ).toFixed(
                      2
                    )} ك.و.س. يُنصح بتأجيل الغسالة وتقليص تشغيل المكيف الليلي بساعتين لحماية البطاريات.`
                  : `${today?.cloudCoverPct}% cloud cover reduces expected yield to ${(
                      (today?.forecastYieldWh ?? 0) / 1000
                    ).toFixed(2)} kWh vs. ${(sizing.eTotalWh / 1000).toFixed(
                      2
                    )} kWh daily load. Defer heavy daytime motors (washing machine/pump) and trim overnight AC by 2 hrs to protect battery health.`}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#FE2553] px-4 py-1.5 text-xs font-mono-num font-bold whitespace-nowrap shrink-0">
            -{(deficitWh / 1000).toFixed(2)} kWh
          </span>
        </div>
      ) : (
        <div className="liquid-glass rounded-full px-6 py-4 flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-[#FF9A00] shrink-0" />
          <p className="text-sm font-semibold text-[#071E3D] dark:text-white">
            {t.monitor.alertNormalTitle} —{' '}
            <span className="font-mono-num">
              {((today?.forecastYieldWh ?? 0) / 1000).toFixed(2)} kWh
            </span>
          </p>
        </div>
      )}

      {/* 4 Telemetry KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="liquid-glass rounded-[2rem] p-5">
          <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
            {t.monitor.expectedYield}
          </p>
          <p className="text-2xl font-bold font-mono-num text-[#FF9A00] mt-1">
            {((today?.forecastYieldWh ?? 0) / 1000).toFixed(2)} kWh
          </p>
        </div>
        <div className="liquid-glass rounded-[2rem] p-5">
          <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
            {t.monitor.requiredLoad}
          </p>
          <p className="text-2xl font-bold font-mono-num text-[#071E3D] dark:text-white mt-1">
            {(sizing.eTotalWh / 1000).toFixed(2)} kWh
          </p>
        </div>
        <div className="rounded-[2rem] bg-[#071E3D] text-white p-5">
          <p className="text-xs text-slate-300">{t.monitor.batteryReserve}</p>
          <p className="text-2xl font-bold font-mono-num text-[#D4F128] mt-1 flex items-center gap-2">
            <BatteryCharging className="h-5 w-5" />
            {projectedReservePct}%
          </p>
        </div>
        <div className="liquid-glass rounded-[2rem] p-5">
          <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
            {t.monitor.cloudCover}
          </p>
          <p className="text-2xl font-bold font-mono-num text-[#FE2553] mt-1">
            {today?.cloudCoverPct ?? 0}%
          </p>
        </div>
      </div>

      {/* 5-Day Forecast & Maintenance Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 liquid-glass rounded-[2rem] p-6 space-y-5">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white">
            {t.monitor.forecastChartTitle}
          </h2>

          <div className="space-y-3">
            {forecast.map((day) => {
              const maxBar = Math.max(sizing.eTotalWh * 1.3, day.forecastYieldWh, 1);
              const pct = Math.min(100, Math.round((day.forecastYieldWh / maxBar) * 100));
              const belowLoad = day.forecastYieldWh < sizing.eTotalWh;
              return (
                <div
                  key={day.dayLabelEn}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-3.5 flex items-center gap-4"
                >
                  <div className="w-24 flex items-center gap-2 shrink-0">
                    {renderWeatherIcon(day.condition)}
                    <div>
                      <p className="text-xs font-bold">
                        {lang === 'ar' ? day.dayLabelAr : day.dayLabelEn}
                      </p>
                      <p className="text-[11px] font-mono-num text-[#071E3D]/60 dark:text-slate-400">
                        {day.tempC}°C · {day.cloudCoverPct}%
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 h-3 rounded-full bg-[#071E3D]/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        belowLoad ? 'bg-[#FE2553]' : 'bg-[#FF9A00]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <span className="font-mono-num text-xs font-bold w-20 text-end">
                    {(day.forecastYieldWh / 1000).toFixed(2)} kWh
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Refined Periodic Preventive Maintenance Schedule */}
        <section className="lg:col-span-5 liquid-glass rounded-[2rem] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#FF9A00]" />
              <span>{t.monitor.maintenanceTitle}</span>
            </h2>

            {/* Countdown Pill + Settings Gear Control */}
            <div
              ref={cycleSettingsRef}
              className="relative flex items-center gap-1.5 shrink-0"
            >
              <span
                title={`${t.monitor.cyclePillTooltip} — ${remainingWholeDays}${t.monitor.cycleDayUnit} ${remainingRemHours}${t.monitor.cycleHourUnit}`}
                className="rounded-full bg-[#0A192F] text-[#C6FF1A] border border-[#0A192F]/20 dark:border-[#C6FF1A]/35 px-2.5 py-1 text-xs font-mono-num font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Clock className="h-3 w-3 text-[#C6FF1A]" />
                <span>{countdownPillLabel}</span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setCycleMenuOpen((prev) => {
                    const next = !prev;
                    if (next) {
                      setCustomDaysInput(String(maintenanceCycleDays));
                    }
                    return next;
                  });
                }}
                aria-expanded={cycleMenuOpen}
                aria-label={t.monitor.cycleSettingsAria}
                className={`h-7 w-7 rounded-full border flex items-center justify-center transition-colors ${
                  cycleMenuOpen
                    ? 'bg-[#0A192F] text-[#C6FF1A] border-[#C6FF1A]/50'
                    : 'bg-[#FAF6F0] dark:bg-[#0A192F] text-[#0A192F] dark:text-[#FAF6F0] border-[#E6DEC8] dark:border-white/15 hover:border-[#FF224C]/55 hover:text-[#FF224C] dark:hover:border-[#C6FF1A]/55 dark:hover:text-[#C6FF1A]'
                }`}
              >
                <Settings
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    cycleMenuOpen ? 'rotate-45' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {cycleMenuOpen && (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 6, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4, scale: 0.96 }
                    }
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute end-0 top-full mt-2 z-30 w-64 sm:w-72 rounded-2xl p-4 shadow-2xl border bg-[#FAF6F0] text-[#0A192F] border-[#E6DEC8] dark:bg-[#0A192F] dark:text-[#FAF6F0] dark:border-[#C6FF1A]/25 space-y-3"
                  >
                    <div>
                      <p className="text-xs font-bold">
                        {t.monitor.cyclePopoverTitle}
                      </p>
                      <p className="text-[11px] text-[#0A192F]/65 dark:text-slate-300 mt-0.5 leading-snug">
                        {t.monitor.cyclePopoverSubtitle}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#0A192F]/70 dark:text-slate-300">
                        {t.monitor.cyclePresetsLabel}
                      </p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {CYCLE_PRESETS.map((preset) => {
                          const active = maintenanceCycleDays === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => {
                                onChangeMaintenanceCycleDays(preset);
                                setNowMs(Date.now());
                                setCustomDaysInput(String(preset));
                                setCycleMenuOpen(false);
                              }}
                              className={`rounded-xl py-1.5 text-xs font-mono-num font-bold border transition-colors ${
                                active
                                  ? 'bg-[#0A192F] text-[#C6FF1A] border-[#0A192F] dark:bg-[#C6FF1A] dark:text-[#0A192F] dark:border-[#C6FF1A]'
                                  : 'bg-white/85 dark:bg-white/10 text-[#0A192F] dark:text-[#FAF6F0] border-[#E6DEC8] dark:border-white/15 hover:border-[#FF224C]/55'
                              }`}
                            >
                              {lang === 'ar'
                                ? `${preset}${t.monitor.cycleDayUnit}`
                                : `${preset}D`}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <form onSubmit={handleApplyCustomDays} className="space-y-1.5">
                      <label
                        htmlFor="maintenance-custom-days"
                        className="block text-[11px] font-semibold text-[#0A192F]/70 dark:text-slate-300"
                      >
                        {t.monitor.cycleCustomDaysLabel}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="maintenance-custom-days"
                          type="number"
                          min={1}
                          max={365}
                          value={customDaysInput}
                          onChange={(e) => setCustomDaysInput(e.target.value)}
                          className="w-full rounded-xl bg-white dark:bg-[#081326] border border-[#E6DEC8] dark:border-white/15 px-3 py-1.5 text-xs font-mono-num font-bold text-[#0A192F] dark:text-[#FAF6F0] focus:outline-none focus:border-[#0A192F] dark:focus:border-[#C6FF1A]"
                        />
                        <button
                          type="submit"
                          className="rounded-xl bg-[#FF224C] hover:bg-[#e11b47] text-white px-3 py-1.5 text-xs font-bold shrink-0 transition-colors"
                        >
                          {t.monitor.cycleApplyBtn}
                        </button>
                      </div>
                    </form>

                    <div className="pt-2 border-t border-[#E6DEC8] dark:border-white/10 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#0A192F]/65 dark:text-slate-300 font-mono-num">
                        {t.monitor.cycleNextResetPrefix}{' '}
                        {remainingWholeDays}
                        {t.monitor.cycleDayUnit} {remainingRemHours}
                        {t.monitor.cycleHourUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetMaintenanceCycleNow();
                          setNowMs(Date.now());
                          setCycleMenuOpen(false);
                        }}
                        className="text-[#FF224C] hover:underline font-semibold inline-flex items-center gap-1 shrink-0"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>{t.monitor.cycleResetNowBtn}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="space-y-2.5">
            {maintenanceTasks.map((task) => (
              <label
                key={task.id}
                className={`rounded-3xl p-3.5 flex items-start gap-3 cursor-pointer border transition-all duration-300 ease-out ${
                  task.completed
                    ? 'bg-[#0A192F] border-[#C6FF1A]/40 shadow-[0_12px_28px_-14px_rgba(10,25,47,0.72)]'
                    : 'bg-[#FAF6F0]/90 dark:bg-white/10 border-[#E6DEC8]/85 dark:border-white/10 hover:border-[#0A192F]/25 dark:hover:border-[#C6FF1A]/30'
                }`}
              >
                <span className="relative mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleMaintenance(task.id)}
                    className="sr-only peer"
                  />
                  <span
                    className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all duration-300 peer-focus-visible:ring-2 peer-focus-visible:ring-[#C6FF1A] peer-focus-visible:ring-offset-2 ${
                      task.completed
                        ? 'bg-[#0A192F] border-[#C6FF1A] shadow-[0_0_12px_rgba(198,255,26,0.38)]'
                        : 'bg-white dark:bg-[#081326]/80 border-[#0A192F]/35 dark:border-white/30'
                    }`}
                  >
                    <motion.span
                      initial={false}
                      animate={{
                        scale: task.completed ? 1 : 0.4,
                        opacity: task.completed ? 1 : 0,
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0.08 : 0.22,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex items-center justify-center"
                    >
                      <Check
                        className="h-3.5 w-3.5 text-[#C6FF1A]"
                        strokeWidth={3}
                      />
                    </motion.span>
                  </span>
                </span>

                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold leading-snug">
                    <span
                      data-checked={task.completed ? 'true' : 'false'}
                      className={`suncell-strike-text ${
                        task.completed
                          ? 'text-[#C6FF1A]'
                          : 'text-[#071E3D] dark:text-white'
                      }`}
                    >
                      {lang === 'ar' ? task.titleAr : task.titleEn}
                    </span>
                  </p>
                  <p
                    className={`text-[11px] transition-colors duration-300 ${
                      task.completed
                        ? 'text-[#FAF6F0]/72'
                        : 'text-[#071E3D]/65 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'ar' ? task.cadenceAr : task.cadenceEn}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Purchase Orders (with Red Animated Trash Bin) & Service Requests Tracking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section
          id="monitor-orders-section"
          className="liquid-glass rounded-[2rem] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2 min-w-0">
              <Package className="h-4 w-4 text-[#FF9A00] shrink-0" />
              <span className="truncate">{t.monitor.ordersTitle}</span>
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              {trashedOrders.length > 0 && orders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTrashModalOpen(true)}
                  className="rounded-full bg-[#FF224C]/10 hover:bg-[#FF224C]/18 text-[#FF224C] border border-[#FF224C]/25 px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>
                    {t.monitor.trashBinViewArchived} ({trashedOrders.length})
                  </span>
                </button>
              )}

              {/* Red Interactive Trash Bin Destination Button */}
              <motion.button
                ref={trashBinBtnRef}
                type="button"
                disabled={isArchiving}
                onClick={handleTrashBinClick}
                aria-label={
                  orders.length > 0
                    ? t.monitor.trashBinBtnArchive
                    : t.monitor.trashBinBtnOpen
                }
                title={
                  orders.length > 0
                    ? t.monitor.trashBinBtnArchive
                    : t.monitor.trashBinBtnOpen
                }
                animate={
                  binCatchKey > 0 && !prefersReducedMotion
                    ? { scale: [1, 1.12, 0.96, 1] }
                    : undefined
                }
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="group relative h-10 min-w-[40px] rounded-full bg-[#FF224C] hover:bg-[#e11b47] text-white border border-[#FF224C]/80 px-3 flex items-center justify-center gap-1.5 shadow-[0_10px_26px_-8px_rgba(255,34,76,0.52)] hover:shadow-[0_14px_34px_-6px_rgba(255,34,76,0.72)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:cursor-wait"
              >
                {/* Articulated Trash Bin Body + Animated Hinged Lid */}
                <span className="relative inline-flex items-center justify-center h-5 w-5 overflow-visible">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ clipPath: 'inset(28% 0% 0% 0%)' }}
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </span>
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                    style={{
                      clipPath: 'inset(0% -25% 70% -25%)',
                      transformOrigin: isRtl ? '18% 27%' : '82% 27%',
                    }}
                    animate={
                      binLidOpen
                        ? {
                            rotate: isRtl ? 44 : -44,
                            y: -3.5,
                            x: isRtl ? -1.2 : 1.2,
                          }
                        : { rotate: 0, y: 0, x: 0 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.08 : 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </motion.span>
                </span>

                {trashedOrders.length > 0 && orders.length === 0 && (
                  <span className="font-mono-num text-[11px] font-bold">
                    {trashedOrders.length}
                  </span>
                )}
              </motion.button>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#071E3D]/65 dark:text-slate-300">
                {t.monitor.noOrders}
              </p>
              {trashedOrders.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTrashModalOpen(true)}
                  className="self-start sm:self-auto rounded-full bg-[#FF224C]/10 hover:bg-[#FF224C]/18 text-[#FF224C] border border-[#FF224C]/25 px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>
                    {t.monitor.trashBinBtnOpen} ({trashedOrders.length})
                  </span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => {
                const isHighlighted = highlightedOrderId === ord.id;
                const isFlying = flyingOrderIds.includes(ord.id);
                return (
                  <div
                    key={ord.id}
                    ref={(el) => {
                      orderCardRefs.current[ord.id] = el;
                    }}
                    className={`rounded-3xl p-4 flex items-center justify-between gap-3 transition-all duration-200 ${
                      isFlying
                        ? 'opacity-0 scale-95 pointer-events-none'
                        : isHighlighted
                          ? 'bg-[#FFFBF0] dark:bg-white/15 ring-2 ring-[#FFB000]/75 dark:ring-[#D4F128]/75 shadow-md'
                          : 'bg-white/75 dark:bg-white/10'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-mono-num font-bold text-[#071E3D] dark:text-white">
                        {ord.id} · {ord.createdAt}
                      </p>
                      <p className="text-xs text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
                        {ord.items
                          .map(
                            (i) =>
                              `${i.quantity}× ${lang === 'ar' ? i.labelAr : i.labelEn}`
                          )
                          .join(', ')}
                      </p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className="font-mono-num text-sm font-bold text-[#FF9A00]">
                        ${ord.totalUsd.toLocaleString()}
                      </p>
                      <span className="text-[11px] font-semibold uppercase text-[#071E3D] dark:text-[#D4F128]">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#FE2553]" />
            <span>{t.monitor.requestsTitle}</span>
          </h2>
          {serviceRequests.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#071E3D]/65 dark:text-slate-300">
              {t.monitor.noRequests}
            </p>
          ) : (
            <div className="space-y-3">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-[#071E3D] dark:text-white">
                      {lang === 'ar'
                        ? req.technicianNameAr
                        : req.technicianNameEn}{' '}
                      ({req.city})
                    </p>
                    <p className="text-xs text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
                      {req.type} · {req.notes}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#071E3D] text-[#D4F128] px-3 py-1 text-[11px] font-bold uppercase shrink-0">
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <OrderTrashBinModal
        open={trashModalOpen}
        lang={lang}
        t={t}
        trashedOrders={trashedOrders}
        onClose={() => setTrashModalOpen(false)}
        onRestoreOrder={onRestoreTrashedOrder}
        onRestoreAll={onRestoreAllTrashedOrders}
      />
    </div>
  );
}
