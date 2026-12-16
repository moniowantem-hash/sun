'use client';

import React, { useMemo } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  Language,
  MaintenanceRecord,
  MaintenanceTask,
  ServiceRequest,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface MaintenanceTimelineProps {
  lang: Language;
  t: Translations;
  maintenanceRecords: MaintenanceRecord[];
  serviceRequests: ServiceRequest[];
  maintenanceTasks: MaintenanceTask[];
  onLogCleaningToday: () => void;
  onScheduleMaintenance: () => void;
  onOpenMonitor?: () => void;
}

export default function MaintenanceTimeline({
  lang,
  t,
  maintenanceRecords,
  serviceRequests,
  maintenanceTasks,
  onLogCleaningToday,
  onScheduleMaintenance,
  onOpenMonitor,
}: MaintenanceTimelineProps) {
  const latestCleaning = useMemo(
    () =>
      maintenanceRecords.find(
        (r) => r.kind === 'cleaning' && r.status === 'completed'
      ) ?? null,
    [maintenanceRecords]
  );

  const latestTechVisit = useMemo(() => {
    if (serviceRequests.length === 0) return null;
    const completed = serviceRequests.find((r) => r.status === 'completed');
    return completed ?? serviceRequests[0];
  }, [serviceRequests]);

  const completedTasksCount = useMemo(
    () => maintenanceTasks.filter((task) => task.completed).length,
    [maintenanceTasks]
  );

  const timelineEntries = useMemo(() => {
    const recordEntries = maintenanceRecords.map((rec) => ({
      id: rec.id,
      date: rec.date,
      title: lang === 'ar' ? rec.titleAr : rec.titleEn,
      subtitle: rec.notes || rec.technicianName || '',
      status: rec.status,
      kind: rec.kind,
    }));

    const requestEntries = serviceRequests.map((req) => ({
      id: req.id,
      date: req.createdAt,
      title: `${
        req.type === 'installation'
          ? t.marketplace.serviceTypeInstall
          : req.type === 'emergency'
            ? t.marketplace.serviceTypeEmergency
            : t.marketplace.serviceTypeMaint
      } · ${lang === 'ar' ? req.technicianNameAr : req.technicianNameEn}`,
      subtitle: `${req.city}${req.notes ? ` · ${req.notes}` : ''}`,
      status: req.status,
      kind: 'visit' as const,
    }));

    return [...recordEntries, ...requestEntries].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [
    maintenanceRecords,
    serviceRequests,
    lang,
    t.marketplace.serviceTypeInstall,
    t.marketplace.serviceTypeEmergency,
    t.marketplace.serviceTypeMaint,
  ]);

  return (
    <section
      className="space-y-4"
      aria-label={t.dock.serviceMaintenanceTitle}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#081326]/75 dark:text-slate-300 flex items-center gap-2">
          <Wrench className="h-4 w-4 text-[#FFB000]" />
          <span>{t.dock.serviceMaintenanceTitle}</span>
        </h3>

        {onOpenMonitor && (
          <button
            type="button"
            onClick={onOpenMonitor}
            className="text-xs font-bold text-[#081326] dark:text-[#FFB000] hover:underline inline-flex items-center gap-1"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>
              {t.monitor.maintenanceTitle} ({completedTasksCount}/
              {maintenanceTasks.length})
            </span>
          </button>
        )}
      </div>

      {/* Real-Data Highlight Cards: Panel Cleaning & Technician Visit */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Last Solar Panel Cleaning */}
        <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#081326] dark:text-white flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#FFB000]" />
                {t.dock.lastCleaningTitle}
              </span>
              {latestCleaning && (
                <span className="text-[11px] font-mono-num font-bold text-emerald-700 dark:text-[#D4F128]">
                  {latestCleaning.date}
                </span>
              )}
            </div>

            {latestCleaning ? (
              <div className="space-y-1 text-xs text-[#081326]/75 dark:text-slate-300">
                <p>
                  {lang === 'ar'
                    ? latestCleaning.titleAr
                    : latestCleaning.titleEn}
                </p>
                {latestCleaning.nextScheduledDate && (
                  <p className="text-[11px] font-mono-num text-[#081326]/60 dark:text-slate-400">
                    {t.dock.nextScheduledLabel}:{' '}
                    {latestCleaning.nextScheduledDate}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#081326]/65 dark:text-slate-300 leading-relaxed">
                {t.dock.noCleaningRecorded}
              </p>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={onLogCleaningToday}
              className="rounded-full bg-[#081326]/6 hover:bg-[#081326] text-[#081326] hover:text-[#C6FF1A] dark:bg-white/10 dark:text-white dark:hover:bg-[#FFB000] dark:hover:text-[#081326] px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t.dock.logCleaningTodayBtn}</span>
            </button>
          </div>
        </div>

        {/* Last Technician Visit */}
        <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#081326] dark:text-white flex items-center gap-1.5">
                <CalendarCheck className="h-4 w-4 text-[#FF224C]" />
                {t.dock.lastTechVisitTitle}
              </span>
              {latestTechVisit && (
                <span className="text-[11px] font-mono-num font-bold text-[#081326]/75 dark:text-[#FFB000]">
                  {latestTechVisit.createdAt}
                </span>
              )}
            </div>

            {latestTechVisit ? (
              <div className="space-y-1 text-xs text-[#081326]/75 dark:text-slate-300">
                <p className="font-semibold text-[#081326] dark:text-white">
                  {lang === 'ar'
                    ? latestTechVisit.technicianNameAr
                    : latestTechVisit.technicianNameEn}
                </p>
                <p className="text-[11px] text-[#081326]/65 dark:text-slate-400">
                  {latestTechVisit.city} ·{' '}
                  <span className="uppercase font-bold text-[#FF224C]">
                    {latestTechVisit.status}
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#081326]/65 dark:text-slate-300 leading-relaxed">
                {t.dock.noTechVisitRecorded}
              </p>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={onScheduleMaintenance}
              className="rounded-full bg-[#081326] text-[#C6FF1A] hover:bg-[#0E2242] dark:bg-[#FFB000] dark:text-[#081326] px-3.5 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>{t.dock.scheduleMaintenanceBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Maintenance History Timeline */}
      <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/4 border border-[#E6DEC8] dark:border-white/10 p-4 space-y-3">
        <h4 className="text-xs font-bold text-[#081326] dark:text-white">
          {t.dock.maintenanceHistoryTitle}
        </h4>

        {timelineEntries.length === 0 ? (
          <div className="py-5 text-center space-y-3">
            <p className="text-xs text-[#081326]/70 dark:text-slate-300">
              {t.dock.noMaintenanceRecords}
            </p>
            <button
              type="button"
              onClick={onScheduleMaintenance}
              className="rounded-full border border-[#081326]/20 dark:border-white/20 hover:border-[#FFB000] px-4 py-1.5 text-xs font-bold text-[#081326] dark:text-white transition-colors"
            >
              {t.dock.scheduleMaintenanceBtn}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {timelineEntries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl bg-white dark:bg-[#081326]/80 border border-[#E6DEC8]/80 dark:border-white/10 px-3.5 py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {entry.title}
                  </p>
                  {entry.subtitle && (
                    <p className="text-[11px] text-[#081326]/65 dark:text-slate-300 mt-0.5 line-clamp-2">
                      {entry.subtitle}
                    </p>
                  )}
                </div>
                <div className="text-end shrink-0">
                  <p className="text-[11px] font-mono-num font-bold text-[#081326]/75 dark:text-slate-200">
                    {entry.date}
                  </p>
                  <p className="text-[10px] font-bold uppercase text-emerald-700 dark:text-[#D4F128]">
                    {entry.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
