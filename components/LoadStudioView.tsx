'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  ChevronDown,
  ChevronUp,
  Columns2,
  Cpu,
  DoorOpen,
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
  SquareSplitHorizontal,
  Store,
  Sun,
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
  ArchitecturalCatalogItem,
  ArchitecturalCategory,
  BalconyNode,
  FacilityType,
  Language,
  MckpSolution,
  PlacedAppliance,
  RoiResult,
  RoomNode,
  SystemSizingResult,
  WallOpening,
} from '@/lib/types';
import { APPLIANCE_CATALOG, ARCHITECTURAL_CATALOG } from '@/lib/solar-data';
import { computeArchitecturalSummary } from '@/lib/architecture-geometry';
import { Translations } from '@/lib/i18n';
import { exportEngineeringPdf } from '@/lib/pdf-report';
import CadFloorPlanCanvas from './CadFloorPlanCanvas';
import InteractiveHeading from './InteractiveHeading';
import LiquidWaveFill from './LiquidWaveFill';
import {
  getAccordionProps,
  getCardDealAnimate,
  getCardDealExit,
  getCardDealInitial,
  getChipProps,
  getDockPanelProps,
  getHeaderRevealProps,
  STUDIO_EASE_FOLD,
  STUDIO_EASE_OUT,
} from '@/lib/studio-motion';

interface LoadStudioViewProps {
  lang: Language;
  t: Translations;
  facilityType: FacilityType;
  projectName: string;
  rooms: RoomNode[];
  openings: WallOpening[];
  balconies: BalconyNode[];
  params: AdvancedSolarParams;
  sizing: SystemSizingResult;
  mckp: MckpSolution | null;
  roi: RoiResult | null;
  masterPower: boolean;
  reactiveAlert: { en: string; ar: string } | null;
  canUndo: boolean;
  canRedo: boolean;
  onChangeFacility: (ft: FacilityType) => void;
  onChangeProjectName: (name: string) => void;
  onUpdateParams: (next: Partial<AdvancedSolarParams>) => void;
  onAddRoomWithGeometry: (room: RoomNode) => void;
  onUpdateRoom: (roomId: string, patch: Partial<RoomNode>) => void;
  onCommitRoomPatch: (roomId: string, patch: Partial<RoomNode>) => void;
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
  onDuplicateAppliance: (roomId: string, instanceId: string) => void;
  onReplaceAppliance: (
    roomId: string,
    instanceId: string,
    item: ApplianceCatalogItem
  ) => void;
  onRemoveAppliance: (roomId: string, instanceId: string) => void;
  onAddOpening: (opening: WallOpening) => void;
  onUpdateOpening: (id: string, patch: Partial<WallOpening>) => void;
  onDeleteOpening: (id: string) => void;
  onDuplicateOpening: (id: string) => void;
  onAddBalcony: (balcony: BalconyNode) => void;
  onUpdateBalcony: (id: string, patch: Partial<BalconyNode>) => void;
  onDeleteBalcony: (id: string) => void;
  onDuplicateBalcony: (id: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleMasterPower: () => void;
  onOpenBudgetPreview: () => void;
}

function renderApplianceIcon(iconName: string) {
  const cls = 'h-4 w-4 text-[#0369A1] dark:text-[#38BDF8] shrink-0';
  switch (iconName) {
    case 'Wind':
      return <Wind className={cls} />;
    case 'Snowflake':
      return <Snowflake className={cls} />;
    case 'Refrigerator':
      return <Refrigerator className={cls} />;
    case 'Lightbulb':
      return <Lightbulb className="h-4 w-4 text-[#B45309] dark:text-[#D4F128] shrink-0" />;
    case 'Tv':
      return <Tv className={cls} />;
    case 'Waves':
      return <Waves className={cls} />;
    case 'Droplets':
      return <Droplets className={cls} />;
    case 'Flame':
      return <Flame className="h-4 w-4 text-[#B45309] dark:text-[#FFB000] shrink-0" />;
    case 'Zap':
      return <Zap className="h-4 w-4 text-[#B45309] dark:text-[#D4F128] shrink-0" />;
    case 'Store':
      return <Store className={cls} />;
    default:
      return <Laptop className={cls} />;
  }
}

function renderArchIcon(cat: ArchitecturalCategory) {
  const cls = 'h-4 w-4 shrink-0';
  switch (cat) {
    case 'door':
      return <DoorOpen className={`${cls} text-[#B45309] dark:text-[#FFB000]`} />;
    case 'window':
      return <SquareSplitHorizontal className={`${cls} text-[#0369A1] dark:text-[#38BDF8]`} />;
    case 'balcony':
      return <Columns2 className={`${cls} text-emerald-600 dark:text-[#D4F128]`} />;
  }
}

export default function LoadStudioView({
  lang,
  t,
  facilityType,
  projectName,
  rooms,
  openings,
  balconies,
  params,
  sizing,
  mckp,
  roi,
  masterPower,
  reactiveAlert,
  canUndo,
  canRedo,
  onChangeFacility,
  onChangeProjectName,
  onUpdateParams,
  onAddRoomWithGeometry,
  onUpdateRoom,
  onCommitRoomPatch,
  onDeleteRoom,
  onAddAppliance,
  onUpdateAppliance,
  onDuplicateAppliance,
  onReplaceAppliance,
  onRemoveAppliance,
  onAddOpening,
  onUpdateOpening,
  onDeleteOpening,
  onDuplicateOpening,
  onAddBalcony,
  onUpdateBalcony,
  onDeleteBalcony,
  onDuplicateBalcony,
  onUndo,
  onRedo,
  onToggleMasterPower,
  onOpenBudgetPreview,
}: LoadStudioViewProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [selectedApplianceId, setSelectedApplianceId] = useState<string | null>(
    null
  );
  const [selectedOpeningId, setSelectedOpeningId] = useState<string | null>(null);
  const [selectedBalconyId, setSelectedBalconyId] = useState<string | null>(null);
  const [placingArchItem, setPlacingArchItem] =
    useState<ArchitecturalCatalogItem | null>(null);

  // Floating AutoCAD Slate HUD Collapse / Focus States
  const [facilityCollapsed, setFacilityCollapsed] = useState(false);
  const [libraryCollapsed, setLibraryCollapsed] = useState(false);
  const [sizingCollapsed, setSizingCollapsed] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [alertDismissed, setAlertDismissed] = useState(false);

  // Library Filter State
  const [libraryMode, setLibraryMode] = useState<'appliances' | 'architectural'>(
    'appliances'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | ApplianceCategory
  >('all');
  const [archCategoryFilter, setArchCategoryFilter] = useState<
    'all' | ArchitecturalCategory
  >('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showRoomBreakdown, setShowRoomBreakdown] = useState(true);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [hoverHour, setHoverHour] = useState<number | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const sizingScrollRef = useRef<HTMLDivElement | null>(null);
  const sizingScrollTopRef = useRef(0);
  const libraryScrollRef = useRef<HTMLDivElement | null>(null);
  const libraryScrollTopRef = useRef(0);
  const [roomSectionToggled, setRoomSectionToggled] = useState(false);

  useLayoutEffect(() => {
    if (!sizingCollapsed && sizingScrollRef.current && sizingScrollTopRef.current > 0) {
      const targetTop = sizingScrollTopRef.current;
      sizingScrollRef.current.scrollTop = targetTop;
      const raf = requestAnimationFrame(() => {
        if (sizingScrollRef.current) {
          sizingScrollRef.current.scrollTop = targetTop;
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [sizingCollapsed]);

  useLayoutEffect(() => {
    if (!libraryCollapsed && libraryScrollRef.current && libraryScrollTopRef.current > 0) {
      const targetTop = libraryScrollTopRef.current;
      libraryScrollRef.current.scrollTop = targetTop;
      const raf = requestAnimationFrame(() => {
        if (libraryScrollRef.current) {
          libraryScrollRef.current.scrollTop = targetTop;
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [libraryCollapsed]);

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

  const filteredArchItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARCHITECTURAL_CATALOG.filter((item) => {
      if (archCategoryFilter !== 'all' && item.category !== archCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        item.descEn.toLowerCase().includes(q) ||
        item.descAr.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, archCategoryFilter]);

  const archSummary = useMemo(
    () => computeArchitecturalSummary(rooms, openings, balconies),
    [rooms, openings, balconies]
  );

  const exceedsRoofCeiling =
    masterPower && sizing.recommendedPanels550W > sizing.maxPanelsByRoof;

  const zeroCurve = useMemo(() => new Array<number>(24).fill(0), []);
  const displaySizing: SystemSizingResult = useMemo(() => {
    if (masterPower) return sizing;
    return {
      ...sizing,
      eTotalWh: 0,
      eDayWh: 0,
      eNightWh: 0,
      pPeakW: 0,
      pSurgePeakW: 0,
      requiredPvW: 0,
      requiredBatteryAh: 0,
      recommendedPanels550W: 0,
      recommendedBatteries100Ah: 0,
      recommendedInverterW: 0,
      hourlyCurve: zeroCurve,
    };
  }, [masterPower, sizing, zeroCurve]);

  // 24h CAD Oscilloscope Wave geometry (kept anchored to configured curve so collapse animates smoothly)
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
    'bg-[var(--cad-panel-bg)] backdrop-blur-xl border border-[var(--cad-border)] text-[var(--cad-ink)] shadow-[0_18px_42px_-16px_rgba(8,19,38,0.28)]';

  return (
    <div dir="ltr" className="relative w-full h-full overflow-hidden">
      {/* 1. FULL-VIEWPORT DARK AUTOCAD DRAFTING CANVAS */}
      <CadFloorPlanCanvas
        lang={lang}
        t={t}
        rooms={rooms}
        openings={openings}
        balconies={balconies}
        masterPower={masterPower}
        selectedRoomId={selectedRoomId}
        selectedApplianceId={selectedApplianceId}
        selectedOpeningId={selectedOpeningId}
        selectedBalconyId={selectedBalconyId}
        placingArchItem={placingArchItem}
        canUndo={canUndo}
        canRedo={canRedo}
        zenMode={zenMode}
        leftDockExpanded={!sizingCollapsed}
        rightDockExpanded={!libraryCollapsed}
        onToggleMasterPower={onToggleMasterPower}
        onToggleZenMode={() => setZenMode((z) => !z)}
        onSelectRoom={(id) => setSelectedRoomId(id)}
        onSelectAppliance={(roomId, appId) => {
          setSelectedRoomId(roomId);
          setSelectedApplianceId(appId);
          if (appId) {
            setSelectedOpeningId(null);
            setSelectedBalconyId(null);
          }
        }}
        onSelectOpening={(id) => {
          setSelectedOpeningId(id);
          if (id) {
            setSelectedApplianceId(null);
            setSelectedBalconyId(null);
          }
        }}
        onSelectBalcony={(id) => {
          setSelectedBalconyId(id);
          if (id) {
            setSelectedApplianceId(null);
            setSelectedOpeningId(null);
          }
        }}
        onCancelPlacingArch={() => setPlacingArchItem(null)}
        onAddRoomWithGeometry={(newRoom) => {
          onAddRoomWithGeometry(newRoom);
          setSelectedRoomId(newRoom.id);
          setSelectedApplianceId(null);
          setSelectedOpeningId(null);
          setSelectedBalconyId(null);
        }}
        onUpdateRoom={onUpdateRoom}
        onCommitRoomPatch={onCommitRoomPatch}
        onDeleteRoom={onDeleteRoom}
        onAddApplianceAt={(roomId, item, xRel, yRel) =>
          onAddAppliance(roomId, item, xRel, yRel)
        }
        onUpdateAppliance={onUpdateAppliance}
        onDuplicateAppliance={onDuplicateAppliance}
        onReplaceAppliance={onReplaceAppliance}
        onRemoveAppliance={(roomId, appId) => {
          onRemoveAppliance(roomId, appId);
          if (selectedApplianceId === appId) setSelectedApplianceId(null);
        }}
        onAddOpening={(op) => {
          onAddOpening(op);
          setSelectedOpeningId(op.id);
          setSelectedRoomId(op.roomId);
          setSelectedApplianceId(null);
          setSelectedBalconyId(null);
        }}
        onUpdateOpening={onUpdateOpening}
        onDeleteOpening={(id) => {
          onDeleteOpening(id);
          if (selectedOpeningId === id) setSelectedOpeningId(null);
        }}
        onDuplicateOpening={onDuplicateOpening}
        onAddBalcony={(bal) => {
          onAddBalcony(bal);
          setSelectedBalconyId(bal.id);
          setSelectedRoomId(bal.roomId);
          setSelectedApplianceId(null);
          setSelectedOpeningId(null);
        }}
        onUpdateBalcony={onUpdateBalcony}
        onDeleteBalcony={(id) => {
          onDeleteBalcony(id);
          if (selectedBalconyId === id) setSelectedBalconyId(null);
        }}
        onDuplicateBalcony={onDuplicateBalcony}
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
              className="pointer-events-auto max-w-lg rounded-lg bg-[var(--cad-kpi-dark-bg)] text-white backdrop-blur-xl px-4 py-2 flex items-center gap-2.5 shadow-2xl border border-[var(--suncell-watermelon)]/60"
            >
              <span className="h-6 w-6 rounded bg-[var(--suncell-watermelon)] flex items-center justify-center shrink-0">
                <AlertTriangle className="h-3.5 w-3.5 text-white" />
              </span>
              <p className="text-[11px] sm:text-xs font-medium text-[var(--suncell-lime)] line-clamp-2">
                {lang === 'ar' ? reactiveAlert.ar : reactiveAlert.en}
              </p>
              <button
                type="button"
                onClick={() => setAlertDismissed(true)}
                className="suncell-close-btn rounded-full min-w-[28px] min-h-[28px] p-1.5 flex items-center justify-center shrink-0 hover:!text-[#FF4D6D] hover:!bg-[#FF224C]/18"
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
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.14 } }
                : { opacity: 1, x: 0, transition: { duration: 0.42, ease: STUDIO_EASE_OUT } }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, x: -24, transition: { duration: 0.28, ease: STUDIO_EASE_FOLD } }
            }
            className="pointer-events-none absolute top-13 bottom-11 left-3 z-20 flex flex-col items-start gap-2 max-w-[calc(100vw-1.5rem)]"
          >
            {/* Primary Actions Strip */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenBudgetPreview}
                className="rounded-lg bg-[var(--suncell-watermelon)] px-3.5 py-1.5 text-xs font-bold text-white shadow-lg shadow-[#FF224C]/30 hover:bg-[#e0183d] transition-colors flex items-center gap-1.5 whitespace-nowrap"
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
                    openings,
                    balconies,
                    params,
                    sizing,
                    mckp,
                    roi,
                  })
                }
                className="suncell-budget-liquid-btn suncell-budget-liquid-btn--compact bg-[var(--cad-panel-bg)] backdrop-blur-xl border border-[var(--cad-border)] shadow-[0_18px_42px_-16px_rgba(8,19,38,0.28)] rounded-lg px-2.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                title={t.studio.exportPdf}
              >
                <LiquidWaveFill compact />
                <span className="relative z-10 inline-flex items-center gap-1.5 suncell-budget-liquid-label">
                  <FileDown className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </span>
              </button>
            </div>

            <div className="relative flex-1 min-h-0 w-full flex flex-col items-start pointer-events-none">
              <AnimatePresence mode="popLayout" initial={false}>
                {sizingCollapsed ? (
                  <motion.button
                    key="sizing-chip"
                    type="button"
                    onClick={() => setSizingCollapsed(false)}
                    {...getChipProps(prefersReducedMotion)}
                    className={`${cadPanelClass} pointer-events-auto rounded-lg px-3 py-2 flex items-center gap-2.5 text-xs hover:border-[#0369A1] dark:hover:border-[#38BDF8] transition-colors`}
                    title={t.studio.hudExpand}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-300 ${
                        masterPower
                          ? 'bg-[#D4F128] shadow-[0_0_6px_rgba(212,241,40,0.8)]'
                          : 'bg-slate-400 dark:bg-slate-600'
                      }`}
                    />
                    <BarChart3 className="h-4 w-4 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
                    <div className="flex items-center gap-2 font-mono-num font-bold whitespace-nowrap">
                      <span
                        className={
                          masterPower
                            ? 'text-[var(--suncell-navy)] dark:text-[var(--suncell-lime)]'
                            : 'text-[var(--cad-ink-muted)]'
                        }
                      >
                        {(displaySizing.eTotalWh / 1000).toFixed(2)} kWh
                      </span>
                      <span className="text-[var(--cad-border-strong)]">|</span>
                      <span
                        className={
                          masterPower
                            ? 'text-[var(--cad-ink)]'
                            : 'text-[var(--cad-ink-muted)]'
                        }
                      >
                        {displaySizing.pPeakW}W
                      </span>
                      <span className="text-[var(--cad-border-strong)]">|</span>
                      <span
                        className={
                          exceedsRoofCeiling
                            ? 'text-[var(--suncell-watermelon)]'
                            : masterPower
                            ? 'text-[#0369A1] dark:text-[#38BDF8]'
                            : 'text-[var(--cad-ink-muted)]'
                        }
                      >
                        {displaySizing.recommendedPanels550W}/{displaySizing.maxPanelsByRoof}
                      </span>
                      <span className="hidden sm:inline text-[var(--cad-border-strong)]">|</span>
                      <span
                        className={`hidden sm:inline ${
                          masterPower
                            ? 'text-[var(--suncell-navy)] dark:text-[var(--suncell-lime)]'
                            : 'text-[var(--cad-ink-muted)]'
                        }`}
                      >
                        {displaySizing.requiredBatteryAh}Ah
                      </span>
                    </div>
                    <Maximize2 className="h-3.5 w-3.5 text-[var(--cad-ink-muted)] shrink-0" />
                  </motion.button>
                ) : (
                  <motion.aside
                    key="sizing-panel"
                    {...getDockPanelProps(
                      prefersReducedMotion,
                      lang === 'ar' ? 'top right' : 'top left'
                    )}
                    className={`pointer-events-auto flex-1 min-h-0 flex flex-col ${cadPanelClass} w-[300px] sm:w-[322px] rounded-xl p-3.5 space-y-2.5 overflow-hidden`}
                  >
                    <motion.div
                      {...getHeaderRevealProps(prefersReducedMotion)}
                      className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--cad-border)] shrink-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <BarChart3 className="h-4 w-4 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
                        <InteractiveHeading
                          as="h2"
                          text={t.studio.liveMetricsTitle}
                          className="text-xs sm:text-sm font-bold text-[var(--cad-ink)] truncate"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-num text-[9.5px] font-bold transition-colors duration-300 ${
                            masterPower
                              ? 'bg-[#081326] text-[#D4F128] dark:bg-[#D4F128]/15 dark:text-[#D4F128]'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`h-1.5 w-1.5 rounded-full ${
                              masterPower ? 'bg-[#D4F128]' : 'bg-slate-400 dark:bg-slate-500'
                            }`}
                          />
                          <span>{masterPower ? 'ON' : 'OFF'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setRoomSectionToggled(false);
                            setSizingCollapsed(true);
                          }}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-[#0369A1] dark:hover:text-[#38BDF8] shrink-0"
                          aria-label={t.studio.hudMinimize}
                          title={t.studio.hudMinimize}
                        >
                          <PanelLeftClose className="h-4 w-4 rtl:rotate-180" />
                        </button>
                      </div>
                    </motion.div>

                    {/* Scrollable CAD Telemetry Body */}
                    <div
                      ref={sizingScrollRef}
                      onScroll={(e) => {
                        sizingScrollTopRef.current = e.currentTarget.scrollTop;
                      }}
                      className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pe-0.5 cad-scrollbar"
                    >
                      <AnimatePresence initial={false}>
                        {!masterPower && (
                          <motion.div
                            key="master-power-off-hint"
                            role="status"
                            initial={getCardDealInitial(prefersReducedMotion)}
                            animate={getCardDealAnimate(0, prefersReducedMotion, 0.04, 0.05)}
                            exit={getCardDealExit(prefersReducedMotion)}
                            className="rounded-lg bg-[#081326]/6 dark:bg-white/5 border border-[var(--cad-border-strong)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--cad-ink-muted)] flex items-center justify-between gap-2"
                          >
                            <span className="truncate">
                              {t.studio.masterPowerDisconnectedHint}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="grid grid-cols-2 gap-2">
                        <motion.div
                          initial={getCardDealInitial(prefersReducedMotion)}
                          animate={getCardDealAnimate(0, prefersReducedMotion)}
                          exit={getCardDealExit(prefersReducedMotion)}
                          className={`rounded-lg border p-2.5 transition-colors duration-500 ${
                            masterPower
                              ? 'bg-[var(--cad-kpi-dark-bg)] border-[var(--cad-kpi-dark-border)]'
                              : 'bg-[#132033]/75 dark:bg-[#081326]/60 border-slate-600/35'
                          }`}
                        >
                          <p className="text-[10px] text-slate-300">
                            {t.studio.dailyEnergy}
                          </p>
                          <p
                            className={`text-base font-bold font-mono-num mt-0.5 transition-colors duration-500 ${
                              masterPower ? 'text-[var(--suncell-lime)]' : 'text-slate-400'
                            }`}
                          >
                            {(displaySizing.eTotalWh / 1000).toFixed(2)} kWh
                          </p>
                        </motion.div>

                        <motion.div
                          initial={getCardDealInitial(prefersReducedMotion)}
                          animate={getCardDealAnimate(1, prefersReducedMotion)}
                          exit={getCardDealExit(prefersReducedMotion)}
                          className="rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] p-2.5 transition-opacity duration-500"
                        >
                          <p className="text-[10px] text-[var(--cad-ink-muted)]">
                            {t.studio.peakPower}
                          </p>
                          <p
                            className={`text-base font-bold font-mono-num mt-0.5 transition-colors duration-500 ${
                              masterPower ? 'text-[var(--cad-ink)]' : 'text-[var(--cad-ink-muted)]'
                            }`}
                          >
                            {displaySizing.pPeakW} W
                          </p>
                          <p
                            className={`text-[10px] font-mono-num font-semibold transition-colors duration-500 ${
                              masterPower
                                ? 'text-[#0369A1] dark:text-[#38BDF8]'
                                : 'text-[var(--cad-ink-muted)]'
                            }`}
                          >
                            Surge: {displaySizing.pSurgePeakW} W
                          </p>
                        </motion.div>

                        <motion.div
                          initial={getCardDealInitial(prefersReducedMotion)}
                          animate={getCardDealAnimate(2, prefersReducedMotion)}
                          exit={getCardDealExit(prefersReducedMotion)}
                          className={`rounded-lg border p-2.5 transition-colors duration-500 ${
                            masterPower
                              ? 'bg-[var(--cad-kpi-dark-bg)] border-[var(--cad-kpi-dark-border)]'
                              : 'bg-[#132033]/75 dark:bg-[#081326]/60 border-slate-600/35'
                          }`}
                        >
                          <p className="text-[10px] text-slate-300">
                            {t.studio.batteryNeeded}
                          </p>
                          <p
                            className={`text-base font-bold font-mono-num mt-0.5 transition-colors duration-500 ${
                              masterPower ? 'text-[var(--suncell-lime)]' : 'text-slate-400'
                            }`}
                          >
                            {displaySizing.requiredBatteryAh} Ah
                          </p>
                        </motion.div>

                        <motion.div
                          initial={getCardDealInitial(prefersReducedMotion)}
                          animate={getCardDealAnimate(3, prefersReducedMotion)}
                          exit={getCardDealExit(prefersReducedMotion)}
                          className={`rounded-lg p-2.5 border transition-colors duration-500 ${
                            exceedsRoofCeiling
                              ? 'bg-[#FF224C]/12 border-[#FF224C]/60'
                              : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)]'
                          }`}
                        >
                          <p className="text-[10px] text-[var(--cad-ink-muted)]">
                            {t.studio.panelsNeeded}
                          </p>
                          <p
                            className={`text-base font-bold font-mono-num mt-0.5 transition-colors duration-500 ${
                              exceedsRoofCeiling
                                ? 'text-[var(--suncell-watermelon)]'
                                : masterPower
                                ? 'text-[#0369A1] dark:text-[#38BDF8]'
                                : 'text-[var(--cad-ink-muted)]'
                            }`}
                          >
                            {displaySizing.recommendedPanels550W}{' '}
                            <span className="text-[11px] font-normal text-[var(--cad-ink-muted)]">
                              / max {displaySizing.maxPanelsByRoof}
                            </span>
                          </p>
                        </motion.div>
                      </div>

                      <AnimatePresence initial={false}>
                        {exceedsRoofCeiling && (
                          <motion.div
                            key="roof-warning"
                            initial={getCardDealInitial(prefersReducedMotion)}
                            animate={getCardDealAnimate(4, prefersReducedMotion, 0.08, 0.06)}
                            exit={getCardDealExit(prefersReducedMotion)}
                            className="rounded-lg bg-[#FF224C]/12 border border-[#FF224C]/55 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--suncell-watermelon)] flex items-center gap-2"
                          >
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>{t.studio.roofWarning}</span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(4, prefersReducedMotion)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-[var(--cad-ink-muted)]"
                      >
                        <span>{t.studio.inverterNeeded}</span>
                        <span
                          className={`font-mono-num font-bold transition-colors duration-500 ${
                            masterPower
                              ? 'text-[#B45309] dark:text-[#FFB000]'
                              : 'text-[var(--cad-ink-muted)]'
                          }`}
                        >
                          {(displaySizing.recommendedInverterW / 1000).toFixed(1)} kW (Surge{' '}
                          {displaySizing.pSurgePeakW}W)
                        </span>
                      </motion.div>

                      {/* Glowing CAD Wave / Oscilloscope 24h Load Profile */}
                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(5, prefersReducedMotion)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[var(--cad-ink)]">
                            {t.studio.loadCurveTitle}
                          </span>
                          {hoverHour !== null && (
                            <span
                              className={`font-mono-num font-bold ${
                                masterPower
                                  ? 'text-[#0369A1] dark:text-[var(--suncell-lime)]'
                                  : 'text-[var(--cad-ink-muted)]'
                              }`}
                            >
                              {String(hoverHour).padStart(2, '0')}:00 ·{' '}
                              {displaySizing.hourlyCurve[hoverHour]}W
                            </span>
                          )}
                        </div>
                        <div className="rounded-lg bg-[var(--cad-osc-bg)] p-2 border border-[var(--cad-kpi-dark-border)]">
                          <svg
                            viewBox={`0 0 ${chartW} ${chartH}`}
                            className="w-full h-28 overflow-visible"
                            role="img"
                            aria-label={t.studio.loadCurveTitle}
                          >
                            <defs>
                              <linearGradient id="cadOscFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.44" />
                                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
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
                                stroke="#38BDF8"
                                strokeOpacity={0.14}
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
                              fillOpacity={masterPower ? 0.08 : 0.02}
                              rx={4}
                            />
                            {/* Flat 0W Baseline Reference */}
                            <line
                              x1={12}
                              y1={chartH - 18}
                              x2={chartW - 12}
                              y2={chartH - 18}
                              stroke={masterPower ? '#38BDF8' : '#64748B'}
                              strokeOpacity={masterPower ? 0.28 : 0.65}
                              strokeWidth={masterPower ? 1 : 2}
                            />
                            <g className={masterPower ? 'cad-osc-wave' : 'cad-osc-wave cad-osc-wave--off'}>
                              <polygon points={areaPoints} fill="url(#cadOscFill)" />
                              <polyline
                                fill="none"
                                stroke="#38BDF8"
                                strokeWidth="2.4"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                                filter="url(#cadGlow)"
                                points={curvePoints}
                              />
                            </g>
                            {displaySizing.hourlyCurve.map((val, hr) => {
                              const x = (hr / 23) * (chartW - 24) + 12;
                              const y =
                                chartH - 18 - (val / maxCurveW) * (chartH - 36);
                              return (
                                <circle
                                  key={hr}
                                  cx={x}
                                  cy={y}
                                  r={hoverHour === hr ? 5 : 3}
                                  fill={
                                    hoverHour === hr
                                      ? masterPower
                                        ? '#D4F128'
                                        : '#94A3B8'
                                      : 'transparent'
                                  }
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
                      </motion.div>

                      {/* Spatial & Architectural Summary (Non-Electrical Balconies, Doors & Daylight) */}
                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(6, prefersReducedMotion)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] p-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#0369A1] dark:text-[#38BDF8]">
                          <span className="flex items-center gap-1.5">
                            <Sun className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FFB000]" />
                            <span>{t.studio.libModeArchitectural}</span>
                          </span>
                          <span className="font-mono-num text-[10px] text-[var(--cad-ink-muted)]">
                            {archSummary.roomsAreaM2} m² + {archSummary.balconiesAreaM2} m²
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center font-mono-num">
                          <div className="rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] px-1.5 py-1">
                            <p className="text-[9px] text-[var(--cad-ink-muted)] truncate">
                              {t.studio.archOpeningsLabel}
                            </p>
                            <p className="text-[11px] font-bold text-[var(--cad-ink)]">
                              {archSummary.doorCount}D · {archSummary.windowCount}W
                            </p>
                          </div>
                          <div className="rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] px-1.5 py-1">
                            <p className="text-[9px] text-[var(--cad-ink-muted)] truncate">
                              {t.studio.archGlazingArea}
                            </p>
                            <p className="text-[11px] font-bold text-[#0369A1] dark:text-[#38BDF8]">
                              {archSummary.glazingAreaM2} m² ({archSummary.naturalLightRatioPct}%)
                            </p>
                          </div>
                          <div className="rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] px-1.5 py-1">
                            <p className="text-[9px] text-[var(--cad-ink-muted)] truncate">
                              {t.studio.archBalconiesArea}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-700 dark:text-[#D4F128]">
                              {archSummary.balconyCount} · {archSummary.balconiesAreaM2} m²
                            </p>
                          </div>
                        </div>
                      </motion.div>

                      {/* Room-by-Room Load Breakdown Gauges (Collapsible + Card-Deal) */}
                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(7, prefersReducedMotion)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="space-y-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setRoomSectionToggled(true);
                            setShowRoomBreakdown((v) => !v);
                          }}
                          className="w-full flex items-center justify-between text-[11px] font-semibold text-[var(--cad-ink)] hover:text-[#0369A1] dark:hover:text-[#38BDF8] transition-colors"
                        >
                          <span>{t.studio.roomBreakdownTitle}</span>
                          <span className="flex items-center gap-1 text-[10px] font-mono-num text-[var(--cad-ink-muted)]">
                            <span>{rooms.length}</span>
                            {showRoomBreakdown ? (
                              <ChevronUp className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                            )}
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {showRoomBreakdown && (
                            <motion.div
                              key="room-breakdown-list"
                              {...getAccordionProps(prefersReducedMotion)}
                              className="overflow-hidden"
                            >
                              <div className="space-y-1.5 pt-0.5">
                                {rooms.map((room, roomIdx) => {
                                  const roomWh = room.appliances.reduce(
                                    (sum, a) =>
                                      sum +
                                      a.runWatts * a.quantity * (a.dayHours + a.nightHours),
                                    0
                                  );
                                  const activeRoomWh = masterPower ? roomWh : 0;
                                  const pct =
                                    displaySizing.eTotalWh > 0
                                      ? Math.round((activeRoomWh / displaySizing.eTotalWh) * 100)
                                      : 0;
                                  const isSel = selectedRoomId === room.id;
                                  const dealBase = roomSectionToggled ? 0.05 : 0.42;
                                  return (
                                    <motion.button
                                      key={room.id}
                                      type="button"
                                      initial={getCardDealInitial(prefersReducedMotion)}
                                      animate={getCardDealAnimate(
                                        roomIdx,
                                        prefersReducedMotion,
                                        dealBase,
                                        0.068
                                      )}
                                      exit={getCardDealExit(prefersReducedMotion)}
                                      onClick={() => {
                                        setSelectedRoomId(room.id);
                                        setSelectedApplianceId(null);
                                        setSelectedOpeningId(null);
                                        setSelectedBalconyId(null);
                                      }}
                                      className={`w-full rounded-lg px-2.5 py-2 text-start transition-colors border ${
                                        isSel
                                          ? 'bg-[var(--cad-panel-solid)] text-[var(--cad-ink)] border-[#0369A1] dark:border-[#38BDF8] shadow-sm'
                                          : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)] text-[var(--cad-ink)] hover:border-[#0369A1]/45 dark:hover:border-[#38BDF8]/45'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                                        <span className="truncate">
                                          {lang === 'ar' ? room.nameAr : room.nameEn}
                                        </span>
                                        <span
                                          className={`font-mono-num font-bold transition-colors duration-500 ${
                                            masterPower
                                              ? 'text-[var(--suncell-navy)] dark:text-[var(--suncell-lime)]'
                                              : 'text-[var(--cad-ink-muted)]'
                                          }`}
                                        >
                                          {(activeRoomWh / 1000).toFixed(2)} kWh ({pct}%)
                                        </span>
                                      </div>
                                      <div className="h-1.5 w-full rounded-full bg-[var(--cad-border)] dark:bg-[#0D2240] overflow-hidden">
                                        <div
                                          className="h-full rounded-full bg-gradient-to-r from-[#0369A1] via-[#38BDF8] to-[#FFB000] dark:from-[#38BDF8] dark:to-[#D4F128] transition-all duration-500"
                                          style={{ width: `${Math.min(100, pct)}%` }}
                                        />
                                      </div>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      {/* Collapsible Advanced Engineering Parameters (Perez & Sizing) */}
                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(8, prefersReducedMotion)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] p-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => setShowAdvanced((p) => !p)}
                          className="w-full flex items-center justify-between text-[11px] font-bold text-[#0369A1] dark:text-[#38BDF8]"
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

                        <AnimatePresence initial={false}>
                          {showAdvanced && (
                            <motion.div
                              key="advanced-params-body"
                              {...getAccordionProps(prefersReducedMotion)}
                              className="overflow-hidden"
                            >
                              <div className="space-y-2.5 pt-2.5 text-[11px]">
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
                                ].map((field, fieldIdx) => (
                                  <motion.div
                                    key={field.key}
                                    initial={getCardDealInitial(prefersReducedMotion)}
                                    animate={getCardDealAnimate(
                                      fieldIdx,
                                      prefersReducedMotion,
                                      0.06,
                                      0.072
                                    )}
                                    exit={getCardDealExit(prefersReducedMotion)}
                                    className="space-y-1 rounded-md bg-[var(--cad-panel-solid)]/60 border border-[var(--cad-border)]/70 p-2"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="flex items-center gap-1 font-semibold text-[var(--cad-ink)]">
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
                                          className="text-[#B45309] dark:text-[#FFB000]"
                                        >
                                          <Info className="h-3 w-3" />
                                        </button>
                                      </span>
                                      <span className="font-mono-num font-bold text-[#0369A1] dark:text-[var(--suncell-lime)]">
                                        {field.value}
                                      </span>
                                    </div>
                                    <AnimatePresence initial={false}>
                                      {activeTooltip === field.key && (
                                        <motion.div
                                          key={`tip-${field.key}`}
                                          {...getAccordionProps(prefersReducedMotion)}
                                          className="overflow-hidden"
                                        >
                                          <p className="rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] text-[var(--cad-ink)] p-2 text-[10px] leading-relaxed">
                                            {field.tip}
                                          </p>
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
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
                                      className="w-full accent-[#0369A1] dark:accent-[#38BDF8]"
                                    />
                                  </motion.div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </div>
                  </motion.aside>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. RIGHT PROPERTY & APPLIANCE PALETTE ("مكتبة الأجهزة والمكونات") */}
      <AnimatePresence>
        {!zenMode && (
          <motion.div
            key="right-palette-hud"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.14 } }
                : { opacity: 1, x: 0, transition: { duration: 0.42, ease: STUDIO_EASE_OUT } }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, x: 24, transition: { duration: 0.28, ease: STUDIO_EASE_FOLD } }
            }
            className="pointer-events-none absolute top-13 bottom-11 right-3 z-20 flex flex-col items-end gap-2 max-w-[calc(100vw-1.5rem)]"
          >
            {/* 4A. Facility & Roof Profile Header (Smooth Height Collapse & Card Deal) */}
            <div className="pointer-events-auto flex flex-col items-end">
              <AnimatePresence initial={false} mode="sync">
                {facilityCollapsed ? (
                  <motion.div
                    key="facility-chip"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, scale: 0.94 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, transition: { duration: 0.12 } }
                        : {
                            opacity: 1,
                            height: 'auto',
                            scale: 1,
                            transition: {
                              duration: 0.34,
                              delay: 0.08,
                              ease: STUDIO_EASE_OUT,
                            },
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.1 } }
                        : {
                            opacity: 0,
                            height: 0,
                            scale: 0.94,
                            pointerEvents: 'none',
                            transition: { duration: 0.2, ease: STUDIO_EASE_FOLD },
                          }
                    }
                    className="overflow-hidden origin-top-right"
                  >
                    <button
                      type="button"
                      onClick={() => setFacilityCollapsed(false)}
                      className={`${cadPanelClass} rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs font-semibold hover:border-[#0369A1] dark:hover:border-[#38BDF8] transition-colors`}
                      title={t.studio.hudExpand}
                    >
                      {facilityType === 'residential' ? (
                        <Home className="h-3.5 w-3.5 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
                      ) : (
                        <Building2 className="h-3.5 w-3.5 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
                      )}
                      <span className="truncate max-w-[140px]">{projectName}</span>
                      <span className="font-mono-num text-[11px] text-[#B45309] dark:text-[#FFB000] font-bold whitespace-nowrap">
                        {params.roofAreaM2} m² · {sizing.maxPanelsByRoof} max
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 text-[var(--cad-ink-muted)] shrink-0" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="facility-card"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, height: 0, scale: 0.95 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, transition: { duration: 0.14 } }
                        : {
                            opacity: 1,
                            height: 'auto',
                            scale: 1,
                            transition: {
                              height: { duration: 0.48, ease: STUDIO_EASE_OUT },
                              scale: { duration: 0.48, ease: STUDIO_EASE_OUT },
                              opacity: { duration: 0.24, ease: STUDIO_EASE_OUT },
                            },
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.12 } }
                        : {
                            opacity: 0,
                            height: 0,
                            scale: 0.95,
                            pointerEvents: 'none',
                            transition: {
                              height: { duration: 0.34, ease: STUDIO_EASE_FOLD },
                              scale: { duration: 0.34, ease: STUDIO_EASE_FOLD },
                              opacity: { duration: 0.22, ease: STUDIO_EASE_FOLD },
                            },
                          }
                    }
                    className={`${cadPanelClass} w-[290px] sm:w-[304px] rounded-xl overflow-hidden origin-top-right`}
                  >
                    <div className="p-3 space-y-2">
                      <motion.div
                        {...getHeaderRevealProps(prefersReducedMotion)}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] flex-1">
                          <button
                            type="button"
                            onClick={() => onChangeFacility('residential')}
                            className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                              facilityType === 'residential'
                                ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)]'
                                : 'text-[var(--cad-ink-muted)] hover:text-[var(--cad-ink)]'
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
                                ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)]'
                                : 'text-[var(--cad-ink-muted)] hover:text-[var(--cad-ink)]'
                            }`}
                          >
                            <Building2 className="h-3 w-3" />
                            <span>{t.studio.commercial}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setFacilityCollapsed(true)}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-[#0369A1] dark:hover:text-[#38BDF8] shrink-0"
                          aria-label={t.studio.hudMinimize}
                          title={t.studio.hudMinimize}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                      </motion.div>

                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(0, prefersReducedMotion, 0.1, 0.08)}
                        exit={getCardDealExit(prefersReducedMotion)}
                      >
                        <input
                          type="text"
                          value={projectName}
                          onChange={(e) => onChangeProjectName(e.target.value)}
                          aria-label={t.studio.projectName}
                          className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-3 py-1.5 text-xs font-semibold text-[var(--cad-ink)] focus:outline-none focus:border-[#0369A1] dark:focus:border-[#38BDF8]"
                        />
                      </motion.div>

                      <motion.div
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(1, prefersReducedMotion, 0.1, 0.08)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="space-y-1 rounded-lg bg-[var(--cad-subcard-bg)]/60 border border-[var(--cad-border)]/70 px-2.5 py-1.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--cad-ink-muted)]">
                          <span>
                            {lang === 'ar' ? 'مساحة السطح المتاحة' : t.studio.roofArea}
                          </span>
                          <span className="font-mono-num text-[#B45309] dark:text-[#FFB000] font-bold">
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
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4B. CAD Appliance & Architectural Library */}
            <div className="relative flex-1 min-h-0 w-full flex flex-col items-end pointer-events-none">
              <AnimatePresence mode="popLayout" initial={false}>
                {libraryCollapsed ? (
                  <motion.div
                    key="library-chip"
                    {...getChipProps(prefersReducedMotion)}
                    className="pointer-events-auto flex flex-col items-end gap-2 w-fit"
                  >
                    <button
                      type="button"
                      onClick={() => setLibraryCollapsed(false)}
                      className={`${cadPanelClass} rounded-lg px-3 py-2 flex items-center gap-2 text-xs font-bold hover:border-[#0369A1] dark:hover:border-[#38BDF8] transition-colors`}
                    >
                      <Cpu className="h-4 w-4 text-[#0369A1] dark:text-[#38BDF8]" />
                      <span>{t.studio.hudComponentsChip}</span>
                      <Maximize2 className="h-3.5 w-3.5 text-[var(--cad-ink-muted)]" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.aside
                    key="library-panel"
                    {...getDockPanelProps(
                      prefersReducedMotion,
                      lang === 'ar' ? 'top left' : 'top right'
                    )}
                    className={`pointer-events-auto flex-1 min-h-0 flex flex-col ${cadPanelClass} w-[290px] sm:w-[304px] rounded-xl p-3.5 space-y-2.5 overflow-hidden`}
                  >
                    <motion.div
                      {...getHeaderRevealProps(prefersReducedMotion)}
                      className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--cad-border)] shrink-0"
                    >
                      <div className="min-w-0">
                        <InteractiveHeading
                          as="h2"
                          text={
                            libraryMode === 'architectural'
                              ? t.studio.libModeArchitectural
                              : t.studio.appliancePalette
                          }
                          className="text-xs sm:text-sm font-bold text-[var(--cad-ink)] truncate"
                        />
                        <p className="text-[11px] text-[var(--cad-ink-muted)] truncate">
                          {libraryMode === 'architectural'
                            ? t.studio.archPaletteHint
                            : t.studio.paletteHint}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLibraryCollapsed(true)}
                        className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-[#0369A1] dark:hover:text-[#38BDF8] shrink-0"
                        aria-label={t.studio.hudMinimize}
                        title={t.studio.hudMinimize}
                      >
                        <PanelRightClose className="h-4 w-4 rtl:rotate-180" />
                      </button>
                    </motion.div>

                    {/* Library Mode Switcher: Appliances vs Architectural Elements */}
                    <motion.div
                      initial={getCardDealInitial(prefersReducedMotion)}
                      animate={getCardDealAnimate(0, prefersReducedMotion, 0.07, 0.05)}
                      exit={getCardDealExit(prefersReducedMotion)}
                      className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] shrink-0"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLibraryMode('appliances');
                          setPlacingArchItem(null);
                        }}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                          libraryMode === 'appliances'
                            ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] shadow-sm'
                            : 'text-[var(--cad-ink-muted)] hover:text-[var(--cad-ink)]'
                        }`}
                      >
                        <Cpu className="h-3 w-3 shrink-0" />
                        <span className="truncate">{t.studio.libModeAppliances}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLibraryMode('architectural')}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                          libraryMode === 'architectural'
                            ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] shadow-sm'
                            : 'text-[var(--cad-ink-muted)] hover:text-[var(--cad-ink)]'
                        }`}
                      >
                        <DoorOpen className="h-3 w-3 shrink-0" />
                        <span className="truncate">{t.studio.libModeArchitectural}</span>
                      </button>
                    </motion.div>

                    {/* Search Bar */}
                    <motion.div
                      initial={getCardDealInitial(prefersReducedMotion)}
                      animate={getCardDealAnimate(1, prefersReducedMotion, 0.07, 0.045)}
                      exit={getCardDealExit(prefersReducedMotion)}
                      className="relative shrink-0"
                    >
                      <Search className="h-3.5 w-3.5 text-[#0369A1]/70 dark:text-[#38BDF8]/70 absolute top-1/2 -translate-y-1/2 start-3" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={
                          libraryMode === 'architectural'
                            ? t.studio.archSearchPlaceholder
                            : t.studio.searchPlaceholder
                        }
                        className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] ps-8 pe-3 py-1.5 text-xs text-[var(--cad-ink)] placeholder:text-[var(--cad-ink-muted)]/70 focus:outline-none focus:border-[#0369A1] dark:focus:border-[#38BDF8]"
                      />
                    </motion.div>

                    {/* Category Filter Buttons (Animated Switch Between Appliances & Architectural Categories) */}
                    <div className="shrink-0">
                      <AnimatePresence mode="wait" initial={false}>
                        {libraryMode === 'appliances' ? (
                          <motion.div
                            key="cat-appliances"
                            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                            animate={
                              prefersReducedMotion
                                ? { opacity: 1, transition: { duration: 0.12 } }
                                : {
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.2, ease: STUDIO_EASE_OUT },
                                  }
                            }
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0, transition: { duration: 0.1 } }
                                : {
                                    opacity: 0,
                                    y: -3,
                                    transition: { duration: 0.12, ease: STUDIO_EASE_FOLD },
                                  }
                            }
                            className="flex flex-wrap gap-1"
                          >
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
                                    ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-[var(--cad-toolbar-active-bg)]'
                                    : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)] text-[var(--cad-ink-muted)] hover:border-[#0369A1]/45 dark:hover:border-[#38BDF8]/45'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </motion.div>
                        ) : (
                          <motion.div
                            key="cat-architectural"
                            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                            animate={
                              prefersReducedMotion
                                ? { opacity: 1, transition: { duration: 0.12 } }
                                : {
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.2, ease: STUDIO_EASE_OUT },
                                  }
                            }
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0, transition: { duration: 0.1 } }
                                : {
                                    opacity: 0,
                                    y: -3,
                                    transition: { duration: 0.12, ease: STUDIO_EASE_FOLD },
                                  }
                            }
                            className="flex flex-wrap gap-1"
                          >
                            {(
                              [
                                ['all', t.studio.archCatAll],
                                ['door', t.studio.archCatDoors],
                                ['window', t.studio.archCatWindows],
                                ['balcony', t.studio.archCatBalconies],
                              ] as ['all' | ArchitecturalCategory, string][]
                            ).map(([catKey, label]) => (
                              <button
                                key={catKey}
                                type="button"
                                onClick={() => setArchCategoryFilter(catKey)}
                                className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors whitespace-nowrap border ${
                                  archCategoryFilter === catKey
                                    ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-[var(--cad-toolbar-active-bg)]'
                                    : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)] text-[var(--cad-ink-muted)] hover:border-[#0369A1]/45 dark:hover:border-[#38BDF8]/45'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Scrollable Draggable/Clickable CAD Block List with Card-Deal Stagger */}
                    <div
                      ref={libraryScrollRef}
                      onScroll={(e) => {
                        libraryScrollTopRef.current = e.currentTarget.scrollTop;
                      }}
                      className="flex-1 min-h-0 overflow-y-auto pe-0.5 cad-scrollbar"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${libraryMode}-${libraryMode === 'appliances' ? categoryFilter : archCategoryFilter}`}
                          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                          animate={{ opacity: 1, transition: { duration: 0.14 } }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, transition: { duration: 0.12 } }}
                          className="space-y-1.5"
                        >
                          {libraryMode === 'appliances'
                            ? filteredAppliances.map((item, idx) => (
                                <motion.div
                                  key={item.id}
                                  initial={getCardDealInitial(prefersReducedMotion)}
                                  animate={getCardDealAnimate(idx, prefersReducedMotion, 0.11, 0.072)}
                                  exit={getCardDealExit(prefersReducedMotion)}
                                >
                                  <button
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
                                    className="w-full rounded-lg bg-[var(--cad-subcard-bg)] hover:bg-[var(--cad-subcard-hover)] border border-[var(--cad-border)] hover:border-[#0369A1]/55 dark:hover:border-[#38BDF8]/55 px-2.5 py-2 flex items-center justify-between gap-2 text-start transition-colors disabled:opacity-40 cursor-grab active:cursor-grabbing"
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span className="h-7 w-7 rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] flex items-center justify-center shrink-0">
                                        {renderApplianceIcon(item.iconName)}
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block text-xs font-bold text-[var(--cad-ink)] truncate">
                                          {lang === 'ar' ? item.nameAr : item.nameEn}
                                        </span>
                                        <span className="block font-mono-num text-[10px] text-[var(--cad-ink-muted)]">
                                          {item.runWatts}W (Surge {item.surgeWatts}W)
                                        </span>
                                      </span>
                                    </span>
                                    <span className="font-mono-num text-xs font-bold text-[#0369A1] dark:text-[var(--suncell-lime)] shrink-0">
                                      +{item.runWatts}W
                                    </span>
                                  </button>
                                </motion.div>
                              ))
                            : filteredArchItems.map((item, idx) => {
                                const isPlacing = placingArchItem?.id === item.id;
                                const dimLabel =
                                  item.category === 'balcony'
                                    ? `${item.defaultWidthM.toFixed(1)}×${(
                                        item.defaultDepthM ?? item.defaultHeightM
                                      ).toFixed(1)}m`
                                    : `${Math.round(item.defaultWidthM * 100)}×${Math.round(
                                        item.defaultHeightM * 100
                                      )}cm`;
                                return (
                                  <motion.div
                                    key={item.id}
                                    initial={getCardDealInitial(prefersReducedMotion)}
                                    animate={getCardDealAnimate(idx, prefersReducedMotion, 0.11, 0.072)}
                                    exit={getCardDealExit(prefersReducedMotion)}
                                  >
                                    <button
                                      type="button"
                                      draggable
                                      onDragStart={(e) => {
                                        setPlacingArchItem(item);
                                        e.dataTransfer.setData(
                                          'application/suncell-arch',
                                          item.id
                                        );
                                      }}
                                      onDragEnd={() => setPlacingArchItem(null)}
                                      onClick={() =>
                                        setPlacingArchItem((prev) =>
                                          prev?.id === item.id ? null : item
                                        )
                                      }
                                      className={`w-full rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 text-start transition-colors cursor-grab active:cursor-grabbing ${
                                        isPlacing
                                          ? 'bg-[#081326] text-[#D4F128] border-[#FF224C] ring-1 ring-[#FF224C]'
                                          : 'bg-[var(--cad-subcard-bg)] hover:bg-[var(--cad-subcard-hover)] border-[var(--cad-border)] hover:border-[#0369A1]/55 dark:hover:border-[#38BDF8]/55'
                                      }`}
                                    >
                                      <span className="flex items-center gap-2 min-w-0">
                                        <span className="h-7 w-7 rounded bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] flex items-center justify-center shrink-0">
                                          {renderArchIcon(item.category)}
                                        </span>
                                        <span className="min-w-0">
                                          <span
                                            className={`block text-xs font-bold truncate ${
                                              isPlacing ? 'text-[#D4F128]' : 'text-[var(--cad-ink)]'
                                            }`}
                                          >
                                            {lang === 'ar' ? item.nameAr : item.nameEn}
                                          </span>
                                          <span
                                            className={`block text-[10px] truncate ${
                                              isPlacing
                                                ? 'text-slate-300'
                                                : 'text-[var(--cad-ink-muted)]'
                                            }`}
                                          >
                                            {lang === 'ar' ? item.descAr : item.descEn}
                                          </span>
                                        </span>
                                      </span>
                                      <span
                                        className={`font-mono-num text-[10px] font-bold shrink-0 px-1.5 py-0.5 rounded ${
                                          isPlacing
                                            ? 'bg-[#FF224C] text-white'
                                            : 'bg-[var(--cad-panel-solid)] text-[#0369A1] dark:text-[#38BDF8] border border-[var(--cad-border)]'
                                        }`}
                                      >
                                        {dimLabel}
                                      </span>
                                    </button>
                                  </motion.div>
                                );
                              })}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </motion.aside>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
