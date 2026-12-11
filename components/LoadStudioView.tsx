'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Droplets,
  FileDown,
  Flame,
  Home,
  Info,
  Laptop,
  Lightbulb,
  Maximize2,
  PanelLeftClose,
  PanelRightClose,
  Refrigerator,
  Search,
  Snowflake,
  Store,
  Tv,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  AdvancedSolarParams,
  ApplianceCatalogItem,
  ApplianceCategory,
  FacilityType,
  Language,
  MckpSolution,
  PlacedAppliance,
  RoiResult,
  RoomNode,
  SystemSizingResult,
} from '@/lib/types';
import { APPLIANCE_CATALOG } from '@/lib/solar-data';
import { Translations } from '@/lib/i18n';
import { exportEngineeringPdf } from '@/lib/pdf-report';
import CadFloorPlanCanvas from './CadFloorPlanCanvas';
import InteractiveHeading from './InteractiveHeading';

interface LoadStudioViewProps {
  lang: Language;
  t: Translations;
  facilityType: FacilityType;
  projectName: string;
  rooms: RoomNode[];
  params: AdvancedSolarParams;
  sizing: SystemSizingResult;
  mckp: MckpSolution | null;
  roi: RoiResult | null;
  reactiveAlert: { en: string; ar: string } | null;
  canUndo: boolean;
  canRedo: boolean;
  onChangeFacility: (ft: FacilityType) => void;
  onChangeProjectName: (name: string) => void;
  onUpdateParams: (next: Partial<AdvancedSolarParams>) => void;
  onAddRoomWithGeometry: (room: RoomNode) => void;
  onUpdateRoom: (roomId: string, patch: Partial<RoomNode>) => void;
  onDeleteRoom: (roomId: string) => void;
  onAddAppliance: (
    roomId: string,
    item: ApplianceCatalogItem,
    xRel?: number,
    yRel?: number
  ) => void;
  onUpdateAppliance: (
    roomId: string,
    instanceId: string,
    patch: Partial<PlacedAppliance>
  ) => void;
  onRemoveAppliance: (roomId: string, instanceId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenBudgetPreview: () => void;
}

function renderApplianceIcon(iconName: string) {
  const cls = 'h-4 w-4 text-[#00E5FF] shrink-0';
  switch (iconName) {
    case 'Wind':
      return <Wind className={cls} />;
    case 'Snowflake':
      return <Snowflake className={cls} />;
    case 'Refrigerator':
      return <Refrigerator className={cls} />;
    case 'Lightbulb':
      return <Lightbulb className="h-4 w-4 text-[#DFFF00] shrink-0" />;
    case 'Tv':
      return <Tv className={cls} />;
    case 'Waves':
      return <Waves className={cls} />;
    case 'Droplets':
      return <Droplets className={cls} />;
    case 'Flame':
      return <Flame className="h-4 w-4 text-[#FFB000] shrink-0" />;
    case 'Zap':
      return <Zap className="h-4 w-4 text-[#DFFF00] shrink-0" />;
    case 'Store':
      return <Store className={cls} />;
    default:
      return <Laptop className={cls} />;
  }
}

export default function LoadStudioView({
  lang,
  t,
  facilityType,
  projectName,
  rooms,
  params,
  sizing,
  mckp,
  roi,
  reactiveAlert,
  canUndo,
  canRedo,
  onChangeFacility,
  onChangeProjectName,
  onUpdateParams,
  onAddRoomWithGeometry,
  onUpdateRoom,
  onDeleteRoom,
  onAddAppliance,
  onUpdateAppliance,
  onRemoveAppliance,
  onUndo,
  onRedo,
  onOpenBudgetPreview,
}: LoadStudioViewProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedApplianceId, setSelectedApplianceId] = useState<string | null>(
    null
  );

  // Floating AutoCAD Slate HUD Collapse / Focus States
  const [facilityCollapsed, setFacilityCollapsed] = useState(false);
  const [libraryCollapsed, setLibraryCollapsed] = useState(false);
  const [sizingCollapsed, setSizingCollapsed] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  // Library Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | ApplianceCategory
  >('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [hoverHour, setHoverHour] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      queueMicrotask(() => {
        setFacilityCollapsed(true);
        setLibraryCollapsed(true);
        setSizingCollapsed(true);
      });
    }
  }, []);

  useEffect(() => {
    if (reactiveAlert) {
      queueMicrotask(() => setAlertDismissed(false));
    }
  }, [reactiveAlert]);

  const fallbackTargetRoom =
    (selectedRoomId ? rooms.find((r) => r.id === selectedRoomId) : null) ??
    rooms[0] ??
    null;

  const filteredAppliances = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return APPLIANCE_CATALOG.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter]);

  const exceedsRoofCeiling = sizing.recommendedPanels550W > sizing.maxPanelsByRoof;

  // 24h CAD Oscilloscope Wave geometry
  const maxCurveW = Math.max(1200, ...sizing.hourlyCurve);
  const chartW = 540;
  const chartH = 148;
  const curvePoints = sizing.hourlyCurve
    .map((val, hour) => {
      const x = (hour / 23) * (chartW - 24) + 12;
      const y = chartH - 18 - (val / maxCurveW) * (chartH - 36);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const areaPoints = `12,${chartH - 18} ${curvePoints} ${chartW - 12},${chartH - 18}`;

  const cadPanelClass =
    'bg-[#1A212A]/95 backdrop-blur-xl border border-[#2A3544] text-slate-100 shadow-[0_18px_42px_-16px_rgba(0,0,0,0.72)]';

  return (
    <div dir="ltr" className="relative w-full h-full overflow-hidden">
      {/* 1. FULL-VIEWPORT DARK AUTOCAD DRAFTING CANVAS */}
      <CadFloorPlanCanvas
        lang={lang}
        t={t}
        rooms={rooms}
        selectedRoomId={selectedRoomId}
        selectedApplianceId={selectedApplianceId}
        canUndo={canUndo}
        canRedo={canRedo}
        zenMode={zenMode}
        leftDockExpanded={!sizingCollapsed}
        rightDockExpanded={!libraryCollapsed}
        onToggleZenMode={() => setZenMode((z) => !z)}
        onSelectRoom={(id) => setSelectedRoomId(id)}
        onSelectAppliance={(roomId, appId) => {
          setSelectedRoomId(roomId);
          setSelectedApplianceId(appId);
        }}
        onAddRoomWithGeometry={(newRoom) => {
          onAddRoomWithGeometry(newRoom);
          setSelectedRoomId(newRoom.id);
          setSelectedApplianceId(null);
        }}
        onUpdateRoom={onUpdateRoom}
        onDeleteRoom={onDeleteRoom}
        onAddApplianceAt={(roomId, item, xRel, yRel) =>
          onAddAppliance(roomId, item, xRel, yRel)
        }
        onUpdateAppliance={onUpdateAppliance}
        onRemoveAppliance={(roomId, appId) => {
          onRemoveAppliance(roomId, appId);
          if (selectedApplianceId === appId) setSelectedApplianceId(null);
        }}
        onUndo={onUndo}
        onRedo={onRedo}
      />

      {/* 2. TOP-CENTER REACTIVE THRESHOLD ALERT TOAST */}
      <AnimatePresence>
        {!zenMode && reactiveAlert && !alertDismissed && (
          <motion.div
            key="reactive-toast"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-none absolute top-14 inset-x-0 z-20 flex justify-center px-4"
          >
            <div
              role="status"
              className="pointer-events-auto max-w-lg rounded-lg bg-[#1A212A]/96 text-white backdrop-blur-xl px-4 py-2 flex items-center gap-2.5 shadow-2xl border border-[#FF2A55]/55"
            >
              <span className="h-6 w-6 rounded bg-[#FF2A55] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-3.5 w-3.5 text-white" />
              </span>
              <p className="text-[11px] sm:text-xs font-medium text-[#DFFF00] line-clamp-2">
                {lang === 'ar' ? reactiveAlert.ar : reactiveAlert.en}
              </p>
              <button
                type="button"
                onClick={() => setAlertDismissed(true)}
                className="rounded p-1 text-white/70 hover:text-white shrink-0"
                aria-label="Dismiss alert"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. LEFT SIZING & METRICS PANEL ("محرك التحجيم اللحظي") */}
      <AnimatePresence>
        {!zenMode && (
          <motion.div
            key="left-sizing-hud"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute top-13 bottom-11 left-3 z-20 flex flex-col items-start gap-2 max-w-[calc(100vw-1.5rem)]"
          >
            {/* Primary Actions Strip */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenBudgetPreview}
                className="rounded-lg bg-[#FF224C] px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-[#FF224C]/30 hover:bg-[#e11b47] transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{t.studio.goToOptimizer}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={() =>
                  exportEngineeringPdf({
                    projectName,
                    facilityType,
                    rooms,
                    params,
                    sizing,
                    mckp,
                    roi,
                  })
                }
                className={`${cadPanelClass} rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#00E5FF] flex items-center gap-1.5 hover:border-[#00E5FF] transition-colors whitespace-nowrap`}
                title={t.studio.exportPdf}
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>PDF</span>
              </button>
            </div>

            {sizingCollapsed ? (
              <button
                type="button"
                onClick={() => setSizingCollapsed(false)}
                className={`${cadPanelClass} pointer-events-auto rounded-lg px-3 py-2 flex items-center gap-2.5 text-xs hover:border-[#00E5FF] transition-colors`}
                title={t.studio.hudExpand}
              >
                <BarChart3 className="h-4 w-4 text-[#00E5FF] shrink-0" />
                <div className="flex items-center gap-2 font-mono-num font-bold whitespace-nowrap">
                  <span className="text-[#DFFF00]">
                    {(sizing.eTotalWh / 1000).toFixed(2)} kWh
                  </span>
                  <span className="text-slate-500">|</span>
                  <span className="text-white">{sizing.pPeakW}W</span>
                  <span className="text-slate-500">|</span>
                  <span
                    className={
                      exceedsRoofCeiling ? 'text-[#FF2A55]' : 'text-[#00E5FF]'
                    }
                  >
                    {sizing.recommendedPanels550W}/{sizing.maxPanelsByRoof}
                  </span>
                  <span className="hidden sm:inline text-slate-500">|</span>
                  <span className="hidden sm:inline text-[#DFFF00]">
                    {sizing.requiredBatteryAh}Ah
                  </span>
                </div>
                <Maximize2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </button>
            ) : (
              <aside
                className={`pointer-events-auto flex-1 min-h-0 flex flex-col ${cadPanelClass} w-[300px] sm:w-[322px] rounded-xl p-3.5 space-y-2.5`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#2A3544] shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <BarChart3 className="h-4 w-4 text-[#00E5FF] shrink-0" />
                    <InteractiveHeading
                      as="h2"
                      text={t.studio.liveMetricsTitle}
                      className="text-xs sm:text-sm font-bold text-white truncate"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSizingCollapsed(true)}
                    className="rounded p-1 text-slate-400 hover:bg-[#0F1318] hover:text-[#00E5FF] shrink-0"
                    aria-label={t.studio.hudMinimize}
                    title={t.studio.hudMinimize}
                  >
                    <PanelLeftClose className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>

                {/* Scrollable CAD Telemetry Body */}
                <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pe-0.5 cad-scrollbar">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-[#0F1318] border border-[#263140] p-2.5">
                      <p className="text-[10px] text-slate-400">
                        {t.studio.dailyEnergy}
                      </p>
                      <p className="text-base font-bold font-mono-num text-[#DFFF00] mt-0.5">
                        {(sizing.eTotalWh / 1000).toFixed(2)} kWh
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#0F1318] border border-[#263140] p-2.5">
                      <p className="text-[10px] text-slate-400">
                        {t.studio.peakPower}
                      </p>
                      <p className="text-base font-bold font-mono-num text-white mt-0.5">
                        {sizing.pPeakW} W
                      </p>
                      <p className="text-[10px] font-mono-num text-[#00E5FF]">
                        Surge: {sizing.pSurgePeakW} W
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#0F1318] border border-[#263140] p-2.5">
                      <p className="text-[10px] text-slate-400">
                        {t.studio.batteryNeeded}
                      </p>
                      <p className="text-base font-bold font-mono-num text-[#DFFF00] mt-0.5">
                        {sizing.requiredBatteryAh} Ah
                      </p>
                    </div>

                    <div
                      className={`rounded-lg p-2.5 border ${
                        exceedsRoofCeiling
                          ? 'bg-[#FF2A55]/15 border-[#FF2A55]/60'
                          : 'bg-[#0F1318] border-[#263140]'
                      }`}
                    >
                      <p className="text-[10px] text-slate-400">
                        {t.studio.panelsNeeded}
                      </p>
                      <p
                        className={`text-base font-bold font-mono-num mt-0.5 ${
                          exceedsRoofCeiling ? 'text-[#FF2A55]' : 'text-[#00E5FF]'
                        }`}
                      >
                        {sizing.recommendedPanels550W}{' '}
                        <span className="text-[11px] font-normal text-slate-400">
                          / max {sizing.maxPanelsByRoof}
                        </span>
                      </p>
                    </div>
                  </div>

                  {exceedsRoofCeiling && (
                    <div className="rounded-lg bg-[#FF2A55]/15 border border-[#FF2A55]/50 px-2.5 py-1.5 text-[11px] font-semibold text-[#FF2A55] flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>{t.studio.roofWarning}</span>
                    </div>
                  )}

                  <div className="rounded-lg bg-[#0F1318] border border-[#263140] px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-300">
                    <span>{t.studio.inverterNeeded}</span>
                    <span className="font-mono-num font-bold text-[#FFB000]">
                      {(sizing.recommendedInverterW / 1000).toFixed(1)} kW (Surge{' '}
                      {sizing.pSurgePeakW}W)
                    </span>
                  </div>

                  {/* Glowing CAD Wave / Oscilloscope 24h Load Profile */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-200">
                        {t.studio.loadCurveTitle}
                      </span>
                      {hoverHour !== null && (
                        <span className="font-mono-num font-bold text-[#DFFF00]">
                          {String(hoverHour).padStart(2, '0')}:00 ·{' '}
                          {sizing.hourlyCurve[hoverHour]}W
                        </span>
                      )}
                    </div>
                    <div className="rounded-lg bg-[#0B0F14] p-2 border border-[#263140]">
                      <svg
                        viewBox={`0 0 ${chartW} ${chartH}`}
                        className="w-full h-28 overflow-visible"
                        role="img"
                        aria-label={t.studio.loadCurveTitle}
                      >
                        <defs>
                          <linearGradient id="cadOscFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.42" />
                            <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.02" />
                          </linearGradient>
                          <filter id="cadGlow" x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="2.5" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* Oscilloscope Grid Lines */}
                        {[0.25, 0.5, 0.75].map((ratio) => (
                          <line
                            key={ratio}
                            x1={12}
                            y1={12 + ratio * (chartH - 30)}
                            x2={chartW - 12}
                            y2={12 + ratio * (chartH - 30)}
                            stroke="#00E5FF"
                            strokeOpacity={0.12}
                            strokeDasharray="3 3"
                          />
                        ))}

                        {/* Solar PV Peak Generation Window */}
                        <rect
                          x={(7 / 23) * (chartW - 24) + 12}
                          y={6}
                          width={(11 / 23) * (chartW - 24)}
                          height={chartH - 24}
                          fill="#FFB000"
                          fillOpacity={0.07}
                          rx={4}
                        />
                        <polygon points={areaPoints} fill="url(#cadOscFill)" />
                        <polyline
                          fill="none"
                          stroke="#00E5FF"
                          strokeWidth="2.4"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          filter="url(#cadGlow)"
                          points={curvePoints}
                        />
                        {sizing.hourlyCurve.map((val, hr) => {
                          const x = (hr / 23) * (chartW - 24) + 12;
                          const y =
                            chartH - 18 - (val / maxCurveW) * (chartH - 36);
                          return (
                            <circle
                              key={hr}
                              cx={x}
                              cy={y}
                              r={hoverHour === hr ? 5 : 3}
                              fill={hoverHour === hr ? '#DFFF00' : 'transparent'}
                              className="cursor-pointer"
                              onMouseEnter={() => setHoverHour(hr)}
                              onMouseLeave={() => setHoverHour(null)}
                            />
                          );
                        })}
                        {[0, 6, 12, 18, 23].map((hr) => {
                          const x = (hr / 23) * (chartW - 24) + 12;
                          return (
                            <text
                              key={hr}
                              x={x}
                              y={chartH - 2}
                              textAnchor="middle"
                              className="fill-slate-400 text-[10px] font-mono-num"
                            >
                              {hr}:00
                            </text>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {/* Room-by-Room Load Breakdown Gauges */}
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-200">
                      {t.studio.roomBreakdownTitle}
                    </p>
                    <div className="space-y-1.5">
                      {rooms.map((room) => {
                        const roomWh = room.appliances.reduce(
                          (sum, a) =>
                            sum +
                            a.runWatts * a.quantity * (a.dayHours + a.nightHours),
                          0
                        );
                        const pct =
                          sizing.eTotalWh > 0
                            ? Math.round((roomWh / sizing.eTotalWh) * 100)
                            : 0;
                        const isSel = selectedRoomId === room.id;
                        return (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => {
                              setSelectedRoomId(room.id);
                              setSelectedApplianceId(null);
                            }}
                            className={`w-full rounded-lg px-2.5 py-2 text-start transition-colors border ${
                              isSel
                                ? 'bg-[#0F1318] text-white border-[#00E5FF]'
                                : 'bg-[#0F1318]/75 border-[#263140] text-slate-200 hover:border-[#00E5FF]/45'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                              <span className="truncate">
                                {lang === 'ar' ? room.nameAr : room.nameEn}
                              </span>
                              <span className="font-mono-num text-[#DFFF00]">
                                {(roomWh / 1000).toFixed(2)} kWh ({pct}%)
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#1A212A] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#DFFF00] transition-all duration-300"
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Collapsible Advanced Engineering Parameters (Perez & Sizing) */}
                  <div className="rounded-lg bg-[#0F1318] border border-[#263140] p-2.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced((p) => !p)}
                      className="w-full flex items-center justify-between text-[11px] font-bold text-[#00E5FF]"
                    >
                      <span className="text-start">
                        {showAdvanced
                          ? t.studio.hideAdvanced
                          : t.studio.advancedParams}
                      </span>
                      {showAdvanced ? (
                        <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                      )}
                    </button>

                    {showAdvanced && (
                      <div className="space-y-2.5 pt-1 text-[11px]">
                        {[
                          {
                            key: 'psh',
                            label: 'PSH (h/day)',
                            value: params.psh,
                            min: 3.5,
                            max: 7.0,
                            step: 0.1,
                            tip: t.studio.tooltipPsh,
                          },
                          {
                            key: 'tiltDeg',
                            label: 'Panel Tilt (°)',
                            value: params.tiltDeg,
                            min: 10,
                            max: 55,
                            step: 1,
                            tip: t.studio.tooltipTilt,
                          },
                          {
                            key: 'batteryDoD',
                            label: 'Battery DoD',
                            value: params.batteryDoD,
                            min: 0.4,
                            max: 0.9,
                            step: 0.05,
                            tip: t.studio.tooltipDoD,
                          },
                          {
                            key: 'safetyFactor',
                            label: 'Safety Factor',
                            value: params.safetyFactor,
                            min: 1.05,
                            max: 1.5,
                            step: 0.05,
                            tip: t.studio.tooltipSafety,
                          },
                        ].map((field) => (
                          <div key={field.key} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1 font-semibold text-slate-200">
                                {field.label}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveTooltip(
                                      activeTooltip === field.key
                                        ? null
                                        : field.key
                                    )
                                  }
                                  aria-label={field.label}
                                  className="text-[#FFB000]"
                                >
                                  <Info className="h-3 w-3" />
                                </button>
                              </span>
                              <span className="font-mono-num font-bold text-[#DFFF00]">
                                {field.value}
                              </span>
                            </div>
                            {activeTooltip === field.key && (
                              <p className="rounded bg-[#1A212A] border border-[#2C3848] text-slate-200 p-2 text-[10px] leading-relaxed">
                                {field.tip}
                              </p>
                            )}
                            <input
                              type="range"
                              min={field.min}
                              max={field.max}
                              step={field.step}
                              value={field.value}
                              onChange={(e) =>
                                onUpdateParams({
                                  [field.key]: Number(e.target.value),
                                } as Partial<AdvancedSolarParams>)
                              }
                              className="w-full accent-[#00E5FF]"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. RIGHT PROPERTY & APPLIANCE PALETTE ("مكتبة الأجهزة والمكونات") */}
      <AnimatePresence>
        {!zenMode && (
          <motion.div
            key="right-palette-hud"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute top-13 bottom-11 right-3 z-20 flex flex-col items-end gap-2 max-w-[calc(100vw-1.5rem)]"
          >
            {/* 4A. Facility & Roof Profile Header */}
            <div className="pointer-events-auto">
              {facilityCollapsed ? (
                <button
                  type="button"
                  onClick={() => setFacilityCollapsed(false)}
                  className={`${cadPanelClass} rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs font-semibold hover:border-[#00E5FF] transition-colors`}
                  title={t.studio.hudExpand}
                >
                  {facilityType === 'residential' ? (
                    <Home className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" />
                  ) : (
                    <Building2 className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" />
                  )}
                  <span className="truncate max-w-[140px]">{projectName}</span>
                  <span className="font-mono-num text-[11px] text-[#FFB000] font-bold whitespace-nowrap">
                    {params.roofAreaM2} m² · {sizing.maxPanelsByRoof} max
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                </button>
              ) : (
                <div
                  className={`${cadPanelClass} w-[290px] sm:w-[304px] rounded-xl p-3 space-y-2`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0F1318] border border-[#263140] flex-1">
                      <button
                        type="button"
                        onClick={() => onChangeFacility('residential')}
                        className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                          facilityType === 'residential'
                            ? 'bg-[#00E5FF] text-[#0F1318]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <Home className="h-3 w-3" />
                        <span>{t.studio.residential}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeFacility('commercial')}
                        className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                          facilityType === 'commercial'
                            ? 'bg-[#00E5FF] text-[#0F1318]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <Building2 className="h-3 w-3" />
                        <span>{t.studio.commercial}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setFacilityCollapsed(true)}
                      className="rounded p-1 text-slate-400 hover:bg-[#0F1318] hover:text-[#00E5FF] shrink-0"
                      aria-label={t.studio.hudMinimize}
                      title={t.studio.hudMinimize}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => onChangeProjectName(e.target.value)}
                    aria-label={t.studio.projectName}
                    className="w-full rounded-md bg-[#0F1318] border border-[#263140] px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-[#00E5FF]"
                  />

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                      <span>
                        {lang === 'ar' ? 'مساحة السطح المتاحة' : t.studio.roofArea}
                      </span>
                      <span className="font-mono-num text-[#FFB000] font-bold">
                        {lang === 'ar'
                          ? `${params.roofAreaM2} م² (أقصى ${sizing.maxPanelsByRoof} لوح)`
                          : `${params.roofAreaM2} m² (max ${sizing.maxPanelsByRoof})`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={120}
                      step={2}
                      value={params.roofAreaM2}
                      onChange={(e) =>
                        onUpdateParams({ roofAreaM2: Number(e.target.value) })
                      }
                      className="w-full accent-[#FFB000]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4B. CAD Appliance Library */}
            {libraryCollapsed ? (
              <div className="pointer-events-auto flex flex-col items-end gap-2 w-fit">
                <button
                  type="button"
                  onClick={() => setLibraryCollapsed(false)}
                  className={`${cadPanelClass} rounded-lg px-3 py-2 flex items-center gap-2 text-xs font-bold hover:border-[#00E5FF] transition-colors`}
                >
                  <Cpu className="h-4 w-4 text-[#00E5FF]" />
                  <span>{t.studio.hudComponentsChip}</span>
                  <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            ) : (
              <aside
                className={`pointer-events-auto flex-1 min-h-0 flex flex-col ${cadPanelClass} w-[290px] sm:w-[304px] rounded-xl p-3.5 space-y-2.5`}
              >
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#2A3544] shrink-0">
                  <div className="min-w-0">
                    <InteractiveHeading
                      as="h2"
                      text={t.studio.appliancePalette}
                      className="text-xs sm:text-sm font-bold text-white truncate"
                    />
                    <p className="text-[11px] text-slate-400 truncate">
                      {t.studio.paletteHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLibraryCollapsed(true)}
                    className="rounded p-1 text-slate-400 hover:bg-[#0F1318] hover:text-[#00E5FF] shrink-0"
                    aria-label={t.studio.hudMinimize}
                    title={t.studio.hudMinimize}
                  >
                    <PanelRightClose className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative shrink-0">
                  <Search className="h-3.5 w-3.5 text-[#00E5FF]/70 absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.studio.searchPlaceholder}
                    className="w-full rounded-md bg-[#0F1318] border border-[#263140] ps-8 pe-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                  />
                </div>

                {/* Category Filter Buttons */}
                <div className="flex flex-wrap gap-1 shrink-0">
                  {(
                    [
                      ['all', t.studio.catAll],
                      ['cooling', t.studio.catCooling],
                      ['kitchen', t.studio.catKitchen],
                      ['lighting', t.studio.catLighting],
                      ['heavy', t.studio.catHeavy],
                      ['motor', t.studio.catMotor],
                    ] as ['all' | ApplianceCategory, string][]
                  ).map(([catKey, label]) => (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setCategoryFilter(catKey)}
                      className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors whitespace-nowrap border ${
                        categoryFilter === catKey
                          ? 'bg-[#00E5FF] text-[#0F1318] border-[#00E5FF]'
                          : 'bg-[#0F1318] border-[#263140] text-slate-300 hover:border-[#00E5FF]/40'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Scrollable Draggable/Clickable CAD Block List */}
                <div className="flex-1 min-h-0 overflow-y-auto space-y-1.5 pe-0.5 cad-scrollbar">
                  {filteredAppliances.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/suncell-appliance',
                          item.id
                        );
                      }}
                      onClick={() => {
                        if (fallbackTargetRoom) {
                          setSelectedRoomId(fallbackTargetRoom.id);
                          onAddAppliance(fallbackTargetRoom.id, item);
                        }
                      }}
                      disabled={!fallbackTargetRoom}
                      className="w-full rounded-lg bg-[#0F1318] hover:bg-[#141B24] border border-[#263140] hover:border-[#00E5FF]/55 px-2.5 py-2 flex items-center justify-between gap-2 text-start transition-colors disabled:opacity-40 cursor-grab active:cursor-grabbing"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="h-7 w-7 rounded bg-[#1A212A] border border-[#2C3848] flex items-center justify-center shrink-0">
                          {renderApplianceIcon(item.iconName)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-white truncate">
                            {lang === 'ar' ? item.nameAr : item.nameEn}
                          </span>
                          <span className="block font-mono-num text-[10px] text-slate-400">
                            {item.runWatts}W (Surge {item.surgeWatts}W)
                          </span>
                        </span>
                      </span>
                      <span className="font-mono-num text-xs font-bold text-[#DFFF00] shrink-0">
                        +{item.runWatts}W
                      </span>
                    </button>
                  ))}
                </div>
              </aside>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
