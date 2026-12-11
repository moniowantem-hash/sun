'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Cloud,
  CloudLightning,
  CloudSun,
  MapPin,
  Package,
  Sun,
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
import InteractiveHeading from './InteractiveHeading';

interface MonitorViewProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  maintenanceTasks: MaintenanceTask[];
  orders: PurchaseOrder[];
  serviceRequests: ServiceRequest[];
  onToggleMaintenance: (id: string) => void;
}

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Tartus'];

export default function MonitorView({
  lang,
  t,
  sizing,
  maintenanceTasks,
  orders,
  serviceRequests,
  onToggleMaintenance,
}: MonitorViewProps) {
  const [city, setCity] = useState('Damascus');
  const [scenario, setScenario] = useState<'live' | 'cloudy' | 'storm'>('cloudy');
  const [forecast, setForecast] = useState<WeatherForecastDay[]>(() =>
    computeWeatherForecast('Damascus', 'cloudy', Math.max(4000, sizing.eTotalWh * 1.1))
  );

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
          <div className="liquid-glass rounded-full px-3.5 py-2 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#FF9A00]" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label={t.monitor.cityLabel}
              className="bg-transparent text-xs sm:text-sm font-semibold text-[#071E3D] dark:text-white focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="text-[#071E3D]">
                  {c}
                </option>
              ))}
            </select>
          </div>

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

        {/* Periodic Preventive Maintenance Checklist */}
        <section className="lg:col-span-5 liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#FF9A00]" />
            <span>{t.monitor.maintenanceTitle}</span>
          </h2>

          <div className="space-y-2.5">
            {maintenanceTasks.map((task) => (
              <label
                key={task.id}
                className="rounded-3xl bg-white/75 dark:bg-white/10 p-3.5 flex items-start gap-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleMaintenance(task.id)}
                  className="mt-1 h-4 w-4 accent-[#071E3D] dark:accent-[#FF9A00]"
                />
                <div className="space-y-0.5">
                  <p
                    className={`text-xs sm:text-sm font-semibold ${
                      task.completed
                        ? 'line-through opacity-60'
                        : 'text-[#071E3D] dark:text-white'
                    }`}
                  >
                    {lang === 'ar' ? task.titleAr : task.titleEn}
                  </p>
                  <p className="text-[11px] text-[#071E3D]/65 dark:text-slate-300">
                    {lang === 'ar' ? task.cadenceAr : task.cadenceEn}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Purchase Orders & Service Requests Tracking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <Package className="h-4 w-4 text-[#FF9A00]" />
            <span>{t.monitor.ordersTitle}</span>
          </h2>
          {orders.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#071E3D]/65 dark:text-slate-300">
              {t.monitor.noOrders}
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 flex items-center justify-between gap-3"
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
              ))}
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
    </div>
  );
}
