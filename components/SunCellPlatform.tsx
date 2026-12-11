'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  AdvancedSolarParams,
  ApplianceCatalogItem,
  AppView,
  BatteryChemistry,
  CartItem,
  FacilityType,
  Language,
  MaintenanceTask,
  PlacedAppliance,
  PurchaseOrder,
  RoiInputs,
  RoomNode,
  ServiceRequest,
  SolarComponent,
  TechnicianProfile,
  ThemeMode,
} from '@/lib/types';
import { DICTIONARY } from '@/lib/i18n';
import {
  COMMERCIAL_PRESET_ROOMS,
  DEFAULT_ADVANCED_PARAMS,
  DEFAULT_MAINTENANCE_TASKS,
  INITIAL_INVENTORY,
  RESIDENTIAL_PRESET_ROOMS,
  TECHNICIANS_DIRECTORY,
} from '@/lib/solar-data';
import {
  calculateRoi,
  calculateSystemSizing,
  solveMckpOptimization,
} from '@/lib/solar-engine';
import AuroraShell from './AuroraShell';
import OverviewView from './OverviewView';
import LoadStudioView from './LoadStudioView';
import OptimizerView from './OptimizerView';
import MarketplaceView from './MarketplaceView';
import MonitorView from './MonitorView';
import SupplierPortalView from './SupplierPortalView';
import RagAssistantDrawer from './RagAssistantDrawer';
import BudgetPreviewModal from './BudgetPreviewModal';
import LightningCursorOverlay from './LightningCursorOverlay';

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
  const [undoStack, setUndoStack] = useState<RoomNode[][]>([]);
  const [redoStack, setRedoStack] = useState<RoomNode[][]>([]);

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

  // Marketplace, Orders, Technicians & Post-Sale State
  const [inventory, setInventory] =
    useState<SolarComponent[]>(INITIAL_INVENTORY);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>(
    DEFAULT_MAINTENANCE_TASKS
  );

  // Hydrate persisted language, theme, orders, requests from localStorage on mount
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
        const savedOrders = localStorage.getItem('suncell_orders');
        if (savedOrders) setOrders(JSON.parse(savedOrders));
        const savedReqs = localStorage.getItem('suncell_requests');
        if (savedReqs) setServiceRequests(JSON.parse(savedReqs));
      } catch {
        // Ignore storage access errors in restricted environments
      }
    });
  }, []);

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

  // Undoable room commit helper
  const commitRooms = (nextRooms: RoomNode[], recordHistory = true) => {
    if (recordHistory) {
      setUndoStack((prev) => [...prev.slice(-19), rooms]);
      setRedoStack([]);
    }
    setRooms(nextRooms);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev, rooms]);
    setUndoStack((prev) => prev.slice(0, -1));
    setRooms(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev, rooms]);
    setRedoStack((prev) => prev.slice(0, -1));
    setRooms(next);
  };

  // Handlers
  const handleChangeFacility = (ft: FacilityType) => {
    setFacilityType(ft);
    if (ft === 'commercial') {
      commitRooms(COMMERCIAL_PRESET_ROOMS);
      setProjectName(
        lang === 'ar' ? 'منظومة متجر تجاري' : 'Commercial Shop Solar'
      );
    } else {
      commitRooms(RESIDENTIAL_PRESET_ROOMS);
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
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, ...patch } : r))
    );
  };

  const handleDeleteRoom = (roomId: string) => {
    commitRooms(rooms.filter((r) => r.id !== roomId));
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

  // Cart & Order Handlers
  const handleAddToCart = (componentId: string, qty = 1) => {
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
        if (!comp) return null;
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

    const totalUsd = lines.reduce(
      (sum, l) => sum + l.unitPriceUsd * l.quantity,
      0
    );

    const newOrder: PurchaseOrder = {
      id: `SC-${Math.floor(10000 + Math.random() * 89999)}`,
      createdAt: new Date().toISOString().slice(0, 10),
      items: lines,
      totalUsd,
      status: 'matched',
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    setCart([]);
    try {
      localStorage.setItem('suncell_orders', JSON.stringify(nextOrders));
    } catch {}
  };

  const handleCreateServiceRequest = (
    tech: TechnicianProfile,
    type: ServiceRequest['type'],
    notes: string
  ) => {
    const newReq: ServiceRequest = {
      id: `SRV-${Math.floor(1000 + Math.random() * 8999)}`,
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
  };

  return (
    <>
      <AuroraShell
        lang={lang}
        theme={theme}
        activeView={activeView}
        t={t}
        onToggleLang={() => setLang((p) => (p === 'en' ? 'ar' : 'en'))}
        onToggleTheme={handleToggleTheme}
        onNavigate={setActiveView}
      >
        {activeView === 'overview' && (
          <OverviewView
            lang={lang}
            t={t}
            sizing={sizing}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'studio' && (
          <LoadStudioView
            lang={lang}
            t={t}
            facilityType={facilityType}
            projectName={projectName}
            rooms={rooms}
            params={params}
            sizing={sizing}
            mckp={mckp}
            roi={roi}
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
            onDeleteRoom={handleDeleteRoom}
            onAddAppliance={handleAddAppliance}
            onUpdateAppliance={handleUpdateAppliance}
            onRemoveAppliance={handleRemoveAppliance}
            onUndo={handleUndo}
            onRedo={handleRedo}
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
              setActiveView('marketplace');
            }}
          />
        )}

        {activeView === 'marketplace' && (
          <MarketplaceView
            lang={lang}
            t={t}
            inventory={inventory}
            technicians={TECHNICIANS_DIRECTORY}
            mckp={mckp}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onLoadMckpBundle={handleLoadMckpBundle}
            onPlaceOrder={handlePlaceOrder}
            onCreateServiceRequest={handleCreateServiceRequest}
          />
        )}

        {activeView === 'monitor' && (
          <MonitorView
            lang={lang}
            t={t}
            sizing={sizing}
            maintenanceTasks={maintenanceTasks}
            orders={orders}
            serviceRequests={serviceRequests}
            onToggleMaintenance={(id) =>
              setMaintenanceTasks((prev) =>
                prev.map((m) =>
                  m.id === id ? { ...m, completed: !m.completed } : m
                )
              )
            }
          />
        )}

        {activeView === 'supplier' && (
          <SupplierPortalView
            lang={lang}
            t={t}
            inventory={inventory}
            orders={orders}
            serviceRequests={serviceRequests}
            onAddInventoryItem={(item) =>
              setInventory((prev) => [item, ...prev])
            }
            onTogglePromo={(id) =>
              setInventory((prev) =>
                prev.map((i) =>
                  i.id === id
                    ? { ...i, promoPercent: i.promoPercent > 0 ? 0 : 10 }
                    : i
                )
              )
            }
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
          setActiveView('optimizer');
        }}
        onMatchMarketplace={() => {
          handleLoadMckpBundle();
          setBudgetModalOpen(false);
          setActiveView('marketplace');
        }}
      />

      <RagAssistantDrawer
        lang={lang}
        t={t}
        sizing={sizing}
        mckp={mckp}
        roofAreaM2={params.roofAreaM2}
      />

      <LightningCursorOverlay />
    </>
  );
}
