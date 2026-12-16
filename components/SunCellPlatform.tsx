'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CheckCircle2 } from 'lucide-react';
import {
  AccountActivityItem,
  AdvancedSolarParams,
  ApplianceCatalogItem,
  AppView,
  BalconyNode,
  BatteryChemistry,
  CartItem,
  FacilityType,
  FloorPlanSnapshot,
  Language,
  MaintenanceRecord,
  MaintenanceTask,
  PlacedAppliance,
  PurchaseOrder,
  RegisteredAccount,
  RoiInputs,
  RoomNode,
  SellerSession,
  ServiceRequest,
  SolarComponent,
  SolarStore,
  StoreReview,
  TechnicianProfile,
  ThemeMode,
  WallOpening,
} from '@/lib/types';
import { DICTIONARY } from '@/lib/i18n';
import {
  COMMERCIAL_PRESET_ROOMS,
  DEFAULT_ADVANCED_PARAMS,
  DEFAULT_COMMERCIAL_OPENINGS,
  DEFAULT_MAINTENANCE_TASKS,
  DEFAULT_RESIDENTIAL_BALCONIES,
  DEFAULT_RESIDENTIAL_OPENINGS,
  INITIAL_INVENTORY,
  INITIAL_STORES,
  INITIAL_STORE_REVIEWS,
  RESIDENTIAL_PRESET_ROOMS,
  TECHNICIANS_DIRECTORY,
} from '@/lib/solar-data';
import {
  clampOffsetToWall,
  clampOpeningsAndBalconiesToRooms,
  findNextFreeApplianceSlot,
  getWallLengthM,
  validateBalconyPlacement,
  validateOpeningPlacement,
} from '@/lib/architecture-geometry';
import {
  DEFAULT_SELLER_SESSION,
  getStoreProductFallbackImage,
  hashAccountPasswordAsync,
  loadFavoriteProductIds,
  loadFollowedStoreIds,
  loadInventory,
  loadRegisteredAccounts,
  loadSellerSession,
  loadStoreReviews,
  loadStores,
  loadUserActivity,
  loadUserMaintenanceRecords,
  saveFavoriteProductIds,
  saveFollowedStoreIds,
  saveInventory,
  saveRegisteredAccounts,
  saveSellerSession,
  saveStoreReviews,
  saveStores,
  saveUserActivity,
  saveUserMaintenanceRecords,
  verifyAccountPassword,
} from '@/lib/store-service';
import { launchFlyToCart } from '@/lib/fly-to-cart';
import {
  calculateRoi,
  calculateSystemSizing,
  solveMckpOptimization,
} from '@/lib/solar-engine';
import AuroraShell, { AccountModalOrigin } from './AuroraShell';
import OverviewView from './OverviewView';
import LoadStudioView from './LoadStudioView';
import OptimizerView from './OptimizerView';
import MarketplaceView from './MarketplaceView';
import StorefrontView from './StorefrontView';
import MonitorView from './MonitorView';
import SupplierPortalView from './SupplierPortalView';
import AboutUsView from './AboutUsView';
import RagAssistantDrawer, {
  computeFlyDeltaFromElement,
  FlyOriginDelta,
} from './RagAssistantDrawer';
import BudgetPreviewModal from './BudgetPreviewModal';
import ProductDetailModal, { ProductModalOrigin } from './ProductDetailModal';
import LightningCursorOverlay from './LightningCursorOverlay';
import FloatingBottomActionBar, {
  DockModalType,
} from './FloatingBottomActionBar';
import FavoritesModal from './FavoritesModal';
import CartModal from './CartModal';
import AuthenticationModal from './AuthenticationModal';
import BackToTopButton from './BackToTopButton';
import TechniciansDirectoryView from './TechniciansDirectoryView';
import TechnicianProfileView from './TechnicianProfileView';
import TechnicianContactModal from './TechnicianContactModal';
import PurchaseConfirmationModal from './PurchaseConfirmationModal';

function createPurchaseOrderId(): string {
  return `SC-${Math.floor(10000 + Math.random() * 89999)}`;
}

function createServiceRequestId(): string {
  return `SRV-${Math.floor(1000 + Math.random() * 8999)}`;
}

export default function SunCellPlatform() {
  // Language & Theme preferences (persisted in localStorage)
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('light');
  // Start directly on Load Studio as requested by the SunCell Visual Load & Room Studio brief
  const [activeView, setActiveView] = useState<AppView>('studio');

  // Pre-Sale Studio State with Undo/Redo History for CAD edits
  const [facilityType, setFacilityType] = useState<FacilityType>('residential');
  const [projectName, setProjectName] = useState('Damascus Villa / Home System');
  const [rooms, setRooms] = useState<RoomNode[]>(RESIDENTIAL_PRESET_ROOMS);
  const [openings, setOpenings] = useState<WallOpening[]>(
    DEFAULT_RESIDENTIAL_OPENINGS
  );
  const [balconies, setBalconies] = useState<BalconyNode[]>(
    DEFAULT_RESIDENTIAL_BALCONIES
  );
  const [undoStack, setUndoStack] = useState<FloorPlanSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<FloorPlanSnapshot[]>([]);
  const [floorplanHydrated, setFloorplanHydrated] = useState(false);
  const [masterPower, setMasterPower] = useState<boolean>(true);

  const [params, setParams] = useState<AdvancedSolarParams>(
    DEFAULT_ADVANCED_PARAMS
  );
  const [reactiveAlert, setReactiveAlert] = useState<{
    en: string;
    ar: string;
  } | null>(null);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);

  // MCKP Optimizer & ROI State
  const [budgetUsd, setBudgetUsd] = useState<number>(3800);
  const [maxPanelsOverride, setMaxPanelsOverride] = useState<number | null>(
    null
  );
  const [batteryPref, setBatteryPref] = useState<BatteryChemistry>('any');
  const [includeUsed, setIncludeUsed] = useState<boolean>(false);
  const [roiInputs, setRoiInputs] = useState<RoiInputs>({
    monthlyGeneratorUsd: 110,
    monthlyGridUsd: 25,
    annualTariffGrowthPct: 6,
  });

  // Marketplace, Multi-Vendor Stores, Orders, Technicians & Post-Sale State
  const [stores, setStores] = useState<SolarStore[]>(INITIAL_STORES);
  const [inventory, setInventory] =
    useState<SolarComponent[]>(INITIAL_INVENTORY);
  const [storeReviews, setStoreReviews] = useState<StoreReview[]>(
    INITIAL_STORE_REVIEWS
  );
  const [followedStoreIds, setFollowedStoreIds] = useState<string[]>([]);
  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>([]);
  const [registeredAccounts, setRegisteredAccounts] = useState<
    RegisteredAccount[]
  >([]);
  const [sellerSession, setSellerSession] = useState<SellerSession>(
    DEFAULT_SELLER_SESSION
  );
  const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
  const [techniciansRoute, setTechniciansRoute] = useState<
    | null
    | { mode: 'directory' }
    | {
        mode: 'profile';
        technicianId: string;
        returnTo: 'marketplace' | 'directory';
      }
  >(null);
  const [techContactModal, setTechContactModal] = useState<{
    tech: TechnicianProfile;
    defaultType: ServiceRequest['type'];
  } | null>(null);
  const [techBookingBanner, setTechBookingBanner] = useState<string | null>(
    null
  );
  const [confirmedOrder, setConfirmedOrder] = useState<PurchaseOrder | null>(
    null
  );
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(
    null
  );
  const lastConfirmedOrderIdRef = useRef<string | null>(null);
  const [inspectedProductState, setInspectedProductState] = useState<{
    product: SolarComponent;
    originRect: ProductModalOrigin | null;
  } | null>(null);
  const originCardElRef = useRef<HTMLElement | null>(null);
  const marketplaceScrollYRef = useRef(0);

  const handleRevealOriginCard = () => {
    if (originCardElRef.current && originCardElRef.current.isConnected) {
      originCardElRef.current.removeAttribute('data-flip-hidden');
    }
  };

  const handleGetLiveOriginRect = (): ProductModalOrigin | null => {
    const el = originCardElRef.current;
    if (!el || !el.isConnected) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  const handleInspectProduct = (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => {
    handleRevealOriginCard();
    const cardEl =
      (sourceEl?.closest('[data-product-card]') as HTMLElement | null) ??
      sourceEl ??
      null;
    originCardElRef.current = cardEl;
    if (cardEl) {
      cardEl.setAttribute('data-flip-hidden', 'true');
    }
    const rect = cardEl ? cardEl.getBoundingClientRect() : null;
    setInspectedProductState({
      product,
      originRect: rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : null,
    });
  };

  // Floating Bottom Dock, Settings Account Modal & Animated RAG Assistant State
  const [activeDockModal, setActiveDockModal] = useState<DockModalType>(null);
  const [accountModalState, setAccountModalState] = useState<{
    open: boolean;
    originRect: AccountModalOrigin | null;
    getLiveRect: () => AccountModalOrigin | null;
  }>({
    open: false,
    originRect: null,
    getLiveRect: () => null,
  });
  const [settingsOpenSignal, setSettingsOpenSignal] = useState(0);
  const [accountActivity, setAccountActivity] = useState<AccountActivityItem[]>(
    []
  );
  const [maintenanceRecords, setMaintenanceRecords] = useState<
    MaintenanceRecord[]
  >([]);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [aiOriginDelta, setAiOriginDelta] = useState<FlyOriginDelta>({
    x: 0,
    y: 260,
    scale: 0.1,
  });
  const aiButtonRef = useRef<HTMLButtonElement>(null);
  const cartButtonRef = useRef<HTMLButtonElement>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [trashedOrders, setTrashedOrders] = useState<PurchaseOrder[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>(
    DEFAULT_MAINTENANCE_TASKS
  );
  const [maintenanceCycleDays, setMaintenanceCycleDays] = useState<number>(14);
  const [maintenanceCycleStartedAt, setMaintenanceCycleStartedAt] =
    useState<number>(() => Date.now());

  // Hydrate persisted language, theme, stores, inventory, favorites, accounts, orders, requests from localStorage on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedLang = localStorage.getItem('suncell_lang');
        if (savedLang === 'en' || savedLang === 'ar') {
          setLang(savedLang);
        }
        const savedTheme = localStorage.getItem('suncell_theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setTheme(savedTheme);
        }
        setStores(loadStores());
        setInventory(loadInventory());
        setStoreReviews(loadStoreReviews());
        setFollowedStoreIds(loadFollowedStoreIds());
        setFavoriteProductIds(loadFavoriteProductIds());
        setRegisteredAccounts(loadRegisteredAccounts());
        setSellerSession(loadSellerSession());

        const savedOrders = localStorage.getItem('suncell_orders');
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        const savedTrashed = localStorage.getItem('suncell_trashed_orders');
        if (savedTrashed) setTrashedOrders(JSON.parse(savedTrashed));
        const savedReqs = localStorage.getItem('suncell_requests');
        if (savedReqs) setServiceRequests(JSON.parse(savedReqs));

        // Hydrate maintenance cycle & tasks (resetting checkboxes if cycle elapsed)
        let resolvedCycleDays = 14;
        let resolvedCycleStart = Date.now();
        const savedCycleRaw = localStorage.getItem('suncell_maintenance_cycle_v1');
        if (savedCycleRaw) {
          const parsedCycle = JSON.parse(savedCycleRaw);
          if (
            typeof parsedCycle?.cycleDays === 'number' &&
            parsedCycle.cycleDays >= 1 &&
            parsedCycle.cycleDays <= 365
          ) {
            resolvedCycleDays = Math.round(parsedCycle.cycleDays);
          }
          if (
            typeof parsedCycle?.cycleStartedAt === 'number' &&
            Number.isFinite(parsedCycle.cycleStartedAt)
          ) {
            resolvedCycleStart = parsedCycle.cycleStartedAt;
          }
        } else {
          localStorage.setItem(
            'suncell_maintenance_cycle_v1',
            JSON.stringify({
              cycleDays: resolvedCycleDays,
              cycleStartedAt: resolvedCycleStart,
            })
          );
        }

        const nowMs = Date.now();
        const cycleDurationMs = resolvedCycleDays * 86_400_000;
        if (nowMs - resolvedCycleStart >= cycleDurationMs) {
          const elapsedCycles = Math.floor(
            (nowMs - resolvedCycleStart) / cycleDurationMs
          );
          resolvedCycleStart =
            resolvedCycleStart + elapsedCycles * cycleDurationMs;
          localStorage.setItem(
            'suncell_maintenance_cycle_v1',
            JSON.stringify({
              cycleDays: resolvedCycleDays,
              cycleStartedAt: resolvedCycleStart,
            })
          );
          localStorage.setItem('suncell_maintenance_completed_ids', '[]');
          setMaintenanceTasks(
            DEFAULT_MAINTENANCE_TASKS.map((task) => ({
              ...task,
              completed: false,
            }))
          );
        } else {
          const savedCompletedRaw = localStorage.getItem(
            'suncell_maintenance_completed_ids'
          );
          if (savedCompletedRaw) {
            const completedIds = JSON.parse(savedCompletedRaw);
            if (Array.isArray(completedIds)) {
              setMaintenanceTasks(
                DEFAULT_MAINTENANCE_TASKS.map((task) => ({
                  ...task,
                  completed: completedIds.includes(task.id),
                }))
              );
            }
          }
        }
        setMaintenanceCycleDays(resolvedCycleDays);
        setMaintenanceCycleStartedAt(resolvedCycleStart);

        const savedFloorplan = localStorage.getItem('suncell_floorplan_v1');
        if (savedFloorplan) {
          const parsed = JSON.parse(savedFloorplan);
          if (Array.isArray(parsed?.rooms) && parsed.rooms.length > 0) {
            setRooms(parsed.rooms);
            if (Array.isArray(parsed.openings)) setOpenings(parsed.openings);
            if (Array.isArray(parsed.balconies)) setBalconies(parsed.balconies);
            if (parsed.facilityType === 'residential' || parsed.facilityType === 'commercial') {
              setFacilityType(parsed.facilityType);
            }
            if (typeof parsed.projectName === 'string' && parsed.projectName.trim()) {
              setProjectName(parsed.projectName);
            }
          }
        }
      } catch {
        // Ignore storage access errors in restricted environments
      } finally {
        setFloorplanHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!floorplanHydrated) return;
    try {
      localStorage.setItem(
        'suncell_floorplan_v1',
        JSON.stringify({ facilityType, projectName, rooms, openings, balconies })
      );
    } catch {}
  }, [floorplanHydrated, facilityType, projectName, rooms, openings, balconies]);

  // Automatic Preventive Maintenance Cycle Countdown & Reset Watcher
  useEffect(() => {
    if (!floorplanHydrated) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      const durationMs = Math.max(1, maintenanceCycleDays) * 86_400_000;
      if (now - maintenanceCycleStartedAt >= durationMs) {
        const completedCycles = Math.floor(
          (now - maintenanceCycleStartedAt) / durationMs
        );
        const nextStart =
          maintenanceCycleStartedAt + completedCycles * durationMs;
        setMaintenanceCycleStartedAt(nextStart);
        setMaintenanceTasks((prev) =>
          prev.map((task) => ({ ...task, completed: false }))
        );
        try {
          localStorage.setItem(
            'suncell_maintenance_cycle_v1',
            JSON.stringify({
              cycleDays: maintenanceCycleDays,
              cycleStartedAt: nextStart,
            })
          );
          localStorage.setItem('suncell_maintenance_completed_ids', '[]');
        } catch {}
      }
    }, 30_000);
    return () => window.clearInterval(interval);
  }, [floorplanHydrated, maintenanceCycleDays, maintenanceCycleStartedAt]);

  // Hydrate or clear scoped per-user activity & maintenance records when auth changes
  useEffect(() => {
    queueMicrotask(() => {
      if (!sellerSession.authenticated || !sellerSession.ownerEmail.trim()) {
        setAccountActivity([]);
        setMaintenanceRecords([]);
        return;
      }
      setAccountActivity(loadUserActivity(sellerSession.ownerEmail));
      setMaintenanceRecords(
        loadUserMaintenanceRecords(sellerSession.ownerEmail)
      );
    });
  }, [sellerSession.authenticated, sellerSession.ownerEmail]);

  // Sync HTML lang, dir, and dark class + persist preferences
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('suncell_lang', lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('suncell_theme', theme);
    } catch {}
  }, [theme]);

  // Telegram-for-Android Circular Reveal Theme Transition Orchestrator
  const themeAnimatingRef = useRef(false);

  const handleToggleTheme = async (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (themeAnimatingRef.current) return;

    const nextTheme: ThemeMode = theme === 'light' ? 'dark' : 'light';
    const isCollapsing = nextTheme === 'light';
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || !e?.currentTarget) {
      setTheme(nextTheme);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    const clipZero = `circle(0px at ${x}px ${y}px)`;
    const clipFull = `circle(${maxRadius}px at ${x}px ${y}px)`;
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const duration = isCollapsing ? 480 : 540;

    type ViewTransitionDoc = Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    const doc = document as ViewTransitionDoc;
    themeAnimatingRef.current = true;
    root.classList.add('theme-no-css-transition');

    if (typeof doc.startViewTransition === 'function') {
      if (isCollapsing) {
        root.classList.add('theme-collapsing');
      }

      try {
        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            if (nextTheme === 'dark') {
              root.classList.add('dark');
            } else {
              root.classList.remove('dark');
            }
            setTheme(nextTheme);
          });
        });

        await transition.ready;

        const anim = root.animate(
          {
            clipPath: isCollapsing
              ? [clipFull, clipZero]
              : [clipZero, clipFull],
          },
          {
            duration,
            easing,
            fill: 'forwards',
            pseudoElement: isCollapsing
              ? '::view-transition-old(root)'
              : '::view-transition-new(root)',
          }
        );

        await anim.finished;
        await transition.finished.catch(() => {});
        return;
      } catch {
        // Fall through cleanly if View Transitions abort inside embedded panes
      } finally {
        root.classList.remove('theme-collapsing', 'theme-no-css-transition');
        themeAnimatingRef.current = false;
      }
    }

    // Rock-solid fallback without View Transitions API
    try {
      const appShell = document.body.firstElementChild as HTMLElement | null;
      if (!appShell) {
        setTheme(nextTheme);
        return;
      }

      const overlay = document.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 9999;
        pointer-events: none;
        overflow: hidden;
        will-change: clip-path;
        background: ${isCollapsing || nextTheme === 'dark' ? '#041226' : '#FAF7F0'};
      `;

      const clone = appShell.cloneNode(true) as HTMLElement;
      clone.style.transform = `translate3d(0, ${-window.scrollY}px, 0)`;
      if (nextTheme === 'dark') {
        overlay.classList.add('dark');
      } else {
        // Outgoing snapshot on collapse stays dark
        overlay.classList.add('dark');
      }
      overlay.appendChild(clone);
      document.body.appendChild(overlay);

      if (isCollapsing) {
        // Reverse collapse: switch real DOM underneath to Light, shrink Dark overlay inward
        root.classList.remove('dark');
        setTheme('light');
      }

      const fallbackAnim = overlay.animate(
        {
          clipPath: isCollapsing ? [clipFull, clipZero] : [clipZero, clipFull],
        },
        { duration, easing, fill: 'forwards' }
      );

      await fallbackAnim.finished;

      if (!isCollapsing) {
        root.classList.add('dark');
        setTheme('dark');
      }
      requestAnimationFrame(() => overlay.remove());
    } finally {
      root.classList.remove('theme-no-css-transition');
      themeAnimatingRef.current = false;
    }
  };

  const t = DICTIONARY[lang];

  // Live Sizing Engine
  const sizing = useMemo(
    () => calculateSystemSizing(rooms, params),
    [rooms, params]
  );

  const effectiveMaxPanels = maxPanelsOverride ?? sizing.maxPanelsByRoof;

  // Live MCKP Optimization
  const mckp = useMemo(
    () =>
      solveMckpOptimization(
        sizing,
        inventory,
        budgetUsd,
        effectiveMaxPanels,
        batteryPref,
        includeUsed
      ),
    [sizing, inventory, budgetUsd, effectiveMaxPanels, batteryPref, includeUsed]
  );

  // Live ROI Calculation
  const systemCostForRoi = mckp.feasible
    ? mckp.effectiveCostAfterPromoUsd
    : budgetUsd;
  const roi = useMemo(
    () => calculateRoi(systemCostForRoi, roiInputs),
    [systemCostForRoi, roiInputs]
  );

  // Undoable unified floor plan snapshot commit helper
  const commitFloorPlan = (
    next: Partial<FloorPlanSnapshot>,
    recordHistory = true
  ) => {
    if (recordHistory) {
      setUndoStack((prev) => [
        ...prev.slice(-19),
        { rooms, openings, balconies },
      ]);
      setRedoStack([]);
    }
    if (next.rooms !== undefined) setRooms(next.rooms);
    if (next.openings !== undefined) setOpenings(next.openings);
    if (next.balconies !== undefined) setBalconies(next.balconies);
  };

  const commitRooms = (nextRooms: RoomNode[], recordHistory = true) => {
    const clamped = clampOpeningsAndBalconiesToRooms(
      nextRooms,
      openings,
      balconies
    );
    commitFloorPlan(
      {
        rooms: nextRooms,
        openings: clamped.openings,
        balconies: clamped.balconies,
      },
      recordHistory
    );
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, { rooms, openings, balconies }]);
    setUndoStack((prev) => prev.slice(0, -1));
    setRooms(previous.rooms);
    setOpenings(previous.openings);
    setBalconies(previous.balconies);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, { rooms, openings, balconies }]);
    setRedoStack((prev) => prev.slice(0, -1));
    setRooms(next.rooms);
    setOpenings(next.openings);
    setBalconies(next.balconies);
  };

  // Handlers
  const handleChangeFacility = (ft: FacilityType) => {
    setFacilityType(ft);
    if (ft === 'commercial') {
      commitFloorPlan({
        rooms: COMMERCIAL_PRESET_ROOMS,
        openings: DEFAULT_COMMERCIAL_OPENINGS,
        balconies: [],
      });
      setProjectName(
        lang === 'ar' ? 'منظومة متجر تجاري' : 'Commercial Shop Solar'
      );
    } else {
      commitFloorPlan({
        rooms: RESIDENTIAL_PRESET_ROOMS,
        openings: DEFAULT_RESIDENTIAL_OPENINGS,
        balconies: DEFAULT_RESIDENTIAL_BALCONIES,
      });
      setProjectName(
        lang === 'ar' ? 'منظومة فيلا دمشق' : 'Damascus Villa / Home System'
      );
    }
    setReactiveAlert(null);
  };

  const handleAddRoomWithGeometry = (newRoom: RoomNode) => {
    commitRooms([...rooms, newRoom]);
  };

  const handleUpdateRoom = (roomId: string, patch: Partial<RoomNode>) => {
    const nextRooms = rooms.map((r) =>
      r.id === roomId ? { ...r, ...patch } : r
    );
    setRooms(nextRooms);
    if (patch.widthM !== undefined || patch.heightM !== undefined) {
      const clamped = clampOpeningsAndBalconiesToRooms(
        nextRooms,
        openings,
        balconies
      );
      setOpenings(clamped.openings);
      setBalconies(clamped.balconies);
    }
  };

  const handleDeleteRoom = (roomId: string) => {
    commitRooms(rooms.filter((r) => r.id !== roomId));
  };

  // Architectural Elements Handlers (Doors, Windows, Balconies & Verandas)
  const handleAddOpening = (opening: WallOpening) => {
    commitFloorPlan({ openings: [...openings, opening] });
  };

  const handleUpdateOpening = (id: string, patch: Partial<WallOpening>) => {
    setOpenings((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...patch } : o))
    );
  };

  const handleDeleteOpening = (id: string) => {
    commitFloorPlan({ openings: openings.filter((o) => o.id !== id) });
  };

  const handleDuplicateOpening = (id: string) => {
    const orig = openings.find((o) => o.id === id);
    const room = orig ? rooms.find((r) => r.id === orig.roomId) : undefined;
    if (!orig || !room) return;
    const wallLen = getWallLengthM(room, orig.wall);
    const candidates = [
      orig.offsetM + orig.widthM + 0.15,
      orig.offsetM - orig.widthM - 0.15,
    ];
    for (const c of candidates) {
      const clamped = clampOffsetToWall(c, orig.widthM, wallLen);
      const valid = validateOpeningPlacement({
        room,
        wall: orig.wall,
        offsetM: clamped,
        widthM: orig.widthM,
        openings,
      });
      if (valid.valid) {
        handleAddOpening({
          ...orig,
          id: `${orig.kind}-copy-${Date.now()}`,
          offsetM: clamped,
        });
        return;
      }
    }
  };

  const handleAddBalcony = (balcony: BalconyNode) => {
    commitFloorPlan({ balconies: [...balconies, balcony] });
  };

  const handleUpdateBalcony = (id: string, patch: Partial<BalconyNode>) => {
    setBalconies((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleDeleteBalcony = (id: string) => {
    commitFloorPlan({ balconies: balconies.filter((b) => b.id !== id) });
  };

  const handleDuplicateBalcony = (id: string) => {
    const orig = balconies.find((b) => b.id === id);
    const host = orig ? rooms.find((r) => r.id === orig.roomId) : undefined;
    if (!orig || !host) return;
    for (const other of rooms) {
      for (const wall of ['top', 'right', 'bottom', 'left'] as const) {
        if (other.id === host.id && wall === orig.wall) continue;
        const wallLen = getWallLengthM(other, wall);
        const safeW = Math.min(orig.widthM, Math.max(1.2, wallLen - 0.1));
        const offsetM = clampOffsetToWall(wallLen / 2, safeW, wallLen);
        const check = validateBalconyPlacement({
          room: other,
          wall,
          offsetM,
          widthM: safeW,
          depthM: orig.depthM,
          allRooms: rooms,
          balconies,
        });
        if (check.valid) {
          handleAddBalcony({
            ...orig,
            id: `bal-copy-${Date.now()}`,
            roomId: other.id,
            wall,
            offsetM,
            widthM: Number(safeW.toFixed(2)),
          });
          return;
        }
      }
    }
  };

  const triggerSizingThresholdFeedback = (
    nextRooms: RoomNode[],
    addedNameEn: string,
    addedNameAr: string,
    addedWh: number
  ) => {
    const nextSizing = calculateSystemSizing(nextRooms, params);
    const panelDelta =
      nextSizing.recommendedPanels550W - sizing.recommendedPanels550W;
    const battDelta =
      nextSizing.recommendedBatteries100Ah - sizing.recommendedBatteries100Ah;

    if (panelDelta > 0 || battDelta > 0) {
      setReactiveAlert({
        en: `Added ${addedNameEn} (+${Math.round(addedWh)} Wh/day). Your system now requires ${
          panelDelta > 0
            ? `+${panelDelta} solar panel(s) (550W)`
            : 'same panel count'
        } and ${
          battDelta > 0
            ? `+${battDelta} battery unit(s)`
            : 'no extra battery'
        } for continuous autonomy.`,
        ar: `إضافة ${addedNameAr} زادت استهلاكك بمقدار ${Math.round(
          addedWh
        )} واط ساعي/يوم. تحتاج المنظومة الآن إلى ${
          panelDelta > 0
            ? `+${panelDelta} لوح شمسي (550 واط)`
            : 'نفس عدد الألواح'
        } و${
          battDelta > 0
            ? `+${battDelta} وحدة بطارية إضافية`
            : 'دون بطارية إضافية'
        } لضمان استمرارية التشغيل.`,
      });
    } else {
      setReactiveAlert({
        en: `Added ${addedNameEn} (+${Math.round(
          addedWh
        )} Wh/day). Existing panel & battery capacity still covers this load.`,
        ar: `تمت إضافة ${addedNameAr} (+${Math.round(
          addedWh
        )} واط ساعي/يوم). السعة الحالية للألواح والبطاريات ما زالت تغطي هذا الحمل.`,
      });
    }
  };

  const handleAddAppliance = (
    roomId: string,
    item: ApplianceCatalogItem,
    xRel?: number,
    yRel?: number
  ) => {
    const targetRoom = rooms.find((r) => r.id === roomId);
    const count = targetRoom?.appliances.length ?? 0;
    const newPlaced: PlacedAppliance = {
      instanceId: `inst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: item.id,
      nameEn: item.nameEn,
      nameAr: item.nameAr,
      runWatts: item.runWatts,
      surgeWatts: item.surgeWatts,
      quantity: 1,
      dayHours: item.defaultDayHours,
      nightHours: item.defaultNightHours,
      period: 'custom',
      xRel: xRel ?? 0.25 + ((count * 0.24) % 0.6),
      yRel: yRel ?? 0.34 + ((Math.floor(count / 3) * 0.26) % 0.45),
    };
    const nextRooms = rooms.map((r) =>
      r.id === roomId ? { ...r, appliances: [...r.appliances, newPlaced] } : r
    );
    commitRooms(nextRooms);
    triggerSizingThresholdFeedback(
      nextRooms,
      item.nameEn,
      item.nameAr,
      item.runWatts * (item.defaultDayHours + item.defaultNightHours)
    );
  };

  const handleUpdateAppliance = (
    roomId: string,
    instanceId: string,
    patch: Partial<PlacedAppliance>
  ) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === roomId
          ? {
              ...r,
              appliances: r.appliances.map((a) =>
                a.instanceId === instanceId ? { ...a, ...patch } : a
              ),
            }
          : r
      )
    );
  };

  const handleRemoveAppliance = (roomId: string, instanceId: string) => {
    const nextRooms = rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            appliances: r.appliances.filter((a) => a.instanceId !== instanceId),
          }
        : r
    );
    commitRooms(nextRooms);
  };

  const handleCommitRoomPatch = (roomId: string, patch: Partial<RoomNode>) => {
    const nextRooms = rooms.map((r) =>
      r.id === roomId ? { ...r, ...patch } : r
    );
    commitRooms(nextRooms);
  };

  const handleDuplicateAppliance = (roomId: string, instanceId: string) => {
    const targetRoom = rooms.find((r) => r.id === roomId);
    const sourceApp = targetRoom?.appliances.find(
      (a) => a.instanceId === instanceId
    );
    if (!targetRoom || !sourceApp) return;

    const freeSlot = findNextFreeApplianceSlot(targetRoom.appliances);
    const clonedApp: PlacedAppliance = {
      ...sourceApp,
      instanceId: `inst-dup-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      xRel: freeSlot.xRel,
      yRel: freeSlot.yRel,
    };
    const nextRooms = rooms.map((r) =>
      r.id === roomId
        ? { ...r, appliances: [...r.appliances, clonedApp] }
        : r
    );
    commitRooms(nextRooms);
    triggerSizingThresholdFeedback(
      nextRooms,
      clonedApp.nameEn,
      clonedApp.nameAr,
      clonedApp.runWatts *
        clonedApp.quantity *
        (clonedApp.dayHours + clonedApp.nightHours)
    );
  };

  const handleReplaceAppliance = (
    roomId: string,
    instanceId: string,
    item: ApplianceCatalogItem
  ) => {
    const nextRooms = rooms.map((r) =>
      r.id === roomId
        ? {
            ...r,
            appliances: r.appliances.map((a) =>
              a.instanceId === instanceId
                ? {
                    ...a,
                    catalogId: item.id,
                    nameEn: item.nameEn,
                    nameAr: item.nameAr,
                    runWatts: item.runWatts,
                    surgeWatts: item.surgeWatts,
                    dayHours: item.defaultDayHours,
                    nightHours: item.defaultNightHours,
                    period: 'custom' as const,
                  }
                : a
            ),
          }
        : r
    );
    commitRooms(nextRooms);
  };

  // Cart & Order Handlers
  const handleAddToCart = (
    componentId: string,
    qty = 1,
    sourceEl?: HTMLElement | null
  ) => {
    const product = inventory.find((item) => item.id === componentId);
    if (product) {
      launchFlyToCart({
        sourceEl: sourceEl ?? null,
        targetEl: cartButtonRef.current,
        imageSrc: getStoreProductFallbackImage(product),
        label: lang === 'ar' ? product.modelAr : product.modelEn,
        onArrive: () => {
          setCartPulseKey((k) => k + 1);
        },
      });
    } else {
      setCartPulseKey((k) => k + 1);
    }

    setCart((prev) => {
      const existing = prev.find((c) => c.componentId === componentId);
      if (existing) {
        return prev.map((c) =>
          c.componentId === componentId
            ? { ...c, quantity: c.quantity + qty }
            : c
        );
      }
      return [...prev, { componentId, quantity: qty }];
    });
  };

  const handleUpdateCartQty = (componentId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.componentId !== componentId));
    } else {
      setCart((prev) =>
        prev.map((c) =>
          c.componentId === componentId ? { ...c, quantity: qty } : c
        )
      );
    }
  };

  const handleLoadMckpBundle = () => {
    if (!mckp.feasible || !mckp.panel || !mckp.inverter || !mckp.battery) return;
    setCart([
      { componentId: mckp.panel.id, quantity: mckp.panelCount },
      { componentId: mckp.inverter.id, quantity: 1 },
      { componentId: mckp.battery.id, quantity: mckp.batteryCount },
    ]);
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const lines = cart
      .map((ci) => {
        const comp = inventory.find((i) => i.id === ci.componentId);
        if (!comp || ci.quantity <= 0) return null;
        const unitPrice = Math.round(
          comp.priceUsd * (1 - comp.promoPercent / 100)
        );
        return {
          componentId: comp.id,
          labelEn: `${comp.brand} ${comp.modelEn}`,
          labelAr: `${comp.brand} ${comp.modelAr}`,
          quantity: ci.quantity,
          unitPriceUsd: unitPrice,
        };
      })
      .filter(Boolean) as PurchaseOrder['items'];

    if (lines.length === 0) return;

    const totalUsd = lines.reduce(
      (sum, l) => sum + l.unitPriceUsd * l.quantity,
      0
    );
    if (totalUsd <= 0) return;

    const newOrder: PurchaseOrder = {
      id: createPurchaseOrderId(),
      createdAt: new Date().toISOString().slice(0, 10),
      items: lines,
      totalUsd,
      status: 'matched',
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    setCart([]);
    setActiveDockModal(null);
    try {
      localStorage.setItem('suncell_orders', JSON.stringify(nextOrders));
    } catch {}
    if (sellerSession.authenticated && sellerSession.ownerEmail) {
      recordUserActivity(sellerSession.ownerEmail, {
        type: 'order',
        titleEn: `Placed Purchase Order #${newOrder.id}`,
        titleAr: `تأكيد طلب الشراء #${newOrder.id}`,
        detailEn: `${lines.length} item(s) · $${totalUsd.toLocaleString()}`,
        detailAr: `${lines.length} قطعة · $${totalUsd.toLocaleString()}`,
      });
    }

    if (lastConfirmedOrderIdRef.current !== newOrder.id) {
      lastConfirmedOrderIdRef.current = newOrder.id;
      setConfirmedOrder(newOrder);
    }
  };

  const handleCreateServiceRequest = (
    tech: TechnicianProfile,
    type: ServiceRequest['type'],
    notes: string
  ) => {
    const newReq: ServiceRequest = {
      id: createServiceRequestId(),
      createdAt: new Date().toISOString().slice(0, 10),
      type,
      technicianId: tech.id,
      technicianNameEn: tech.nameEn,
      technicianNameAr: tech.nameAr,
      city: tech.city,
      notes,
      status: 'pending',
    };
    const nextReqs = [newReq, ...serviceRequests];
    setServiceRequests(nextReqs);
    try {
      localStorage.setItem('suncell_requests', JSON.stringify(nextReqs));
    } catch {}
    if (sellerSession.authenticated && sellerSession.ownerEmail) {
      recordUserActivity(sellerSession.ownerEmail, {
        type: 'service',
        titleEn: `Booked Technician · ${tech.nameEn}`,
        titleAr: `طلب فني صيانة · ${tech.nameAr}`,
        detailEn: `${type} · ${tech.city}`,
        detailAr: `${type} · ${tech.city}`,
      });
    }
  };

  const handleNavigate = (view: AppView) => {
    setActiveStoreId(null);
    setTechniciansRoute(null);
    setActiveView(view);
  };

  const handleVisitStore = (storeId: string) => {
    setActiveStoreId(storeId);
    setTechniciansRoute(null);
    setActiveView('marketplace');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenTechniciansDirectory = () => {
    if (
      activeView === 'marketplace' &&
      !activeStoreId &&
      !techniciansRoute &&
      typeof window !== 'undefined'
    ) {
      marketplaceScrollYRef.current = window.scrollY;
    }
    setActiveStoreId(null);
    setActiveView('marketplace');
    setTechniciansRoute({ mode: 'directory' });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleViewTechnicianProfile = (
    technicianId: string,
    returnTo: 'marketplace' | 'directory'
  ) => {
    if (
      activeView === 'marketplace' &&
      !activeStoreId &&
      !techniciansRoute &&
      typeof window !== 'undefined'
    ) {
      marketplaceScrollYRef.current = window.scrollY;
    }
    setActiveStoreId(null);
    setActiveView('marketplace');
    setTechniciansRoute({ mode: 'profile', technicianId, returnTo });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReturnToMarketplaceFromTechnicians = () => {
    setTechniciansRoute(null);
    if (typeof window !== 'undefined') {
      const targetY = marketplaceScrollYRef.current;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      });
    }
  };

  const handleOpenTechnicianContact = (
    tech: TechnicianProfile,
    defaultType: ServiceRequest['type'] = 'installation'
  ) => {
    setTechContactModal({ tech, defaultType });
  };

  const handleToggleFollowStore = (storeId: string) => {
    const exists = followedStoreIds.includes(storeId);
    const next = exists
      ? followedStoreIds.filter((id) => id !== storeId)
      : [...followedStoreIds, storeId];
    setFollowedStoreIds(next);
    saveFollowedStoreIds(next);
  };

  const handleToggleFavoriteProduct = (componentId: string) => {
    const exists = favoriteProductIds.includes(componentId);
    const next = exists
      ? favoriteProductIds.filter((id) => id !== componentId)
      : [...favoriteProductIds, componentId];
    setFavoriteProductIds(next);
    saveFavoriteProductIds(next);
  };

  const recordUserActivity = (
    email: string,
    entry: Omit<AccountActivityItem, 'id' | 'timestamp'>
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    const nextItem: AccountActivityItem = {
      ...entry,
      id: `act-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString().slice(0, 10),
    };
    const existing = loadUserActivity(cleanEmail);
    const updated = [nextItem, ...existing].slice(0, 25);
    saveUserActivity(cleanEmail, updated);
    if (sellerSession.ownerEmail.trim().toLowerCase() === cleanEmail) {
      setAccountActivity(updated);
    }
  };

  const handleLoginAccount = async (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const account = registeredAccounts.find(
      (a) => a.email.toLowerCase() === normalizedEmail
    );
    if (!account) {
      return { ok: false, error: t.dock.invalidCredentialsError };
    }
    const valid = await verifyAccountPassword(
      payload.password,
      account.passwordHash
    );
    if (!valid) {
      return { ok: false, error: t.dock.invalidCredentialsError };
    }

    // Transparently upgrade legacy FNV-1a digest to salted SHA-256
    if (!account.passwordHash.startsWith('sc2$')) {
      const upgradedHash = await hashAccountPasswordAsync(payload.password);
      const upgradedAccounts = registeredAccounts.map((a) =>
        a.id === account.id ? { ...a, passwordHash: upgradedHash } : a
      );
      setRegisteredAccounts(upgradedAccounts);
      saveRegisteredAccounts(upgradedAccounts);
    }

    const nextSession: SellerSession = {
      authenticated: true,
      role: account.role,
      ownerName: account.name,
      ownerEmail: account.email,
      storeId: account.storeId,
      accountId: account.id,
      phone: account.phone,
      city: account.city,
      homeName: account.homeName || projectName,
      rememberMe: payload.rememberMe,
      createdAt: account.createdAt,
    };
    setSellerSession(nextSession);
    saveSellerSession(nextSession);
    recordUserActivity(account.email, {
      type: 'auth',
      titleEn: 'Signed in to SunCell',
      titleAr: 'تم تسجيل الدخول إلى صن سيل',
      detailEn: `${account.city} · ${account.role === 'seller' ? 'Store Partner' : 'Solar Homeowner'}`,
      detailAr: `${account.city} · ${account.role === 'seller' ? 'شريك متجر' : 'مالك منظومة'}`,
    });
    return { ok: true };
  };

  const handleRecoverPassword = async (payload: {
    email: string;
    city: string;
    newPassword: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const normalizedCity = payload.city.trim().toLowerCase();
    const target = registeredAccounts.find(
      (a) =>
        a.email.toLowerCase() === normalizedEmail &&
        a.city.trim().toLowerCase() === normalizedCity
    );
    if (!target) {
      return { ok: false, error: t.dock.recoveryNotFoundError };
    }
    const nextHash = await hashAccountPasswordAsync(payload.newPassword);
    const updatedAccounts = registeredAccounts.map((a) =>
      a.id === target.id
        ? {
            ...a,
            passwordHash: nextHash,
            updatedAt: new Date().toISOString().slice(0, 10),
          }
        : a
    );
    setRegisteredAccounts(updatedAccounts);
    saveRegisteredAccounts(updatedAccounts);
    recordUserActivity(target.email, {
      type: 'auth',
      titleEn: 'Account password updated',
      titleAr: 'تم تحديث كلمة مرور الحساب',
      detailEn: `Verified city: ${target.city}`,
      detailAr: `المدينة المؤكدة: ${target.city}`,
    });
    return { ok: true };
  };

  const handleRegisterAccount = async (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'seller';
    city: string;
    phone?: string;
    storeId: string | null;
  }): Promise<{ ok: boolean; error?: string }> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (
      registeredAccounts.some((a) => a.email.toLowerCase() === normalizedEmail)
    ) {
      return { ok: false, error: t.dock.emailAlreadyExistsError };
    }
    const passwordHash = await hashAccountPasswordAsync(payload.password);
    const today = new Date().toISOString().slice(0, 10);
    const newAccount: RegisteredAccount = {
      id: `acc-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: payload.role,
      city: payload.city,
      phone: payload.phone?.trim() || undefined,
      homeName: projectName,
      storeId: payload.role === 'seller' ? payload.storeId : null,
      createdAt: today,
    };
    const nextAccounts = [newAccount, ...registeredAccounts];
    setRegisteredAccounts(nextAccounts);
    saveRegisteredAccounts(nextAccounts);

    const nextSession: SellerSession = {
      authenticated: true,
      role: newAccount.role,
      ownerName: newAccount.name,
      ownerEmail: newAccount.email,
      storeId: newAccount.storeId,
      accountId: newAccount.id,
      phone: newAccount.phone,
      city: newAccount.city,
      homeName: newAccount.homeName,
      rememberMe: true,
      createdAt: today,
    };
    setSellerSession(nextSession);
    saveSellerSession(nextSession);
    recordUserActivity(newAccount.email, {
      type: 'auth',
      titleEn: 'Created SunCell account',
      titleAr: 'تم إنشاء حساب صن سيل',
      detailEn: `${newAccount.city} · ${newAccount.homeName || projectName}`,
      detailAr: `${newAccount.city} · ${newAccount.homeName || projectName}`,
    });
    return { ok: true };
  };

  const handleUpdateProfile = (patch: {
    name: string;
    phone?: string;
    city: string;
    homeName?: string;
  }): { ok: boolean; error?: string } => {
    if (!sellerSession.authenticated) return { ok: false };
    const cleanName = patch.name.trim();
    const cleanHome = patch.homeName?.trim() || undefined;
    const today = new Date().toISOString().slice(0, 10);

    const updatedAccounts = registeredAccounts.map((acc) =>
      acc.email.toLowerCase() === sellerSession.ownerEmail.toLowerCase()
        ? {
            ...acc,
            name: cleanName,
            phone: patch.phone?.trim() || undefined,
            city: patch.city,
            homeName: cleanHome,
            updatedAt: today,
          }
        : acc
    );
    setRegisteredAccounts(updatedAccounts);
    saveRegisteredAccounts(updatedAccounts);

    const nextSession: SellerSession = {
      ...sellerSession,
      ownerName: cleanName,
      phone: patch.phone?.trim() || undefined,
      city: patch.city,
      homeName: cleanHome || sellerSession.homeName,
    };
    setSellerSession(nextSession);
    saveSellerSession(nextSession);
    if (cleanHome) {
      setProjectName(cleanHome);
    }
    recordUserActivity(sellerSession.ownerEmail, {
      type: 'profile',
      titleEn: 'Updated account profile',
      titleAr: 'تم تحديث بيانات الحساب',
      detailEn: `${cleanName} · ${patch.city}`,
      detailAr: `${cleanName} · ${patch.city}`,
    });
    return { ok: true };
  };

  const handleLogPanelCleaningToday = () => {
    if (!sellerSession.authenticated || !sellerSession.ownerEmail) return;
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const newRec: MaintenanceRecord = {
      id: `mrec-${Date.now().toString(36)}`,
      kind: 'cleaning',
      titleEn: 'Solar Panel Array Cleaning',
      titleAr: 'تنظيف مصفوفة الألواح الشمسية',
      date: today,
      status: 'completed',
      nextScheduledDate: nextMonth,
      notes: sellerSession.homeName || projectName,
    };
    const nextRecords = [newRec, ...maintenanceRecords];
    setMaintenanceRecords(nextRecords);
    saveUserMaintenanceRecords(sellerSession.ownerEmail, nextRecords);
    recordUserActivity(sellerSession.ownerEmail, {
      type: 'maintenance',
      titleEn: 'Logged solar panel cleaning',
      titleAr: 'تم تسجيل تنظيف الألواح الشمسية',
      detailEn: `${today} · Next scheduled ${nextMonth}`,
      detailAr: `${today} · الموعد القادم ${nextMonth}`,
    });
  };

  const handleSignOutAccount = () => {
    setSellerSession(DEFAULT_SELLER_SESSION);
    saveSellerSession(DEFAULT_SELLER_SESSION);
    setAccountActivity([]);
    setMaintenanceRecords([]);
  };

  const handleNavigateTechnicians = () => {
    handleOpenTechniciansDirectory();
  };

  const handleToggleAiAssistant = () => {
    const delta = computeFlyDeltaFromElement(aiButtonRef.current);
    setAiOriginDelta(delta);
    setActiveDockModal(null);
    setAiAssistantOpen((prev) => !prev);
  };

  const handleCloseAiAssistant = () => {
    const delta = computeFlyDeltaFromElement(aiButtonRef.current);
    setAiOriginDelta(delta);
    setAiAssistantOpen(false);
  };

  const handleAddStoreReview = (
    storeId: string,
    authorName: string,
    rating: number,
    comment: string
  ) => {
    const newRev: StoreReview = {
      id: `rev-${Date.now().toString(36)}`,
      storeId,
      authorName,
      rating,
      commentEn: comment,
      commentAr: comment,
      createdAt: new Date().toISOString().slice(0, 10),
      verifiedPurchase: true,
    };
    const next = [newRev, ...storeReviews];
    setStoreReviews(next);
    saveStoreReviews(next);
  };

  const activeStoreForView = useMemo(
    () => stores.find((s) => s.id === activeStoreId) ?? null,
    [stores, activeStoreId]
  );

  const activeTechnicianProfile = useMemo(() => {
    if (techniciansRoute?.mode !== 'profile') return null;
    return (
      TECHNICIANS_DIRECTORY.find(
        (tech) => tech.id === techniciansRoute.technicianId
      ) ?? null
    );
  }, [techniciansRoute]);

  const inspectedProductStore = useMemo(
    () =>
      inspectedProductState
        ? stores.find(
            (s) => s.id === inspectedProductState.product.supplierId
          ) ?? null
        : null,
    [stores, inspectedProductState]
  );

  return (
    <>
      <AuroraShell
        lang={lang}
        theme={theme}
        activeView={activeView}
        t={t}
        session={sellerSession}
        accountModalOpen={accountModalState.open}
        settingsOpenSignal={settingsOpenSignal}
        inventory={inventory}
        stores={stores}
        rooms={rooms}
        onToggleLang={() => setLang((p) => (p === 'en' ? 'ar' : 'en'))}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
        onVisitStore={handleVisitStore}
        onInspectProduct={handleInspectProduct}
        onOpenAccountFromCapsule={(originRect, getLiveRect) => {
          setAiAssistantOpen(false);
          setActiveDockModal(null);
          setAccountModalState({
            open: true,
            originRect,
            getLiveRect,
          });
        }}
      >
        {activeView === 'overview' && (
          <OverviewView
            lang={lang}
            t={t}
            sizing={sizing}
            stores={stores}
            inventory={inventory}
            favoriteProductIds={favoriteProductIds}
            onNavigate={handleNavigate}
            onVisitStore={handleVisitStore}
            onAddToCart={handleAddToCart}
            onInspectProduct={handleInspectProduct}
            onToggleFavoriteProduct={handleToggleFavoriteProduct}
          />
        )}

        {activeView === 'studio' && (
          <LoadStudioView
            lang={lang}
            t={t}
            facilityType={facilityType}
            projectName={projectName}
            rooms={rooms}
            openings={openings}
            balconies={balconies}
            params={params}
            sizing={sizing}
            mckp={mckp}
            roi={roi}
            masterPower={masterPower}
            reactiveAlert={reactiveAlert}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            onChangeFacility={handleChangeFacility}
            onChangeProjectName={setProjectName}
            onUpdateParams={(patch) =>
              setParams((prev) => ({ ...prev, ...patch }))
            }
            onAddRoomWithGeometry={handleAddRoomWithGeometry}
            onUpdateRoom={handleUpdateRoom}
            onCommitRoomPatch={handleCommitRoomPatch}
            onDeleteRoom={handleDeleteRoom}
            onAddAppliance={handleAddAppliance}
            onUpdateAppliance={handleUpdateAppliance}
            onDuplicateAppliance={handleDuplicateAppliance}
            onReplaceAppliance={handleReplaceAppliance}
            onRemoveAppliance={handleRemoveAppliance}
            onAddOpening={handleAddOpening}
            onUpdateOpening={handleUpdateOpening}
            onDeleteOpening={handleDeleteOpening}
            onDuplicateOpening={handleDuplicateOpening}
            onAddBalcony={handleAddBalcony}
            onUpdateBalcony={handleUpdateBalcony}
            onDeleteBalcony={handleDeleteBalcony}
            onDuplicateBalcony={handleDuplicateBalcony}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onToggleMasterPower={() => setMasterPower((prev) => !prev)}
            onOpenBudgetPreview={() => setBudgetModalOpen(true)}
          />
        )}

        {activeView === 'optimizer' && (
          <OptimizerView
            lang={lang}
            t={t}
            sizing={sizing}
            budgetUsd={budgetUsd}
            maxPanels={effectiveMaxPanels}
            batteryPref={batteryPref}
            includeUsed={includeUsed}
            mckp={mckp}
            roiInputs={roiInputs}
            roi={roi}
            onChangeBudget={setBudgetUsd}
            onChangeMaxPanels={setMaxPanelsOverride}
            onChangeBatteryPref={setBatteryPref}
            onChangeIncludeUsed={setIncludeUsed}
            onChangeRoiInputs={(patch) =>
              setRoiInputs((prev) => ({ ...prev, ...patch }))
            }
            onMatchMarketplace={() => {
              handleLoadMckpBundle();
              setActiveStoreId(null);
              setTechniciansRoute(null);
              setActiveView('marketplace');
            }}
          />
        )}

        {activeView === 'marketplace' && activeStoreForView && (
          <StorefrontView
            store={activeStoreForView}
            storeProducts={inventory.filter(
              (item) => item.supplierId === activeStoreForView.id
            )}
            reviews={storeReviews.filter(
              (rev) => rev.storeId === activeStoreForView.id
            )}
            isFollowing={followedStoreIds.includes(activeStoreForView.id)}
            favoriteProductIds={favoriteProductIds}
            cart={cart}
            lang={lang}
            t={t}
            onBackToMarketplace={() => setActiveStoreId(null)}
            onToggleFollow={handleToggleFollowStore}
            onToggleFavoriteProduct={handleToggleFavoriteProduct}
            onAddToCart={handleAddToCart}
            onInspectProduct={handleInspectProduct}
            onOpenCart={() => setActiveDockModal('cart')}
            onAddReview={handleAddStoreReview}
          />
        )}

        {activeView === 'marketplace' &&
          !activeStoreForView &&
          techniciansRoute?.mode === 'directory' && (
            <TechniciansDirectoryView
              lang={lang}
              t={t}
              technicians={TECHNICIANS_DIRECTORY}
              onBackToMarketplace={handleReturnToMarketplaceFromTechnicians}
              onViewProfile={(techId) =>
                handleViewTechnicianProfile(techId, 'directory')
              }
              onContactTechnician={(tech) =>
                handleOpenTechnicianContact(tech, 'installation')
              }
            />
          )}

        {activeView === 'marketplace' &&
          !activeStoreForView &&
          techniciansRoute?.mode === 'profile' &&
          activeTechnicianProfile && (
            <TechnicianProfileView
              lang={lang}
              t={t}
              technician={activeTechnicianProfile}
              returnLabel={
                techniciansRoute.returnTo === 'directory'
                  ? t.technicians.backToDirectory
                  : t.technicians.backToMarketplace
              }
              onBack={() => {
                if (techniciansRoute.returnTo === 'directory') {
                  setTechniciansRoute({ mode: 'directory' });
                  if (typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                } else {
                  handleReturnToMarketplaceFromTechnicians();
                }
              }}
              onContactTechnician={(tech, defaultType) =>
                handleOpenTechnicianContact(tech, defaultType ?? 'installation')
              }
            />
          )}

        {activeView === 'marketplace' && !activeStoreForView && (
          <div
            className={
              techniciansRoute?.mode === 'directory' ||
              (techniciansRoute?.mode === 'profile' &&
                Boolean(activeTechnicianProfile))
                ? 'hidden'
                : undefined
            }
            aria-hidden={
              techniciansRoute?.mode === 'directory' ||
              (techniciansRoute?.mode === 'profile' &&
                Boolean(activeTechnicianProfile))
                ? true
                : undefined
            }
          >
            <MarketplaceView
              lang={lang}
              t={t}
              stores={stores}
              inventory={inventory}
              technicians={TECHNICIANS_DIRECTORY}
              mckp={mckp}
              cart={cart}
              favoriteProductIds={favoriteProductIds}
              onAddToCart={handleAddToCart}
              onUpdateCartQty={handleUpdateCartQty}
              onLoadMckpBundle={handleLoadMckpBundle}
              onPlaceOrder={handlePlaceOrder}
              onCreateServiceRequest={handleCreateServiceRequest}
              onVisitStore={handleVisitStore}
              onInspectProduct={handleInspectProduct}
              onToggleFavoriteProduct={handleToggleFavoriteProduct}
              onOpenSupplierPortal={() => handleNavigate('supplier')}
              onExploreAllTechnicians={handleOpenTechniciansDirectory}
              onViewTechnicianProfile={(techId) =>
                handleViewTechnicianProfile(techId, 'marketplace')
              }
              onContactTechnician={(tech) =>
                handleOpenTechnicianContact(tech, 'installation')
              }
            />
          </div>
        )}

        {activeView === 'monitor' && (
          <MonitorView
            lang={lang}
            t={t}
            sizing={sizing}
            maintenanceTasks={maintenanceTasks}
            maintenanceCycleDays={maintenanceCycleDays}
            maintenanceCycleStartedAt={maintenanceCycleStartedAt}
            orders={orders}
            trashedOrders={trashedOrders}
            serviceRequests={serviceRequests}
            highlightedOrderId={highlightedOrderId}
            onToggleMaintenance={(id) => {
              setMaintenanceTasks((prev) => {
                const next = prev.map((m) =>
                  m.id === id ? { ...m, completed: !m.completed } : m
                );
                try {
                  localStorage.setItem(
                    'suncell_maintenance_completed_ids',
                    JSON.stringify(
                      next.filter((m) => m.completed).map((m) => m.id)
                    )
                  );
                } catch {}
                return next;
              });
            }}
            onChangeMaintenanceCycleDays={(days) => {
              const clamped = Math.min(365, Math.max(1, Math.round(days)));
              const now = Date.now();
              setMaintenanceCycleDays(clamped);
              setMaintenanceCycleStartedAt(now);
              try {
                localStorage.setItem(
                  'suncell_maintenance_cycle_v1',
                  JSON.stringify({
                    cycleDays: clamped,
                    cycleStartedAt: now,
                  })
                );
              } catch {}
            }}
            onResetMaintenanceCycleNow={() => {
              const now = Date.now();
              setMaintenanceCycleStartedAt(now);
              setMaintenanceTasks((prev) =>
                prev.map((m) => ({ ...m, completed: false }))
              );
              try {
                localStorage.setItem('suncell_maintenance_completed_ids', '[]');
                localStorage.setItem(
                  'suncell_maintenance_cycle_v1',
                  JSON.stringify({
                    cycleDays: maintenanceCycleDays,
                    cycleStartedAt: now,
                  })
                );
              } catch {}
            }}
            onArchiveAllOrders={() => {
              if (orders.length === 0) return;
              const stamped = orders.map((ord) => ({
                ...ord,
                trashedAt: new Date().toISOString(),
              }));
              const nextTrashed = [...stamped, ...trashedOrders];
              setTrashedOrders(nextTrashed);
              setOrders([]);
              setHighlightedOrderId(null);
              try {
                localStorage.setItem('suncell_orders', '[]');
                localStorage.setItem(
                  'suncell_trashed_orders',
                  JSON.stringify(nextTrashed)
                );
              } catch {}
            }}
            onRestoreTrashedOrder={(orderId) => {
              const target = trashedOrders.find((o) => o.id === orderId);
              if (!target) return;
              const restored: PurchaseOrder = {
                id: target.id,
                createdAt: target.createdAt,
                items: target.items,
                totalUsd: target.totalUsd,
                status: target.status,
              };
              const nextOrders = [restored, ...orders];
              const nextTrashed = trashedOrders.filter((o) => o.id !== orderId);
              setOrders(nextOrders);
              setTrashedOrders(nextTrashed);
              try {
                localStorage.setItem(
                  'suncell_orders',
                  JSON.stringify(nextOrders)
                );
                localStorage.setItem(
                  'suncell_trashed_orders',
                  JSON.stringify(nextTrashed)
                );
              } catch {}
            }}
            onRestoreAllTrashedOrders={() => {
              if (trashedOrders.length === 0) return;
              const restoredAll: PurchaseOrder[] = trashedOrders.map((o) => ({
                id: o.id,
                createdAt: o.createdAt,
                items: o.items,
                totalUsd: o.totalUsd,
                status: o.status,
              }));
              const nextOrders = [...restoredAll, ...orders];
              setOrders(nextOrders);
              setTrashedOrders([]);
              try {
                localStorage.setItem(
                  'suncell_orders',
                  JSON.stringify(nextOrders)
                );
                localStorage.setItem('suncell_trashed_orders', '[]');
              } catch {}
            }}
          />
        )}

        {activeView === 'supplier' && (
          <SupplierPortalView
            lang={lang}
            t={t}
            stores={stores}
            inventory={inventory}
            orders={orders}
            serviceRequests={serviceRequests}
            sellerSession={sellerSession}
            onSignInSeller={(session) => {
              setSellerSession(session);
              saveSellerSession(session);
            }}
            onSignOutSeller={() => {
              setSellerSession(DEFAULT_SELLER_SESSION);
              saveSellerSession(DEFAULT_SELLER_SESSION);
            }}
            onCreateStore={(newStore, session) => {
              const nextStores = [newStore, ...stores];
              setStores(nextStores);
              saveStores(nextStores);
              setSellerSession(session);
              saveSellerSession(session);
            }}
            onUpdateStore={(storeId, patch) => {
              const nextStores = stores.map((s) =>
                s.id === storeId ? { ...s, ...patch } : s
              );
              setStores(nextStores);
              saveStores(nextStores);
            }}
            onAddInventoryItem={(item) => {
              const nextInv = [item, ...inventory];
              setInventory(nextInv);
              saveInventory(nextInv);
            }}
            onUpdateInventoryItem={(id, patch) => {
              const nextInv = inventory.map((i) =>
                i.id === id ? { ...i, ...patch } : i
              );
              setInventory(nextInv);
              saveInventory(nextInv);
            }}
            onDeleteInventoryItem={(id) => {
              const nextInv = inventory.filter((i) => i.id !== id);
              setInventory(nextInv);
              saveInventory(nextInv);
            }}
            onTogglePromo={(id) => {
              const nextInv = inventory.map((i) =>
                i.id === id
                  ? { ...i, promoPercent: i.promoPercent > 0 ? 0 : 10 }
                  : i
              );
              setInventory(nextInv);
              saveInventory(nextInv);
            }}
            onUpdateOrderStatus={(id, status) => {
              const next = orders.map((o) =>
                o.id === id ? { ...o, status } : o
              );
              setOrders(next);
              try {
                localStorage.setItem('suncell_orders', JSON.stringify(next));
              } catch {}
            }}
            onUpdateServiceStatus={(id, status) => {
              const next = serviceRequests.map((r) =>
                r.id === id ? { ...r, status } : r
              );
              setServiceRequests(next);
              try {
                localStorage.setItem('suncell_requests', JSON.stringify(next));
              } catch {}
            }}
            onVisitStorefront={handleVisitStore}
          />
        )}

        {activeView === 'about' && (
          <AboutUsView
            lang={lang}
            t={t}
            sizing={sizing}
            stores={stores}
            inventory={inventory}
            technicians={TECHNICIANS_DIRECTORY}
            onNavigate={handleNavigate}
            onNavigateTechnicians={handleNavigateTechnicians}
          />
        )}
      </AuroraShell>

      <BudgetPreviewModal
        open={budgetModalOpen}
        lang={lang}
        t={t}
        budgetUsd={budgetUsd}
        includeUsed={includeUsed}
        mckp={mckp}
        roi={roi}
        onChangeBudget={setBudgetUsd}
        onChangeIncludeUsed={setIncludeUsed}
        onClose={() => setBudgetModalOpen(false)}
        onOpenFullOptimizer={() => {
          setBudgetModalOpen(false);
          handleNavigate('optimizer');
        }}
        onMatchMarketplace={() => {
          handleLoadMckpBundle();
          setBudgetModalOpen(false);
          setActiveStoreId(null);
          setTechniciansRoute(null);
          setActiveView('marketplace');
        }}
      />

      {inspectedProductState && (
        <ProductDetailModal
          key={inspectedProductState.product.id}
          product={inspectedProductState.product}
          store={inspectedProductStore}
          originRect={inspectedProductState.originRect}
          getLiveOriginRect={handleGetLiveOriginRect}
          onRevealOriginCard={handleRevealOriginCard}
          isFavorite={favoriteProductIds.includes(
            inspectedProductState.product.id
          )}
          lang={lang}
          t={t}
          onClose={() => {
            handleRevealOriginCard();
            originCardElRef.current = null;
            setInspectedProductState(null);
          }}
          onAddToCart={handleAddToCart}
          onVisitStore={handleVisitStore}
          onToggleFavorite={handleToggleFavoriteProduct}
        />
      )}

      {/* Global Floating Bottom Action Bar (Favorites · Cart · AI Assistant) */}
      <FloatingBottomActionBar
        lang={lang}
        t={t}
        activeView={activeView}
        favoritesCount={favoriteProductIds.length + followedStoreIds.length}
        cartCount={cart.reduce((sum, ci) => sum + ci.quantity, 0)}
        cartPulseKey={cartPulseKey}
        activeModal={activeDockModal}
        aiOpen={aiAssistantOpen}
        cartButtonRef={cartButtonRef}
        aiButtonRef={aiButtonRef}
        onOpenFavorites={() => {
          setAiAssistantOpen(false);
          setActiveDockModal((prev) =>
            prev === 'favorites' ? null : 'favorites'
          );
        }}
        onOpenCart={() => {
          setAiAssistantOpen(false);
          setActiveDockModal((prev) => (prev === 'cart' ? null : 'cart'));
        }}
        onToggleAi={handleToggleAiAssistant}
      />

      <FavoritesModal
        open={activeDockModal === 'favorites'}
        lang={lang}
        t={t}
        favoriteProductIds={favoriteProductIds}
        followedStoreIds={followedStoreIds}
        inventory={inventory}
        stores={stores}
        onClose={() => setActiveDockModal(null)}
        onToggleFavoriteProduct={handleToggleFavoriteProduct}
        onToggleFollowStore={handleToggleFollowStore}
        onAddToCart={handleAddToCart}
        onInspectProduct={handleInspectProduct}
        onVisitStore={handleVisitStore}
        onBrowseMarketplace={() => handleNavigate('marketplace')}
      />

      <CartModal
        open={activeDockModal === 'cart'}
        lang={lang}
        t={t}
        cart={cart}
        inventory={inventory}
        mckp={mckp}
        onClose={() => setActiveDockModal(null)}
        onUpdateCartQty={handleUpdateCartQty}
        onLoadMckpBundle={handleLoadMckpBundle}
        onPlaceOrder={handlePlaceOrder}
        onNavigateToMonitor={() => handleNavigate('monitor')}
        onBrowseMarketplace={() => handleNavigate('marketplace')}
      />

      <AuthenticationModal
        open={accountModalState.open}
        originRect={accountModalState.originRect}
        getLiveOriginRect={accountModalState.getLiveRect}
        lang={lang}
        t={t}
        session={sellerSession}
        stores={stores}
        orders={orders}
        serviceRequests={serviceRequests}
        maintenanceTasks={maintenanceTasks}
        maintenanceRecords={maintenanceRecords}
        activityItems={accountActivity}
        favoritesCount={favoriteProductIds.length}
        followedCount={followedStoreIds.length}
        rooms={rooms}
        projectName={projectName}
        sizing={sizing}
        params={params}
        masterPower={masterPower}
        onClose={() =>
          setAccountModalState((prev) => ({
            ...prev,
            open: false,
          }))
        }
        onSignIn={handleLoginAccount}
        onRecoverPassword={handleRecoverPassword}
        onCreateAccount={handleRegisterAccount}
        onPartnerStoreSignIn={(session) => {
          const enriched: SellerSession = {
            ...session,
            rememberMe: true,
            homeName: projectName,
          };
          setSellerSession(enriched);
          saveSellerSession(enriched);
          recordUserActivity(enriched.ownerEmail, {
            type: 'auth',
            titleEn: 'Signed in as Store Partner',
            titleAr: 'تم تسجيل الدخول كشريك متجر',
            detailEn: enriched.ownerName,
            detailAr: enriched.ownerName,
          });
        }}
        onSignOut={handleSignOutAccount}
        onUpdateProfile={handleUpdateProfile}
        onLogCleaningToday={handleLogPanelCleaningToday}
        onNavigate={handleNavigate}
        onNavigateTechnicians={handleNavigateTechnicians}
        onVisitStore={handleVisitStore}
        onOpenAccountSettings={() => {
          setSettingsOpenSignal((c) => c + 1);
        }}
      />

      {/* Existing RAG Technical Assistant integrated into Button 4 with Fly-to-Center FLIP animation */}
      <RagAssistantDrawer
        open={aiAssistantOpen}
        originDelta={aiOriginDelta}
        onRequestClose={handleCloseAiAssistant}
        lang={lang}
        t={t}
        sizing={sizing}
        mckp={mckp}
        roofAreaM2={params.roofAreaM2}
      />

      {techContactModal && (
        <TechnicianContactModal
          key={`${techContactModal.tech.id}-${techContactModal.defaultType}`}
          technician={techContactModal.tech}
          defaultServiceType={techContactModal.defaultType}
          lang={lang}
          t={t}
          onClose={() => setTechContactModal(null)}
          onSubmit={(tech, type, notes) => {
            handleCreateServiceRequest(tech, type, notes);
            setTechContactModal(null);
            setTechBookingBanner(t.marketplace.serviceSuccess);
            window.setTimeout(() => setTechBookingBanner(null), 5000);
          }}
        />
      )}

      {techBookingBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 rounded-full bg-[#07162E] text-[#D7FF00] border border-[#D7FF00]/30 px-5 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold shadow-2xl max-w-[90vw]"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>{techBookingBanner}</span>
        </div>
      )}

      <PurchaseConfirmationModal
        order={confirmedOrder}
        lang={lang}
        t={t}
        onClose={() => setConfirmedOrder(null)}
        onViewOrder={(order) => {
          setConfirmedOrder(null);
          setHighlightedOrderId(order.id);
          handleNavigate('monitor');
        }}
        onContinueExploring={() => {
          setConfirmedOrder(null);
          handleNavigate('marketplace');
        }}
      />

      <BackToTopButton lang={lang} label={t.global.backToTopLabel} />

      <LightningCursorOverlay />
    </>
  );
}
