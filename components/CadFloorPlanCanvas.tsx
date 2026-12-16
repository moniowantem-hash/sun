'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Magnet,
  Maximize2,
  MousePointer2,
  Redo2,
  RotateCw,
  Ruler,
  SlidersHorizontal,
  SquarePen,
  Terminal,
  Trash2,
  Undo2,
  Unlock,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ApplianceCatalogItem,
  ArchitecturalCatalogItem,
  BalconyNode,
  BalconySurface,
  DoorStyle,
  Language,
  OperatingPeriod,
  PlacedAppliance,
  RailingStyle,
  RoomNode,
  RoomType,
  WallOpening,
  WallSide,
} from '@/lib/types';
import { APPLIANCE_CATALOG, ARCHITECTURAL_CATALOG } from '@/lib/solar-data';
import {
  clampOffsetToWall,
  findNextFreeApplianceSlot,
  findNonOverlappingRoomOrigin,
  getWallLengthM,
  PX_PER_METER,
  snapCursorToNearestWall,
  validateBalconyPlacement,
  validateOpeningPlacement,
  WallSnapResult,
} from '@/lib/architecture-geometry';
import {
  buildRoomFromSmartPreset,
  SmartRoomPreset,
} from '@/lib/room-presets';
import { Translations } from '@/lib/i18n';
import ApplianceIllustration25D, {
  ApplianceDefs,
} from './ApplianceIllustrations25D';
import {
  ArchitecturalDefs,
  ArchitecturalPlacementGhost,
  BalconyNodeSvg,
  WallOpeningNodeSvg,
} from './ArchitecturalElements2D';
import CadContextMenu, { CadContextTarget } from './CadContextMenu';
import {
  CadPresetRoomDropdown,
  CadWorkspaceDropdown,
  WorkspaceOptionItem,
} from './CadToolbarDropdowns';
import MasterPowerDial from './MasterPowerDial';
import QuantityPill from './QuantityPill';
import {
  getCardDealAnimate,
  getCardDealExit,
  getCardDealInitial,
  getHeaderRevealProps,
  STUDIO_EASE_FOLD,
  STUDIO_EASE_OUT,
} from '@/lib/studio-motion';

function createArchElementId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
}

interface CadFloorPlanCanvasProps {
  lang: Language;
  t: Translations;
  rooms: RoomNode[];
  openings: WallOpening[];
  balconies: BalconyNode[];
  masterPower: boolean;
  selectedRoomId: string | null;
  selectedApplianceId: string | null;
  selectedOpeningId: string | null;
  selectedBalconyId: string | null;
  placingArchItem: ArchitecturalCatalogItem | null;
  canUndo: boolean;
  canRedo: boolean;
  zenMode: boolean;
  leftDockExpanded: boolean;
  rightDockExpanded: boolean;
  onToggleMasterPower: () => void;
  onToggleZenMode: () => void;
  onSelectRoom: (roomId: string | null) => void;
  onSelectAppliance: (roomId: string | null, instanceId: string | null) => void;
  onSelectOpening: (openingId: string | null) => void;
  onSelectBalcony: (balconyId: string | null) => void;
  onCancelPlacingArch: () => void;
  onAddRoomWithGeometry: (room: RoomNode) => void;
  onUpdateRoom: (roomId: string, patch: Partial<RoomNode>) => void;
  onCommitRoomPatch: (roomId: string, patch: Partial<RoomNode>) => void;
  onDeleteRoom: (roomId: string) => void;
  onAddApplianceAt: (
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
}

const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.5;
const WALL_CYCLE: WallSide[] = ['top', 'right', 'bottom', 'left'];

type DragAction =
  | { type: 'none' }
  | {
      type: 'pan';
      startScreenX: number;
      startScreenY: number;
      origPanX: number;
      origPanY: number;
    }
  | {
      type: 'move-room';
      roomId: string;
      startXM: number;
      startYM: number;
      origX: number;
      origY: number;
    }
  | {
      type: 'resize-room';
      roomId: string;
      startXM: number;
      startYM: number;
      origW: number;
      origH: number;
    }
  | {
      type: 'move-appliance';
      roomId: string;
      instanceId: string;
    }
  | {
      type: 'move-opening';
      openingId: string;
    }
  | {
      type: 'move-balcony';
      balconyId: string;
    }
  | {
      type: 'resize-balcony';
      balconyId: string;
      startXM: number;
      startYM: number;
      origW: number;
      origD: number;
    }
  | {
      type: 'draw-room';
      startXM: number;
      startYM: number;
      currXM: number;
      currYM: number;
    };

type WorkspacePreset =
  | 'AutoCAD Solar Workspace v2.6'
  | 'PV Schematic & Feeders'
  | 'Architectural CAD Plan';

type LayerKey =
  | 'walls'
  | 'doors'
  | 'windows'
  | 'balconies'
  | 'dimensions'
  | 'feeders'
  | 'appliances'
  | 'grid';

type CadLayerState = Record<LayerKey, { visible: boolean; locked: boolean }>;

const DEFAULT_LAYERS: CadLayerState = {
  walls: { visible: true, locked: false },
  doors: { visible: true, locked: false },
  windows: { visible: true, locked: false },
  balconies: { visible: true, locked: false },
  dimensions: { visible: true, locked: false },
  feeders: { visible: true, locked: false },
  appliances: { visible: true, locked: false },
  grid: { visible: true, locked: false },
};

const PRESET_ROOM_TEMPLATES: {
  labelEn: string;
  labelAr: string;
  roomType: RoomNode['roomType'];
  w: number;
  h: number;
}[] = [
  { labelEn: 'Guest Room', labelAr: 'غرفة ضيوف', roomType: 'bedroom', w: 4.5, h: 4.0 },
  { labelEn: 'Hallway', labelAr: 'الممر الرئيسي', roomType: 'hall', w: 5.0, h: 2.5 },
  { labelEn: 'Home Office', labelAr: 'مكتب منزلي', roomType: 'office', w: 4.0, h: 3.5 },
  { labelEn: 'Storage / Pump', labelAr: 'مستودع / مضخة', roomType: 'shop', w: 3.5, h: 3.0 },
];

const WORKSPACE_OPTIONS: readonly WorkspaceOptionItem[] = [
  {
    value: 'AutoCAD Solar Workspace v2.6',
    label: 'AutoCAD Solar Workspace v2.6',
  },
  {
    value: 'PV Schematic & Feeders',
    label: 'PV Schematic & Feeders',
  },
  {
    value: 'Architectural CAD Plan',
    label: 'Architectural CAD Plan',
  },
  {
    value: 'FIT_RESET',
    label: 'Reset & Fit Extents',
    isReset: true,
  },
];

function getShortCadTag(catalogId: string): string {
  switch (catalogId) {
    case 'smart-tv':
      return 'TV';
    case 'ac-1ton':
    case 'ac-2ton':
      return 'AC';
    case 'fridge':
    case 'display-chiller':
      return 'FRG';
    case 'led-pack':
      return 'LED';
    case 'washer':
      return 'WSH';
    case 'water-pump':
      return 'PMP';
    case 'router-pc':
    case 'router':
      return 'NET';
    case 'water-heater':
      return 'HTR';
    case 'microwave':
      return 'MW';
    case 'ceiling-fan':
      return 'FAN';
    case 'exhaust-fan':
      return 'EXH';
    case 'charging-outlets':
      return 'USB';
    case 'extractor-hood':
      return 'HOD';
    case 'dryer':
      return 'DRY';
    case 'desktop-pc':
      return 'PC';
    case 'monitor':
      return 'MON';
    case 'garage-motor':
      return 'GDR';
    default:
      return 'DEV';
  }
}

export default function CadFloorPlanCanvas({
  lang,
  t,
  rooms,
  openings,
  balconies,
  masterPower,
  selectedRoomId,
  selectedApplianceId,
  selectedOpeningId,
  selectedBalconyId,
  placingArchItem,
  canUndo,
  canRedo,
  zenMode,
  leftDockExpanded,
  rightDockExpanded,
  onToggleMasterPower,
  onToggleZenMode,
  onSelectRoom,
  onSelectAppliance,
  onSelectOpening,
  onSelectBalcony,
  onCancelPlacingArch,
  onAddRoomWithGeometry,
  onUpdateRoom,
  onCommitRoomPatch,
  onDeleteRoom,
  onAddApplianceAt,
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
}: CadFloorPlanCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [tool, setTool] = useState<'select' | 'draw'>('select');
  const [workspacePreset, setWorkspacePreset] = useState<WorkspacePreset>(
    'AutoCAD Solar Workspace v2.6'
  );
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [orthoEnabled, setOrthoEnabled] = useState(true);
  const [polarEnabled, setPolarEnabled] = useState(true);
  const [osnapEnabled, setOsnapEnabled] = useState(true);
  const [is3DGrid, setIs3DGrid] = useState(false);

  const [layers, setLayers] = useState<CadLayerState>(DEFAULT_LAYERS);
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [inspectorMinimized, setInspectorMinimized] = useState(false);

  const [zoom, setZoom] = useState(0.87);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 340, y: 120 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [cursorMeters, setCursorMeters] = useState<{ x: number; y: number }>({
    x: 12.5,
    y: -1.5,
  });
  const [cursorScreen, setCursorScreen] = useState<{
    x: number;
    y: number;
    inside: boolean;
  }>({ x: 0, y: 0, inside: false });

  const [commandLog, setCommandLog] = useState<string>(
    '_SUNCELL_CALC_LOADS ... Ready'
  );
  const [commandInput, setCommandInput] = useState('');
  const [dragAction, setDragAction] = useState<DragAction>({ type: 'none' });
  const [dropHoverRoomId, setDropHoverRoomId] = useState<string | null>(null);
  const [archSnapPreview, setArchSnapPreview] = useState<{
    item: ArchitecturalCatalogItem;
    snap: WallSnapResult;
  } | null>(null);
  const [contextTarget, setContextTarget] = useState<CadContextTarget | null>(null);
  const [allowRoomOverlap, setAllowRoomOverlap] = useState(false);

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const hasAutoFittedRef = useRef(false);
  const prevMasterPowerRef = useRef(masterPower);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStateRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    origZoom: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  useEffect(() => {
    if (prevMasterPowerRef.current !== masterPower) {
      prevMasterPowerRef.current = masterPower;
      queueMicrotask(() => {
        setCommandLog(
          masterPower
            ? '_MASTER_POWER ON -> Sequential bus & load restoration'
            : '_MASTER_POWER OFF -> House loads disconnected (0 W)'
        );
      });
    }
  }, [masterPower]);

  const snapVal = useCallback(
    (v: number) => (snapEnabled ? Math.round(v * 2) / 2 : Number(v.toFixed(2))),
    [snapEnabled]
  );

  const fitFloorPlanToScreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 120 || rect.height < 120) return;

    const minX =
      rooms.length > 0 ? Math.min(...rooms.map((r) => r.xM), 0.2) : 0;
    const minY =
      rooms.length > 0 ? Math.min(...rooms.map((r) => r.yM), 0.2) : 0;
    const maxX =
      rooms.length > 0 ? Math.max(...rooms.map((r) => r.xM + r.widthM), 11.5) : 12;
    const maxY =
      rooms.length > 0 ? Math.max(...rooms.map((r) => r.yM + r.heightM), 9.5) : 9.5;

    const worldW = Math.max(4, maxX - minX) * PX_PER_METER;
    const worldH = Math.max(4, maxY - minY) * PX_PER_METER;

    const isDesktop = rect.width >= 1024;
    // Left dock = Sizing HUD, Right dock = Appliance Palette
    const padLeft = zenMode || !isDesktop ? 48 : leftDockExpanded ? 344 : 84;
    const padRight = zenMode || !isDesktop ? 48 : rightDockExpanded ? 332 : 84;
    const padTop = 76;
    const padBottom = 68;

    const availW = Math.max(220, rect.width - padLeft - padRight);
    const availH = Math.max(220, rect.height - padTop - padBottom);

    const nextZoom = Math.max(
      MIN_ZOOM,
      Math.min(1.25, Number((Math.min(availW / worldW, availH / worldH) * 0.88).toFixed(2)))
    );

    const centerWorldX = (minX + (maxX - minX) / 2) * PX_PER_METER;
    const centerWorldY = (minY + (maxY - minY) / 2) * PX_PER_METER;
    const targetCenterScreenX = padLeft + availW / 2;
    const targetCenterScreenY = padTop + availH / 2;

    setZoom(nextZoom);
    setPan({
      x: Math.round(targetCenterScreenX - centerWorldX * nextZoom),
      y: Math.round(targetCenterScreenY - centerWorldY * nextZoom),
    });
  }, [rooms, zenMode, leftDockExpanded, rightDockExpanded]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (!hasAutoFittedRef.current) {
        hasAutoFittedRef.current = true;
        fitFloorPlanToScreen();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [fitFloorPlanToScreen]);

  // Non-passive mouse wheel zoom-to-cursor
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      const factor = e.deltaY < 0 ? 1.09 : 0.92;
      const prevZoom = zoomRef.current;
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(3)))
      );
      if (nextZoom === prevZoom) return;

      const worldX = (sx - panRef.current.x) / prevZoom;
      const worldY = (sy - panRef.current.y) / prevZoom;

      setZoom(nextZoom);
      setPan({
        x: sx - worldX * nextZoom,
        y: sy - worldY * nextZoom,
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  // Keyboard shortcuts: Space for pan, Tab for Focus Mode, Escape to clear tool
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isTypingTarget(e.target)) {
        e.preventDefault();
        setSpacePressed(true);
      } else if (e.key === 'Tab' && !isTypingTarget(e.target)) {
        e.preventDefault();
        onToggleZenMode();
        setCommandLog('_FOCUSMODE toggled');
      } else if (e.key === 'Escape') {
        setTool('select');
        setLayersMenuOpen(false);
        setArchSnapPreview(null);
        onCancelPlacingArch();
        setCommandLog('_CANCEL *Cancel*');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onToggleZenMode, onCancelPlacingArch]);

  const zoomAtCenter = (factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const prevZoom = zoom;
    const nextZoom = Math.max(
      MIN_ZOOM,
      Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(2)))
    );
    const worldX = (cx - pan.x) / prevZoom;
    const worldY = (cy - pan.y) / prevZoom;
    setZoom(nextZoom);
    setPan({
      x: cx - worldX * nextZoom,
      y: cy - worldY * nextZoom,
    });
    setCommandLog(`_ZOOM ${Math.round(nextZoom * 100)}%`);
  };

  const resetZoom100 = () => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const worldX = (cx - pan.x) / zoom;
    const worldY = (cy - pan.y) / zoom;
    setZoom(1);
    setPan({
      x: cx - worldX,
      y: cy - worldY,
    });
    setCommandLog('_ZOOM 100%');
  };

  const clientToMeters = useCallback(
    (clientX: number, clientY: number, snap = true) => {
      const svg = svgRef.current;
      if (!svg) return { x: 0, y: 0 };
      const rect = svg.getBoundingClientRect();
      const screenX = clientX - rect.left;
      const screenY = clientY - rect.top;
      const xM = (screenX - pan.x) / (zoom * PX_PER_METER);
      const yM = (screenY - pan.y) / (zoom * PX_PER_METER);
      return {
        x: snap ? snapVal(xM) : Number(xM.toFixed(2)),
        y: snap ? snapVal(yM) : Number(yM.toFixed(2)),
      };
    },
    [pan.x, pan.y, snapVal, zoom]
  );

  const handleWorkspaceChange = (preset: string) => {
    if (preset === 'FIT_RESET') {
      setLayers(DEFAULT_LAYERS);
      setWorkspacePreset('AutoCAD Solar Workspace v2.6');
      fitFloorPlanToScreen();
      setCommandLog('_WORKSPACE_RESET ... Fit Extents');
      return;
    }

    const chosen = preset as WorkspacePreset;
    setWorkspacePreset(chosen);
    if (chosen === 'PV Schematic & Feeders') {
      setLayers({
        ...DEFAULT_LAYERS,
        dimensions: { visible: false, locked: false },
        balconies: { visible: true, locked: false },
      });
      setCommandLog('_WORKSPACE PV_SCHEMATIC active');
    } else if (chosen === 'Architectural CAD Plan') {
      setLayers({
        ...DEFAULT_LAYERS,
        feeders: { visible: false, locked: false },
      });
      setCommandLog('_WORKSPACE ARCHITECTURAL_CAD active');
    } else {
      setLayers(DEFAULT_LAYERS);
      setCommandLog('_SUNCELL_CALC_LOADS ... Ready');
    }
  };

  const commitArchPlacement = (
    item: ArchitecturalCatalogItem,
    snap: WallSnapResult
  ): boolean => {
    if (!snap.hasTargetWall || !snap.valid || !snap.roomId || !snap.wall || snap.offsetM === undefined) {
      setCommandLog(
        `_ARCH_WARN ${lang === 'ar' ? snap.reasonAr ?? 'موضع غير صالح' : snap.reasonEn ?? 'Invalid wall placement'}`
      );
      return false;
    }

    if (item.category === 'balcony') {
      const bal: BalconyNode = {
        id: createArchElementId('bal'),
        subtype: item.subtype as BalconyNode['subtype'],
        nameEn: item.nameEn,
        nameAr: item.nameAr,
        roomId: snap.roomId,
        wall: snap.wall,
        offsetM: snap.offsetM,
        widthM: snap.widthM,
        depthM: snap.depthM,
        hasRailing: true,
        railingStyle: item.defaultRailingStyle ?? 'bars',
        surface: item.defaultSurface ?? 'ceramic',
        isCovered: item.isCovered,
        hasColumns: item.hasColumns,
      };
      onAddBalcony(bal);
      setInspectorMinimized(false);
      setCommandLog(`_INSERT_BALCONY ${item.nameEn} (${bal.widthM.toFixed(1)}×${bal.depthM.toFixed(1)}m)`);
      return true;
    }

    const op: WallOpening = {
      id: createArchElementId(item.category),
      kind: item.category === 'door' ? 'door' : 'window',
      subtype: item.subtype as WallOpening['subtype'],
      roomId: snap.roomId,
      wall: snap.wall,
      offsetM: snap.offsetM,
      widthM: snap.widthM,
      heightM: item.defaultHeightM,
      swingDir: item.defaultSwingDir,
      hingeSide: 'left',
      swingAngleDeg: item.defaultSwingAngleDeg,
      doorStyle: item.subtype === 'sliding' ? 'glazed' : item.subtype === 'entrance' ? 'paneled' : 'flush',
      doubleLeaf: item.doubleLeaf,
      sillHeightM: item.defaultSillM,
      panelCount: item.defaultPanelCount,
    };
    onAddOpening(op);
    setInspectorMinimized(false);
    setCommandLog(`_INSERT_${op.kind.toUpperCase()} ${item.nameEn} (${Math.round(op.widthM * 100)}cm)`);
    return true;
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = commandInput.trim().toUpperCase();
    if (!raw) return;

    if (raw === 'FIT' || raw === 'ZE' || raw === 'Z E') {
      fitFloorPlanToScreen();
      setCommandLog('_ZOOM EXTENTS executed');
    } else if (raw === 'ROOM' || raw === 'REC' || raw === 'DRAW') {
      setTool('draw');
      setCommandLog('_RECTANG Specify first corner point');
    } else if (raw === 'SELECT' || raw === 'ESC') {
      setTool('select');
      onCancelPlacingArch();
      setCommandLog('_SELECT Ready');
    } else if (raw === 'FOCUS' || raw === 'ZEN') {
      onToggleZenMode();
      setCommandLog('_FOCUSMODE toggled');
    } else if (raw === 'SNAP') {
      setSnapEnabled((s) => !s);
      setCommandLog(`_SNAP ${!snapEnabled ? 'ON' : 'OFF'}`);
    } else if (raw === 'ORTHO') {
      setOrthoEnabled((o) => !o);
      setCommandLog(`_ORTHO ${!orthoEnabled ? 'ON' : 'OFF'}`);
    } else if (raw === 'GRID') {
      setLayers((l) => ({ ...l, grid: { ...l.grid, visible: !l.grid.visible } }));
      setCommandLog(`_GRID ${!layers.grid.visible ? 'ON' : 'OFF'}`);
    } else if (raw === 'UNDO' && canUndo) {
      onUndo();
      setCommandLog('_U Undo last action');
    } else if (raw === 'REDO' && canRedo) {
      onRedo();
      setCommandLog('_REDO Redo action');
    } else if (raw === '3D') {
      setIs3DGrid((v) => !v);
      setCommandLog(`_3DORBIT_GRID ${!is3DGrid ? 'ON' : 'OFF'}`);
    } else {
      setCommandLog(`Command: ${raw} -> _SUNCELL_CALC_LOADS Ready`);
    }
    setCommandInput('');
  };

  const clearLongPress = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    longPressOriginRef.current = null;
  }, []);

  useEffect(() => clearLongPress, [clearLongPress]);

  const openContextMenuAt = useCallback(
    (clientX: number, clientY: number) => {
      const openId = `ctx-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const rawPt = clientToMeters(clientX, clientY, false);
      const hitRadiusM = 30 / Math.max(0.35, zoom * PX_PER_METER);

      // 1. Check appliances top-down so clicking an appliance icon opens Appliance Menu
      if (layers.appliances.visible) {
        for (let rIdx = rooms.length - 1; rIdx >= 0; rIdx--) {
          const room = rooms[rIdx];
          for (let aIdx = room.appliances.length - 1; aIdx >= 0; aIdx--) {
            const app = room.appliances[aIdx];
            const ax = room.xM + (app.xRel ?? 0.5) * room.widthM;
            const ay = room.yM + (app.yRel ?? 0.5) * room.heightM;
            if (Math.hypot(rawPt.x - ax, rawPt.y - ay) <= hitRadiusM) {
              onSelectRoom(room.id);
              onSelectAppliance(room.id, app.instanceId);
              onSelectOpening(null);
              onSelectBalcony(null);
              setContextTarget({
                kind: 'appliance',
                openId,
                clientX,
                clientY,
                roomId: room.id,
                instanceId: app.instanceId,
              });
              return;
            }
          }
        }
      }

      // 2. Check existing rooms top-down
      for (let rIdx = rooms.length - 1; rIdx >= 0; rIdx--) {
        const room = rooms[rIdx];
        if (
          rawPt.x >= room.xM &&
          rawPt.x <= room.xM + room.widthM &&
          rawPt.y >= room.yM &&
          rawPt.y <= room.yM + room.heightM
        ) {
          onSelectRoom(room.id);
          onSelectAppliance(room.id, null);
          onSelectOpening(null);
          onSelectBalcony(null);
          setContextTarget({
            kind: 'room',
            openId,
            clientX,
            clientY,
            roomId: room.id,
          });
          return;
        }
      }

      // 3. Empty engineering grid -> Add Room & Presets menu
      const snappedPt = clientToMeters(clientX, clientY, snapEnabled);
      setContextTarget({
        kind: 'grid',
        openId,
        clientX,
        clientY,
        worldXM: snappedPt.x,
        worldYM: snappedPt.y,
      });
    },
    [
      clientToMeters,
      layers.appliances.visible,
      onSelectAppliance,
      onSelectBalcony,
      onSelectOpening,
      onSelectRoom,
      rooms,
      snapEnabled,
      zoom,
    ]
  );

  const handleSelectPresetRoom = (
    preset: SmartRoomPreset,
    worldXM: number,
    worldYM: number
  ) => {
    const origin = findNonOverlappingRoomOrigin({
      targetXM: worldXM,
      targetYM: worldYM,
      widthM: preset.widthM,
      heightM: preset.heightM,
      existingRooms: rooms,
      snapStepM: snapEnabled ? 0.5 : 0.1,
      allowOverlap: allowRoomOverlap,
    });
    const newRoom = buildRoomFromSmartPreset(preset, origin, rooms);
    onAddRoomWithGeometry(newRoom);
    setTool('select');
    setInspectorMinimized(false);
    setCommandLog(
      `_SMART_ROOM ${preset.nameEn} (${newRoom.widthM}×${newRoom.heightM}m · ${newRoom.appliances.length} loads${
        origin.shifted ? ' · auto-spaced' : ''
      })`
    );
  };

  const handleDuplicateRoom = (roomId: string) => {
    const src = rooms.find((r) => r.id === roomId);
    if (!src) return;
    const origin = findNonOverlappingRoomOrigin({
      targetXM: src.xM + src.widthM + 0.5,
      targetYM: src.yM,
      widthM: src.widthM,
      heightM: src.heightM,
      existingRooms: rooms,
      snapStepM: snapEnabled ? 0.5 : 0.1,
      allowOverlap: false,
    });
    const stamp = Date.now().toString(36);
    const clonedRoom: RoomNode = {
      ...src,
      id: `room-dup-${stamp}`,
      nameEn: `${src.nameEn} Copy`,
      nameAr: `${src.nameAr} (نسخة)`,
      xM: origin.xM,
      yM: origin.yM,
      appliances: src.appliances.map((app, i) => ({
        ...app,
        instanceId: `inst-dup-${stamp}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      })),
    };
    onAddRoomWithGeometry(clonedRoom);
    setInspectorMinimized(false);
    setCommandLog(`_COPY_ROOM ${src.nameEn} -> ${origin.xM.toFixed(1)}m, ${origin.yM.toFixed(1)}m`);
  };

  const handlePointerDownCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button === 2) return;
    setContextTarget(null);
    setLayersMenuOpen(false);
    const svg = svgRef.current;
    const rect = svg?.getBoundingClientRect();
    const sx = rect ? e.clientX - rect.left : e.clientX;
    const sy = rect ? e.clientY - rect.top : e.clientY;

    if (e.button === 1 || spacePressed) {
      e.preventDefault();
      setDragAction({
        type: 'pan',
        startScreenX: sx,
        startScreenY: sy,
        origPanX: pan.x,
        origPanY: pan.y,
      });
      setCommandLog('_PAN Dragging viewport...');
      return;
    }

    if (placingArchItem) {
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: placingArchItem,
        rooms,
        openings,
        balconies,
        snapEnabled,
      });
      const ok = commitArchPlacement(placingArchItem, snap);
      if (ok && !e.shiftKey) {
        onCancelPlacingArch();
        setArchSnapPreview(null);
      }
      return;
    }

    const pt = clientToMeters(e.clientX, e.clientY);
    if (tool === 'draw') {
      setDragAction({
        type: 'draw-room',
        startXM: pt.x,
        startYM: pt.y,
        currXM: pt.x,
        currYM: pt.y,
      });
      setCommandLog(`_RECTANG First corner: ${pt.x.toFixed(1)}m, ${pt.y.toFixed(1)}m`);
    } else {
      onSelectAppliance(null, null);
      onSelectOpening(null);
      onSelectBalcony(null);
      onSelectRoom(null);
      setDragAction({
        type: 'pan',
        startScreenX: sx,
        startScreenY: sy,
        origPanX: pan.x,
        origPanY: pan.y,
      });
    }
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const rect = svg?.getBoundingClientRect();
    if (rect) {
      setCursorScreen({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        inside: true,
      });
    }

    const pt = clientToMeters(e.clientX, e.clientY);
    setCursorMeters(pt);

    if (placingArchItem && dragAction.type === 'none') {
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: placingArchItem,
        rooms,
        openings,
        balconies,
        snapEnabled,
      });
      setArchSnapPreview({ item: placingArchItem, snap });
      return;
    }

    if (dragAction.type === 'none') return;

    if (dragAction.type === 'pan') {
      const sx = rect ? e.clientX - rect.left : e.clientX;
      const sy = rect ? e.clientY - rect.top : e.clientY;
      setPan({
        x: dragAction.origPanX + (sx - dragAction.startScreenX),
        y: dragAction.origPanY + (sy - dragAction.startScreenY),
      });
      return;
    }

    if (dragAction.type === 'draw-room') {
      setDragAction({ ...dragAction, currXM: pt.x, currYM: pt.y });
      return;
    }

    if (dragAction.type === 'move-room') {
      if (layers.walls.locked) return;
      const room = rooms.find((r) => r.id === dragAction.roomId);
      if (!room) return;
      let dx = pt.x - dragAction.startXM;
      let dy = pt.y - dragAction.startYM;
      if (orthoEnabled && !e.shiftKey) {
        if (Math.abs(dx) >= Math.abs(dy)) dy = 0;
        else dx = 0;
      }
      let nextX = snapVal(dragAction.origX + dx);
      let nextY = snapVal(dragAction.origY + dy);
      if (osnapEnabled) {
        for (const other of rooms) {
          if (other.id === room.id) continue;
          if (Math.abs(nextX - (other.xM + other.widthM)) < 0.35) {
            nextX = other.xM + other.widthM;
          }
          if (Math.abs(nextY - (other.yM + other.heightM)) < 0.35) {
            nextY = other.yM + other.heightM;
          }
        }
      }
      onUpdateRoom(room.id, { xM: nextX, yM: nextY });
      return;
    }

    if (dragAction.type === 'resize-room') {
      if (layers.walls.locked) return;
      const room = rooms.find((r) => r.id === dragAction.roomId);
      if (!room) return;
      const dx = pt.x - dragAction.startXM;
      const dy = pt.y - dragAction.startYM;
      const nextW = Math.max(2.5, Math.min(18, snapVal(dragAction.origW + dx)));
      const nextH = Math.max(2.5, Math.min(14, snapVal(dragAction.origH + dy)));
      onUpdateRoom(room.id, { widthM: nextW, heightM: nextH });
      return;
    }

    if (dragAction.type === 'move-appliance') {
      if (layers.appliances.locked) return;
      const room = rooms.find((r) => r.id === dragAction.roomId);
      if (!room) return;
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const xRel = Math.max(
        0.12,
        Math.min(0.88, (rawPt.x - room.xM) / Math.max(1, room.widthM))
      );
      const yRel = Math.max(
        0.16,
        Math.min(0.86, (rawPt.y - room.yM) / Math.max(1, room.heightM))
      );
      onUpdateAppliance(room.id, dragAction.instanceId, {
        xRel: Number(xRel.toFixed(2)),
        yRel: Number(yRel.toFixed(2)),
      });
      return;
    }

    if (dragAction.type === 'move-opening') {
      const op = openings.find((o) => o.id === dragAction.openingId);
      if (!op) return;
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: { category: op.kind, defaultWidthM: op.widthM },
        rooms,
        openings,
        balconies,
        snapEnabled,
        preferredWidthM: op.widthM,
        excludeId: op.id,
        maxSnapDistM: 2.2,
      });
      if (snap.hasTargetWall && snap.valid && snap.roomId && snap.wall && snap.offsetM !== undefined) {
        onUpdateOpening(op.id, {
          roomId: snap.roomId,
          wall: snap.wall,
          offsetM: snap.offsetM,
        });
      }
      return;
    }

    if (dragAction.type === 'move-balcony') {
      if (layers.balconies.locked) return;
      const bal = balconies.find((b) => b.id === dragAction.balconyId);
      if (!bal) return;
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: {
          category: 'balcony',
          defaultWidthM: bal.widthM,
          defaultDepthM: bal.depthM,
        },
        rooms,
        openings,
        balconies,
        snapEnabled,
        preferredWidthM: bal.widthM,
        preferredDepthM: bal.depthM,
        excludeId: bal.id,
        maxSnapDistM: 2.8,
      });
      if (snap.hasTargetWall && snap.valid && snap.roomId && snap.wall && snap.offsetM !== undefined) {
        onUpdateBalcony(bal.id, {
          roomId: snap.roomId,
          wall: snap.wall,
          offsetM: snap.offsetM,
        });
      }
      return;
    }

    if (dragAction.type === 'resize-balcony') {
      if (layers.balconies.locked) return;
      const bal = balconies.find((b) => b.id === dragAction.balconyId);
      const host = bal ? rooms.find((r) => r.id === bal.roomId) : undefined;
      if (!bal || !host) return;
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const dx = rawPt.x - dragAction.startXM;
      const dy = rawPt.y - dragAction.startYM;
      const isHoriz = bal.wall === 'top' || bal.wall === 'bottom';
      const rawW = isHoriz ? dragAction.origW + dx : dragAction.origW + dy;
      const rawD =
        bal.wall === 'top'
          ? dragAction.origD - dy
          : bal.wall === 'bottom'
          ? dragAction.origD + dy
          : bal.wall === 'left'
          ? dragAction.origD - dx
          : dragAction.origD + dx;
      const wallLen = getWallLengthM(host, bal.wall);
      const nextW = Math.max(1.4, Math.min(wallLen - 0.1, Number((Math.round(rawW * 4) / 4).toFixed(2))));
      const nextD = Math.max(0.9, Math.min(4.5, Number((Math.round(rawD * 4) / 4).toFixed(2))));
      const safeOffset = clampOffsetToWall(bal.offsetM, nextW, wallLen);
      const check = validateBalconyPlacement({
        room: host,
        wall: bal.wall,
        offsetM: safeOffset,
        widthM: nextW,
        depthM: nextD,
        allRooms: rooms,
        balconies,
        excludeId: bal.id,
      });
      if (check.valid) {
        onUpdateBalcony(bal.id, {
          widthM: nextW,
          depthM: nextD,
          offsetM: safeOffset,
        });
      }
    }
  };

  const handlePointerUpCanvas = () => {
    if (dragAction.type === 'draw-room') {
      const xM = Math.min(dragAction.startXM, dragAction.currXM);
      const yM = Math.min(dragAction.startYM, dragAction.currYM);
      const widthM = Math.max(2.5, Math.abs(dragAction.currXM - dragAction.startXM));
      const heightM = Math.max(2.5, Math.abs(dragAction.currYM - dragAction.startYM));

      if (Math.abs(dragAction.currXM - dragAction.startXM) >= 1.0) {
        const idx = rooms.length + 1;
        onAddRoomWithGeometry({
          id: `room-${Date.now()}`,
          nameEn: `Room ${idx}`,
          nameAr: `غرفة ${idx}`,
          roomType: 'living',
          xM,
          yM,
          widthM,
          heightM,
          doorWall: 'bottom',
          appliances: [],
        });
        setTool('select');
        setInspectorMinimized(false);
        setCommandLog(`_RECTANG Created Room (${widthM.toFixed(1)}m × ${heightM.toFixed(1)}m)`);
      }
    } else if (dragAction.type === 'move-room' || dragAction.type === 'resize-room') {
      setCommandLog('_SUNCELL_CALC_LOADS ... Geometry updated');
    }
    setDragAction({ type: 'none' });
  };

  const handleTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    clearLongPress();
    if (e.touches.length === 1) {
      const t0 = e.touches[0];
      const cx = t0.clientX;
      const cy = t0.clientY;
      longPressOriginRef.current = { x: cx, y: cy };
      longPressTimerRef.current = window.setTimeout(() => {
        setDragAction({ type: 'none' });
        openContextMenuAt(cx, cy);
        longPressTimerRef.current = null;
      }, 520);
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = (t1.clientX + t2.clientX) / 2 - (rect?.left ?? 0);
      const midY = (t1.clientY + t2.clientY) / 2 - (rect?.top ?? 0);
      pinchStateRef.current = {
        dist,
        midX,
        midY,
        origZoom: zoom,
        origPanX: pan.x,
        origPanY: pan.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length === 1 && longPressOriginRef.current) {
      const t0 = e.touches[0];
      const moved = Math.hypot(
        t0.clientX - longPressOriginRef.current.x,
        t0.clientY - longPressOriginRef.current.y
      );
      if (moved > 10) {
        clearLongPress();
      }
    } else {
      clearLongPress();
    }

    if (e.touches.length === 2 && pinchStateRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = (t1.clientX + t2.clientX) / 2 - (rect?.left ?? 0);
      const midY = (t1.clientY + t2.clientY) / 2 - (rect?.top ?? 0);
      const ps = pinchStateRef.current;
      const ratio = dist / Math.max(10, ps.dist);
      const nextZoom = Math.max(
        MIN_ZOOM,
        Math.min(MAX_ZOOM, Number((ps.origZoom * ratio).toFixed(2)))
      );
      const worldX = (ps.midX - ps.origPanX) / ps.origZoom;
      const worldY = (ps.midY - ps.origPanY) / ps.origZoom;
      setZoom(nextZoom);
      setPan({
        x: midX - worldX * nextZoom,
        y: midY - worldY * nextZoom,
      });
    }
  };

  const handleTouchEnd = () => {
    clearLongPress();
    pinchStateRef.current = null;
  };

  const handleDropOnCanvas = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    setDropHoverRoomId(null);
    setArchSnapPreview(null);

    const archId = e.dataTransfer.getData('application/suncell-arch');
    if (archId) {
      const archItem = ARCHITECTURAL_CATALOG.find((i) => i.id === archId);
      onCancelPlacingArch();
      if (!archItem) return;
      const rawPt = clientToMeters(e.clientX, e.clientY, false);
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: archItem,
        rooms,
        openings,
        balconies,
        snapEnabled,
      });
      commitArchPlacement(archItem, snap);
      return;
    }

    const catalogId = e.dataTransfer.getData('application/suncell-appliance');
    const item = APPLIANCE_CATALOG.find((a) => a.id === catalogId);
    if (!item) return;

    const pt = clientToMeters(e.clientX, e.clientY, false);
    const targetRoom =
      rooms.find(
        (r) =>
          pt.x >= r.xM &&
          pt.x <= r.xM + r.widthM &&
          pt.y >= r.yM &&
          pt.y <= r.yM + r.heightM
      ) ??
      rooms.find((r) => r.id === selectedRoomId) ??
      rooms[0];

    if (!targetRoom) return;

    const xRel = Math.max(
      0.15,
      Math.min(0.85, (pt.x - targetRoom.xM) / Math.max(1, targetRoom.widthM))
    );
    const yRel = Math.max(
      0.18,
      Math.min(0.84, (pt.y - targetRoom.yM) / Math.max(1, targetRoom.heightM))
    );

    onSelectRoom(targetRoom.id);
    onAddApplianceAt(targetRoom.id, item, xRel, yRel);
    setInspectorMinimized(false);
    setCommandLog(
      `_INSERT ${item.nameEn} (${item.runWatts}W) -> ${
        lang === 'ar' ? targetRoom.nameAr : targetRoom.nameEn
      }`
    );
  };

  const handleDragOverCanvas = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    const rawPt = clientToMeters(e.clientX, e.clientY, false);
    if (placingArchItem) {
      const snap = snapCursorToNearestWall({
        xM: rawPt.x,
        yM: rawPt.y,
        item: placingArchItem,
        rooms,
        openings,
        balconies,
        snapEnabled,
      });
      setArchSnapPreview({ item: placingArchItem, snap });
      setDropHoverRoomId(null);
      return;
    }

    const hovered = rooms.find(
      (r) =>
        rawPt.x >= r.xM &&
        rawPt.x <= r.xM + r.widthM &&
        rawPt.y >= r.yM &&
        rawPt.y <= r.yM + r.heightM
    );
    setDropHoverRoomId(hovered?.id ?? null);
  };

  const handleAddPresetRoom = (tplIdx: number) => {
    const tpl = PRESET_ROOM_TEMPLATES[tplIdx];
    if (!tpl) return;
    const offset = (rooms.length % 4) * 0.8;
    onAddRoomWithGeometry({
      id: `room-${Date.now()}`,
      nameEn: tpl.labelEn,
      nameAr: tpl.labelAr,
      roomType: tpl.roomType,
      xM: 6.5 + offset,
      yM: 5.5 + (offset % 1.5),
      widthM: tpl.w,
      heightM: tpl.h,
      doorWall: 'left',
      appliances: [],
    });
    setInspectorMinimized(false);
    setCommandLog(`_INSERT_ROOM ${tpl.labelEn} (${tpl.w}×${tpl.h}m)`);
  };

  const activeRoom = selectedRoomId
    ? rooms.find((r) => r.id === selectedRoomId) ?? null
    : null;
  const activeAppliance =
    activeRoom && selectedApplianceId
      ? activeRoom.appliances.find((a) => a.instanceId === selectedApplianceId) ??
        null
      : null;
  const activeOpening = selectedOpeningId
    ? openings.find((o) => o.id === selectedOpeningId) ?? null
    : null;
  const activeBalcony = selectedBalconyId
    ? balconies.find((b) => b.id === selectedBalconyId) ?? null
    : null;

  const cycleOpeningWall = (op: WallOpening) => {
    const host = rooms.find((r) => r.id === op.roomId);
    if (!host) return;
    const idx = WALL_CYCLE.indexOf(op.wall);
    for (let step = 1; step <= 4; step++) {
      const nextWall = WALL_CYCLE[(idx + step) % 4];
      const len = getWallLengthM(host, nextWall);
      const nextWidth = Math.min(op.widthM, Math.max(0.6, len - 0.1));
      const nextOffset = clampOffsetToWall(len / 2, nextWidth, len);
      const check = validateOpeningPlacement({
        room: host,
        wall: nextWall,
        offsetM: nextOffset,
        widthM: nextWidth,
        openings,
        excludeId: op.id,
      });
      if (check.valid) {
        onUpdateOpening(op.id, {
          wall: nextWall,
          offsetM: nextOffset,
          widthM: Number(nextWidth.toFixed(2)),
        });
        return;
      }
    }
  };

  const cycleBalconyWall = (bal: BalconyNode) => {
    const host = rooms.find((r) => r.id === bal.roomId);
    if (!host) return;
    const idx = WALL_CYCLE.indexOf(bal.wall);
    for (let step = 1; step <= 4; step++) {
      const nextWall = WALL_CYCLE[(idx + step) % 4];
      const len = getWallLengthM(host, nextWall);
      const nextWidth = Math.min(bal.widthM, Math.max(1.2, len - 0.1));
      const nextOffset = clampOffsetToWall(len / 2, nextWidth, len);
      const check = validateBalconyPlacement({
        room: host,
        wall: nextWall,
        offsetM: nextOffset,
        widthM: nextWidth,
        depthM: bal.depthM,
        allRooms: rooms,
        balconies,
        excludeId: bal.id,
      });
      if (check.valid) {
        onUpdateBalcony(bal.id, {
          wall: nextWall,
          offsetM: nextOffset,
          widthM: Number(nextWidth.toFixed(2)),
        });
        return;
      }
    }
  };

  const applyPeriodPreset = (
    roomId: string,
    app: PlacedAppliance,
    period: OperatingPeriod
  ) => {
    if (period === 'day') {
      onUpdateAppliance(roomId, app.instanceId, {
        period,
        dayHours: 6,
        nightHours: 0,
      });
    } else if (period === 'night') {
      onUpdateAppliance(roomId, app.instanceId, {
        period,
        dayHours: 0,
        nightHours: 5,
      });
    } else if (period === 'continuous') {
      onUpdateAppliance(roomId, app.instanceId, {
        period,
        dayHours: 12,
        nightHours: 12,
      });
    } else {
      onUpdateAppliance(roomId, app.instanceId, { period });
    }
  };

  const cursorClass = spacePressed
    ? dragAction.type === 'pan'
      ? 'cursor-grabbing'
      : 'cursor-grab'
    : tool === 'draw'
    ? 'cursor-crosshair'
    : dragAction.type === 'pan'
    ? 'cursor-grabbing'
    : 'cursor-default';

  const statusChips = [
    {
      id: 'SNAP',
      active: snapEnabled,
      onClick: () => {
        setSnapEnabled((s) => !s);
        setCommandLog(`_SNAP ${!snapEnabled ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: 'GRID',
      active: layers.grid.visible,
      onClick: () => {
        setLayers((l) => ({ ...l, grid: { ...l.grid, visible: !l.grid.visible } }));
        setCommandLog(`_GRID ${!layers.grid.visible ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: 'ORTHO',
      active: orthoEnabled,
      onClick: () => {
        setOrthoEnabled((o) => !o);
        setCommandLog(`_ORTHO ${!orthoEnabled ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: 'POLAR',
      active: polarEnabled,
      onClick: () => {
        setPolarEnabled((p) => !p);
        setCommandLog(`_POLAR ${!polarEnabled ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: 'OSNAP',
      active: osnapEnabled,
      onClick: () => {
        setOsnapEnabled((o) => !o);
        setCommandLog(`_OSNAP ${!osnapEnabled ? 'ON' : 'OFF'}`);
      },
    },
    {
      id: '3D',
      active: is3DGrid,
      onClick: () => {
        setIs3DGrid((v) => !v);
        setCommandLog(`_3D_GRID ${!is3DGrid ? 'ON' : 'OFF'}`);
      },
    },
  ];

  return (
    <div
      ref={containerRef}
      dir="ltr"
      className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[var(--cad-canvas-from)] to-[var(--cad-canvas-to)] select-none"
    >
      {/* 1. INFINITE SUNCELL NAVY AUTOCAD DRAFTING SVG WORKSPACE */}
      <svg
        ref={svgRef}
        tabIndex={0}
        aria-label={t.studio.cadWorkspaceTitle}
        className={`w-full h-full block touch-none focus:outline-none ${cursorClass}`}
        onContextMenu={(e) => {
          e.preventDefault();
          openContextMenuAt(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
            e.preventDefault();
            const rect = svgRef.current?.getBoundingClientRect();
            if (!rect) return;
            const cx = cursorScreen.inside
              ? rect.left + cursorScreen.x
              : rect.left + rect.width / 2;
            const cy = cursorScreen.inside
              ? rect.top + cursorScreen.y
              : rect.top + rect.height / 2;
            openContextMenuAt(cx, cy);
          }
        }}
        onPointerDown={handlePointerDownCanvas}
        onPointerMove={handlePointerMoveCanvas}
        onPointerUp={handlePointerUpCanvas}
        onPointerLeave={() => {
          setCursorScreen((c) => ({ ...c, inside: false }));
          handlePointerUpCanvas();
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onDragOver={handleDragOverCanvas}
        onDragLeave={() => {
          setDropHoverRoomId(null);
          setArchSnapPreview(null);
        }}
        onDrop={handleDropOnCanvas}
      >
        <defs>
          {/* 0.5m Minor Dotted & Crosshair Subdivision */}
          <pattern
            id="cadDarkMinor"
            width={PX_PER_METER * 0.5}
            height={PX_PER_METER * 0.5}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${PX_PER_METER * 0.5} 0 L 0 0 0 ${PX_PER_METER * 0.5}`}
              fill="none"
              stroke="var(--cad-grid-line)"
              style={{ strokeOpacity: 'var(--cad-grid-minor-opacity)' }}
              strokeWidth={0.75}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={0}
              cy={0}
              r={0.95}
              fill="var(--cad-grid-line)"
              style={{ fillOpacity: 'var(--cad-grid-minor-dot-opacity)' }}
            />
          </pattern>

          {/* 1.0m Major Matrix Grid */}
          <pattern
            id="cadDarkMajor"
            width={PX_PER_METER}
            height={PX_PER_METER}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
          >
            <rect
              width={PX_PER_METER}
              height={PX_PER_METER}
              fill="url(#cadDarkMinor)"
            />
            <path
              d={`M ${PX_PER_METER} 0 L 0 0 0 ${PX_PER_METER}`}
              fill="none"
              stroke="var(--cad-grid-line)"
              style={{ strokeOpacity: 'var(--cad-grid-major-opacity)' }}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M -3 0 L 3 0 M 0 -3 L 0 3"
              stroke="var(--cad-grid-line)"
              style={{ strokeOpacity: 'var(--cad-grid-tick-opacity)' }}
              strokeWidth={1.05}
              vectorEffect="non-scaling-stroke"
            />
          </pattern>

          <ApplianceDefs />
        </defs>
        <ArchitecturalDefs />

        {/* Infinite Grid Plane */}
        {layers.grid.visible && (
          <rect width="100%" height="100%" fill="url(#cadDarkMajor)" />
        )}

        {/* World Space Transform Layer */}
        <g
          transform={
            is3DGrid
              ? `translate(${pan.x}, ${pan.y}) scale(${zoom}) skewX(-8) scale(1, 0.92)`
              : `translate(${pan.x}, ${pan.y}) scale(${zoom})`
          }
        >
          {/* Origin Axis Hairlines */}
          <g pointerEvents="none" opacity={0.62}>
            <line
              x1={-40}
              y1={0}
              x2={40}
              y2={0}
              stroke="var(--cad-axis-x)"
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={0}
              y1={-40}
              x2={0}
              y2={40}
              stroke="var(--cad-axis-y)"
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={6}
              y={-6}
              className="fill-[var(--cad-ucs-label)] text-[9px] font-mono-num font-semibold"
            >
              UCS (0,0)
            </text>
          </g>

          {/* Corridor / PVDB Architectural Service Zone ("الممر / PVDB" & "4.8m") */}
          <g>
            <rect
              x={6.5 * PX_PER_METER}
              y={5.5 * PX_PER_METER}
              width={4.8 * PX_PER_METER}
              height={2.3 * PX_PER_METER}
              fill="var(--cad-corridor-fill)"
              stroke="var(--cad-corridor-stroke)"
              strokeOpacity={0.55}
              strokeWidth={1.4}
              strokeDasharray="6 4"
            />
            <text
              x={8.9 * PX_PER_METER}
              y={6.2 * PX_PER_METER}
              textAnchor="middle"
              direction={lang === 'ar' ? 'rtl' : 'ltr'}
              className="fill-[var(--cad-corridor-text)] text-[12px] font-bold"
            >
              {t.studio.cadCorridorPvdb}
            </text>

            {/* PVDB Distribution Panel Block inside Corridor */}
            <g
              transform={`translate(${8.9 * PX_PER_METER}, ${6.9 * PX_PER_METER})`}
              className="transition-opacity duration-500"
              style={{ opacity: masterPower ? 1 : 0.72 }}
            >
              <rect
                x={-36}
                y={-15}
                width={72}
                height={30}
                rx={3}
                fill={masterPower ? 'var(--cad-pvdb-bg)' : '#1E293B'}
                stroke={masterPower ? 'var(--cad-pvdb-stroke)' : '#64748B'}
                strokeWidth={1.6}
                strokeDasharray={masterPower ? undefined : '4 3'}
                style={{ transition: 'fill 400ms ease, stroke 400ms ease' }}
              />
              <line
                x1={-28}
                y1={-7}
                x2={20}
                y2={-7}
                stroke={masterPower ? '#38BDF8' : '#475569'}
                strokeWidth={1.1}
                strokeOpacity={masterPower ? 0.8 : 0.45}
                style={{ transition: 'stroke 400ms ease, stroke-opacity 400ms ease' }}
              />
              <circle
                cx={27}
                cy={-7}
                r={2.5}
                fill={masterPower ? '#D4F128' : '#475569'}
                style={{ transition: 'fill 350ms ease' }}
              />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                className={`text-[10px] font-bold font-mono-num transition-colors duration-300 ${
                  masterPower ? 'fill-[#D4F128]' : 'fill-slate-400'
                }`}
              >
                {masterPower ? 'PVDB · 48V' : 'PVDB · OFF'}
              </text>
            </g>

            {/* 4.8m Dimension Span for Corridor / PVDB */}
            {layers.dimensions.visible && (
              <g pointerEvents="none">
                <line
                  x1={6.5 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 4}
                  x2={6.5 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 22}
                  stroke="var(--cad-dim-v)"
                  strokeOpacity={0.62}
                  strokeWidth={1}
                />
                <line
                  x1={11.3 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 4}
                  x2={11.3 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 22}
                  stroke="var(--cad-dim-v)"
                  strokeOpacity={0.62}
                  strokeWidth={1}
                />
                <line
                  x1={6.5 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 15}
                  x2={11.3 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 15}
                  stroke="var(--cad-dim-v)"
                  strokeWidth={1.25}
                />
                {/* 45-degree architectural ticks */}
                <line
                  x1={6.5 * PX_PER_METER - 4}
                  y1={7.8 * PX_PER_METER + 19}
                  x2={6.5 * PX_PER_METER + 4}
                  y2={7.8 * PX_PER_METER + 11}
                  stroke="var(--cad-dim-v)"
                  strokeWidth={1.5}
                />
                <line
                  x1={11.3 * PX_PER_METER - 4}
                  y1={7.8 * PX_PER_METER + 19}
                  x2={11.3 * PX_PER_METER + 4}
                  y2={7.8 * PX_PER_METER + 11}
                  stroke="var(--cad-dim-v)"
                  strokeWidth={1.5}
                />
                <rect
                  x={8.9 * PX_PER_METER - 22}
                  y={7.8 * PX_PER_METER + 7}
                  width={44}
                  height={16}
                  rx={2}
                  fill="var(--cad-dim-label-bg)"
                />
                <text
                  x={8.9 * PX_PER_METER}
                  y={7.8 * PX_PER_METER + 19}
                  textAnchor="middle"
                  className="fill-[var(--cad-dim-v)] text-[11px] font-mono-num font-semibold"
                >
                  4.8m
                </text>
              </g>
            )}
          </g>

          {/* Dashed Orthogonal Feeder Lines from PVDB to Rooms */}
          {layers.feeders.visible &&
            rooms.map((room) => {
              const cx = (room.xM + room.widthM / 2) * PX_PER_METER;
              const cy = (room.yM + room.heightM / 2) * PX_PER_METER;
              const pvX = 8.9 * PX_PER_METER;
              const pvY = 6.9 * PX_PER_METER;
              return (
                <g key={`feeder-${room.id}`} pointerEvents="none">
                  <path
                    d={`M ${pvX} ${pvY} L ${pvX} ${cy} L ${cx} ${cy}`}
                    fill="none"
                    stroke={masterPower ? 'var(--cad-feeder-stroke)' : '#64748B'}
                    strokeWidth={masterPower ? 1.45 : 1.15}
                    strokeDasharray={masterPower ? '8 4' : '4 6'}
                    strokeOpacity={masterPower ? 0.68 : 0.24}
                    className={`cad-feeder-line ${
                      masterPower ? 'cad-feeder-line--on' : 'cad-feeder-line--off'
                    }`}
                  />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={masterPower ? 2.8 : 2.1}
                    fill={masterPower ? '#D4F128' : '#475569'}
                    fillOpacity={masterPower ? 0.85 : 0.45}
                    style={{ transition: 'fill 420ms ease, fill-opacity 420ms ease' }}
                  />
                </g>
              );
            })}

          {/* Exterior Balconies & Verandas Layer */}
          {layers.balconies.visible &&
            balconies.map((bal) => {
              const hostRoom = rooms.find((r) => r.id === bal.roomId);
              if (!hostRoom) return null;
              return (
                <BalconyNodeSvg
                  key={bal.id}
                  balcony={bal}
                  room={hostRoom}
                  isSelected={selectedBalconyId === bal.id}
                  locked={layers.balconies.locked}
                  showDimensions={layers.dimensions.visible}
                  onSelect={(e) => {
                    if (e.button === 2 || spacePressed || e.button === 1 || tool !== 'select') return;
                    e.stopPropagation();
                    onSelectRoom(hostRoom.id);
                    onSelectBalcony(bal.id);
                    setInspectorMinimized(false);
                    if (!layers.balconies.locked) {
                      setDragAction({ type: 'move-balcony', balconyId: bal.id });
                    }
                    setCommandLog(`_SELECT_BALCONY ${bal.nameEn}`);
                  }}
                  onStartResize={(e) => {
                    if (layers.balconies.locked) return;
                    const pt = clientToMeters(e.clientX, e.clientY, false);
                    setDragAction({
                      type: 'resize-balcony',
                      balconyId: bal.id,
                      startXM: pt.x,
                      startYM: pt.y,
                      origW: bal.widthM,
                      origD: bal.depthM,
                    });
                  }}
                />
              );
            })}

          {/* Architectural Rooms Layer */}
          {rooms.map((room, roomIdx) => {
            const rx = room.xM * PX_PER_METER;
            const ry = room.yM * PX_PER_METER;
            const rw = room.widthM * PX_PER_METER;
            const rh = room.heightM * PX_PER_METER;
            const isSelected = activeRoom?.id === room.id;
            const isDropTarget = dropHoverRoomId === room.id;
            const roomWh = room.appliances.reduce(
              (sum, a) =>
                sum + a.runWatts * a.quantity * (a.dayHours + a.nightHours),
              0
            );
            const activeRoomWh = masterPower ? roomWh : 0;
            const deviceSuffix =
              lang === 'ar' && room.appliances.length >= 3 ? ' أجهزة' : '';
            const badgeText = `${(activeRoomWh / 1000).toFixed(2)} kWh - ${
              room.appliances.length
            }${deviceSuffix}`;

            return (
              <g key={room.id}>
                {/* Room Fill */}
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  fill={
                    isDropTarget
                      ? 'rgba(255, 34, 76, 0.2)'
                      : isSelected
                      ? 'var(--cad-room-fill-selected)'
                      : 'var(--cad-room-fill)'
                  }
                  stroke={
                    isDropTarget
                      ? '#FF224C'
                      : isSelected
                      ? 'var(--cad-wall-selected)'
                      : layers.walls.visible
                      ? 'var(--cad-wall-stroke)'
                      : 'transparent'
                  }
                  strokeWidth={isSelected ? 2.6 : 2}
                  className={layers.walls.locked ? 'cursor-default' : 'cursor-move'}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSelectRoom(room.id);
                    onSelectAppliance(room.id, null);
                    onSelectOpening(null);
                    onSelectBalcony(null);
                    setContextTarget({
                      kind: 'room',
                      openId: `ctx-room-${room.id}-${Date.now()}`,
                      clientX: e.clientX,
                      clientY: e.clientY,
                      roomId: room.id,
                    });
                  }}
                  onPointerDown={(e) => {
                    if (e.button === 2 || spacePressed || e.button === 1 || tool !== 'select' || placingArchItem) return;
                    setContextTarget(null);
                    e.stopPropagation();
                    onSelectRoom(room.id);
                    onSelectAppliance(room.id, null);
                    onSelectOpening(null);
                    onSelectBalcony(null);
                    setInspectorMinimized(false);
                    if (!layers.walls.locked) {
                      const pt = clientToMeters(e.clientX, e.clientY);
                      setDragAction({
                        type: 'move-room',
                        roomId: room.id,
                        startXM: pt.x,
                        startYM: pt.y,
                        origX: room.xM,
                        origY: room.yM,
                      });
                    }
                    setCommandLog(
                      `_MOVE Selected: ${
                        lang === 'ar' ? room.nameAr : room.nameEn
                      }`
                    );
                  }}
                />

                {/* CAD Double-Line Inner Wall */}
                {layers.walls.visible && (
                  <rect
                    x={rx + 5}
                    y={ry + 5}
                    width={Math.max(4, rw - 10)}
                    height={Math.max(4, rh - 10)}
                    fill="none"
                    stroke={
                      isSelected
                        ? 'var(--cad-wall-selected)'
                        : 'var(--cad-wall-inner-stroke)'
                    }
                    strokeOpacity={isSelected ? 0.72 : 0.35}
                    strokeWidth={1}
                    pointerEvents="none"
                  />
                )}

                {/* Ambient Unlit Room Dimming Veil when Master Power is OFF */}
                <rect
                  x={rx + 2}
                  y={ry + 2}
                  width={Math.max(2, rw - 4)}
                  height={Math.max(2, rh - 4)}
                  fill="#081326"
                  fillOpacity={masterPower ? 0 : 0.14}
                  pointerEvents="none"
                  style={{
                    transition: 'fill-opacity 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                    transitionDelay: masterPower ? `${Math.min(380, 180 + roomIdx * 70)}ms` : '0ms',
                  }}
                />

                {/* Room Name & Exact Load Readout Plate */}
                <g pointerEvents="none">
                  <text
                    x={lang === 'ar' ? rx + rw - 14 : rx + 14}
                    y={ry + 24}
                    textAnchor={lang === 'ar' ? 'end' : 'start'}
                    direction={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="fill-[var(--cad-room-title)] text-[13.5px] font-bold"
                  >
                    {lang === 'ar' ? room.nameAr : room.nameEn}
                  </text>
                  <rect
                    x={lang === 'ar' ? rx + rw - 134 : rx + 14}
                    y={ry + 31}
                    width={120}
                    height={20}
                    rx={3}
                    fill={masterPower ? 'var(--cad-badge-bg)' : '#1E293B'}
                    stroke={masterPower ? 'var(--cad-badge-border)' : '#475569'}
                    strokeWidth={1}
                    style={{ transition: 'fill 420ms ease, stroke 420ms ease' }}
                  />
                  <text
                    x={lang === 'ar' ? rx + rw - 74 : rx + 74}
                    y={ry + 44.5}
                    textAnchor="middle"
                    direction={lang === 'ar' ? 'rtl' : 'ltr'}
                    className={`text-[10.5px] font-bold font-mono-num transition-colors duration-300 ${
                      masterPower ? 'fill-[var(--cad-badge-text)]' : 'fill-slate-400'
                    }`}
                  >
                    {badgeText}
                  </text>
                </g>

                {/* AutoCAD Architectural Dimension Lines, Extension Lines & 45° Ticks */}
                {layers.dimensions.visible && (
                  <g pointerEvents="none">
                    {/* Top Horizontal Dimension */}
                    <line
                      x1={rx}
                      y1={ry - 3}
                      x2={rx}
                      y2={ry - 21}
                      stroke="var(--cad-dim-h)"
                      strokeOpacity={0.55}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx + rw}
                      y1={ry - 3}
                      x2={rx + rw}
                      y2={ry - 21}
                      stroke="var(--cad-dim-h)"
                      strokeOpacity={0.55}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx}
                      y1={ry - 14}
                      x2={rx + rw}
                      y2={ry - 14}
                      stroke="var(--cad-dim-h)"
                      strokeOpacity={0.82}
                      strokeWidth={1.15}
                    />
                    <line
                      x1={rx - 4}
                      y1={ry - 10}
                      x2={rx + 4}
                      y2={ry - 18}
                      stroke="var(--cad-dim-h)"
                      strokeWidth={1.45}
                    />
                    <line
                      x1={rx + rw - 4}
                      y1={ry - 10}
                      x2={rx + rw + 4}
                      y2={ry - 18}
                      stroke="var(--cad-dim-h)"
                      strokeWidth={1.45}
                    />
                    <rect
                      x={rx + rw / 2 - 48}
                      y={ry - 22}
                      width={96}
                      height={15}
                      rx={2}
                      fill="var(--cad-dim-label-bg)"
                    />
                    <text
                      x={rx + rw / 2}
                      y={ry - 11}
                      textAnchor="middle"
                      className="fill-[var(--cad-dim-h)] text-[11px] font-mono-num font-semibold"
                    >
                      {room.widthM.toFixed(1)}m ({(room.widthM * room.heightM).toFixed(1)} m²)
                    </text>

                    {/* Left Vertical Dimension */}
                    <line
                      x1={rx - 3}
                      y1={ry}
                      x2={rx - 20}
                      y2={ry}
                      stroke="var(--cad-dim-v)"
                      strokeOpacity={0.52}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx - 3}
                      y1={ry + rh}
                      x2={rx - 20}
                      y2={ry + rh}
                      stroke="var(--cad-dim-v)"
                      strokeOpacity={0.52}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx - 13}
                      y1={ry}
                      x2={rx - 13}
                      y2={ry + rh}
                      stroke="var(--cad-dim-v)"
                      strokeOpacity={0.75}
                      strokeWidth={1.1}
                    />
                    <rect
                      x={rx - 32}
                      y={ry + rh / 2 - 8}
                      width={34}
                      height={15}
                      rx={2}
                      fill="var(--cad-dim-label-bg)"
                    />
                    <text
                      x={rx - 15}
                      y={ry + rh / 2 + 3}
                      textAnchor="middle"
                      className="fill-[var(--cad-dim-v)] text-[10.5px] font-mono-num font-semibold"
                    >
                      {room.heightM.toFixed(1)}m
                    </text>
                  </g>
                )}

                {/* Placed 2.5D Realistic Appliance Illustrations */}
                {layers.appliances.visible &&
                  room.appliances.map((app, idx) => {
                    const fallbackX = 0.25 + ((idx * 0.26) % 0.6);
                    const fallbackY = 0.38 + (Math.floor(idx / 3) * 0.26) % 0.44;
                    const ax = rx + (app.xRel ?? fallbackX) * rw;
                    const ay = ry + (app.yRel ?? fallbackY) * rh;
                    const appSelected =
                      isSelected && selectedApplianceId === app.instanceId;
                    const shortTag = getShortCadTag(app.catalogId);
                    const dailyWh = Math.round(
                      app.runWatts * app.quantity * (app.dayHours + app.nightHours)
                    );
                    const displayTitle = lang === 'ar' ? app.nameAr : app.nameEn;
                    const hoverInfo = `${displayTitle} · ${dailyWh} Wh/d`;
                    const hoverPillW = Math.min(200, Math.max(96, hoverInfo.length * 6.1 + 18));

                    const bootDelayMs = masterPower
                      ? Math.min(620, 220 + roomIdx * 90 + idx * 65)
                      : Math.min(180, idx * 35);

                    return (
                      <g
                        key={app.instanceId}
                        transform={`translate(${ax}, ${ay})`}
                        className="cad-appliance-node group/app cursor-grab active:cursor-grabbing"
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onSelectRoom(room.id);
                          onSelectAppliance(room.id, app.instanceId);
                          onSelectOpening(null);
                          onSelectBalcony(null);
                          setContextTarget({
                            kind: 'appliance',
                            openId: `ctx-app-${app.instanceId}-${Date.now()}`,
                            clientX: e.clientX,
                            clientY: e.clientY,
                            roomId: room.id,
                            instanceId: app.instanceId,
                          });
                        }}
                        onPointerDown={(e) => {
                          if (e.button === 2 || spacePressed || e.button === 1 || tool !== 'select') return;
                          setContextTarget(null);
                          e.stopPropagation();
                          onSelectRoom(room.id);
                          onSelectAppliance(room.id, app.instanceId);
                          setInspectorMinimized(false);
                          setDragAction({
                            type: 'move-appliance',
                            roomId: room.id,
                            instanceId: app.instanceId,
                          });
                          setCommandLog(
                            `_SELECT_BLOCK ${app.nameEn} (${app.runWatts}W)`
                          );
                        }}
                      >
                        <title>{hoverInfo}</title>

                        {/* Selection Halo */}
                        {appSelected && (
                          <circle
                            cx={0}
                            cy={-3}
                            r={26}
                            fill="rgba(255, 34, 76, 0.13)"
                            stroke="#FF224C"
                            strokeWidth={1.5}
                            strokeDasharray="3 2"
                            pointerEvents="none"
                          />
                        )}

                        {/* Subtle Hover Highlight Ring */}
                        <circle
                          cx={0}
                          cy={-3}
                          r={24}
                          fill="rgba(255, 176, 0, 0.11)"
                          stroke="rgba(255, 176, 0, 0.55)"
                          strokeWidth={1}
                          pointerEvents="none"
                          className="opacity-0 group-hover/app:opacity-100 transition-opacity duration-150"
                        />

                        {/* Miniature 2.5D Product Render with Coordinated Power State */}
                        <g
                          className={`cad-appliance-art cad-appliance-power ${
                            masterPower
                              ? 'cad-appliance-power--on'
                              : 'cad-appliance-power--off'
                          }`}
                          style={
                            {
                              '--app-power-delay': `${bootDelayMs}ms`,
                            } as React.CSSProperties
                          }
                        >
                          <ApplianceIllustration25D
                            catalogId={app.catalogId}
                            isSelected={appSelected}
                            powered={masterPower}
                          />
                        </g>

                        {/* Compact Dark Engineering Wattage Plate (Non-Overlapping) */}
                        <rect
                          x={-35}
                          y={16}
                          width={70}
                          height={15.5}
                          rx={3}
                          fill={
                            appSelected
                              ? '#FF224C'
                              : masterPower
                              ? 'var(--cad-tag-bg)'
                              : '#1E293B'
                          }
                          stroke={
                            appSelected
                              ? '#FF224C'
                              : masterPower
                              ? 'var(--cad-tag-border)'
                              : '#475569'
                          }
                          strokeWidth={1}
                          fillOpacity={masterPower || appSelected ? 1 : 0.72}
                          style={{
                            transition: 'fill 420ms ease, stroke 420ms ease, fill-opacity 420ms ease',
                          }}
                        />
                        <text
                          x={0}
                          y={26.5}
                          textAnchor="middle"
                          className={`text-[9.5px] font-bold font-mono-num transition-colors duration-300 ${
                            masterPower || appSelected
                              ? 'fill-[var(--cad-tag-text)]'
                              : 'fill-slate-400'
                          }`}
                        >
                          {shortTag} {app.runWatts * app.quantity}W
                          {app.quantity > 1 ? ` ×${app.quantity}` : ''}
                        </text>

                        {/* Hover Appliance Detail Callout */}
                        <g
                          pointerEvents="none"
                          className="opacity-0 group-hover/app:opacity-100 transition-opacity duration-150"
                        >
                          <rect
                            x={-hoverPillW / 2}
                            y={-41}
                            width={hoverPillW}
                            height={17}
                            rx={4}
                            fill="#081326"
                            fillOpacity={0.94}
                            stroke="rgba(212, 241, 40, 0.52)"
                            strokeWidth={0.9}
                          />
                          <text
                            x={0}
                            y={-29.5}
                            textAnchor="middle"
                            direction={lang === 'ar' ? 'rtl' : 'ltr'}
                            className="fill-[#FFFDF7] text-[9.5px] font-semibold"
                          >
                            {hoverInfo}
                          </text>
                        </g>
                      </g>
                    );
                  })}

                {/* Corner Resize Grip */}
                {isSelected && tool === 'select' && (
                  <rect
                    x={rx + rw - 7}
                    y={ry + rh - 7}
                    width={14}
                    height={14}
                    rx={2}
                    fill="#FF224C"
                    stroke="#D4F128"
                    strokeWidth={1.5}
                    className="cursor-nwse-resize"
                    onPointerDown={(e) => {
                      if (e.button === 2) return;
                      e.stopPropagation();
                      const pt = clientToMeters(e.clientX, e.clientY);
                      setDragAction({
                        type: 'resize-room',
                        roomId: room.id,
                        startXM: pt.x,
                        startYM: pt.y,
                        origW: room.widthM,
                        origH: room.heightM,
                      });
                    }}
                  />
                )}
              </g>
            );
          })}

          {/* Wall Openings (Doors & Windows) Layer */}
          {openings.map((op) => {
            const visible =
              op.kind === 'door' ? layers.doors.visible : layers.windows.visible;
            const locked =
              op.kind === 'door' ? layers.doors.locked : layers.windows.locked;
            if (!visible) return null;
            const hostRoom = rooms.find((r) => r.id === op.roomId);
            if (!hostRoom) return null;
            return (
              <WallOpeningNodeSvg
                key={op.id}
                opening={op}
                room={hostRoom}
                isSelected={selectedOpeningId === op.id}
                locked={locked}
                showDimensions={layers.dimensions.visible}
                onSelect={(e) => {
                  if (spacePressed || e.button === 1 || tool !== 'select' || placingArchItem) return;
                  e.stopPropagation();
                  onSelectRoom(hostRoom.id);
                  onSelectOpening(op.id);
                  setInspectorMinimized(false);
                  if (!locked) {
                    setDragAction({ type: 'move-opening', openingId: op.id });
                  }
                  setCommandLog(`_SELECT_${op.kind.toUpperCase()} ${op.subtype}`);
                }}
              />
            );
          })}

          {/* Architectural Wall-Snapping Live Placement Ghost */}
          {archSnapPreview && (
            <ArchitecturalPlacementGhost
              item={archSnapPreview.item}
              snap={archSnapPreview.snap}
              lang={lang}
            />
          )}

          {/* Live Rubberband Box when Drawing a New Room */}
          {dragAction.type === 'draw-room' && (
            <g pointerEvents="none">
              <rect
                x={Math.min(dragAction.startXM, dragAction.currXM) * PX_PER_METER}
                y={Math.min(dragAction.startYM, dragAction.currYM) * PX_PER_METER}
                width={Math.abs(dragAction.currXM - dragAction.startXM) * PX_PER_METER}
                height={Math.abs(dragAction.currYM - dragAction.startYM) * PX_PER_METER}
                fill="var(--cad-room-fill-selected)"
                stroke="var(--cad-wall-selected)"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <text
                x={((dragAction.startXM + dragAction.currXM) / 2) * PX_PER_METER}
                y={((dragAction.startYM + dragAction.currYM) / 2) * PX_PER_METER}
                textAnchor="middle"
                className="fill-[var(--cad-wall-selected)] text-xs font-bold font-mono-num"
              >
                {Math.abs(dragAction.currXM - dragAction.startXM).toFixed(1)}m ×{' '}
                {Math.abs(dragAction.currYM - dragAction.startYM).toFixed(1)}m
              </text>
            </g>
          )}
        </g>

        {/* Full-Canvas Precision Crosshair Guidelines (Enhanced in Focus Mode or Draw Tool) */}
        {cursorScreen.inside && (zenMode || tool === 'draw' || polarEnabled) && (
          <g pointerEvents="none">
            <line
              x1={0}
              y1={cursorScreen.y}
              x2="100%"
              y2={cursorScreen.y}
              stroke={
                zenMode || tool === 'draw'
                  ? 'var(--cad-wall-selected)'
                  : 'var(--cad-dim-h)'
              }
              strokeOpacity={zenMode || tool === 'draw' ? 0.52 : 0.22}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            <line
              x1={cursorScreen.x}
              y1={0}
              x2={cursorScreen.x}
              y2="100%"
              stroke={
                zenMode || tool === 'draw'
                  ? 'var(--cad-wall-selected)'
                  : 'var(--cad-dim-h)'
              }
              strokeOpacity={zenMode || tool === 'draw' ? 0.52 : 0.22}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          </g>
        )}
      </svg>

      {/* 2. TOP AUTOCAD WORKSTATION DRAFTING TOOLBAR */}
      <div className="pointer-events-auto absolute top-0 inset-x-0 z-30 bg-[var(--cad-toolbar-bg)] backdrop-blur-md border-b border-[var(--cad-border)] px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto cad-scrollbar">
        {/* Top-Left: AutoCAD Solar Workspace v2.6 Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <CadWorkspaceDropdown
            open={workspaceMenuOpen}
            onOpenChange={(next) => {
              setWorkspaceMenuOpen(next);
              if (next) {
                setPresetMenuOpen(false);
                setLayersMenuOpen(false);
              }
            }}
            value={workspacePreset}
            options={WORKSPACE_OPTIONS}
            ariaLabel={t.studio.cadWorkspaceTitle}
            lang={lang}
            onSelect={handleWorkspaceChange}
          />
        </div>

        {/* Center: CAD Drafting Tools */}
        {zenMode ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleZenMode}
              className="rounded-md bg-[var(--suncell-lime)] text-[var(--suncell-navy-deep)] px-3 py-1 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.studio.cadExitZen}</span>
            </button>
            <button
              type="button"
              onClick={fitFloorPlanToScreen}
              className="rounded-md bg-[var(--cad-toolbar-chip-bg)] border border-[var(--cad-border)] px-3 py-1 text-xs font-semibold text-[#0369A1] dark:text-[#38BDF8] flex items-center gap-1 whitespace-nowrap"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{t.studio.cadFitScreen}</span>
            </button>
          </div>
        ) : (
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="flex items-center gap-1.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => {
                setTool('select');
                setCommandLog('_SELECT Ready');
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                tool === 'select'
                  ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] shadow-sm'
                  : 'bg-[var(--cad-toolbar-chip-bg)] text-[var(--cad-ink)] border border-[var(--cad-border)] hover:border-[#0369A1]/50 dark:hover:border-[#38BDF8]/50'
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              <span>{t.studio.cadSelectTool}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTool('draw');
                setCommandLog('_RECTANG Specify first corner point');
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                tool === 'draw'
                  ? 'bg-[var(--suncell-watermelon)] text-white shadow-sm'
                  : 'bg-[var(--cad-toolbar-chip-bg)] text-[var(--cad-ink)] border border-[var(--cad-border)] hover:border-[var(--suncell-watermelon)]/60'
              }`}
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span>{t.studio.cadDrawRoom}</span>
            </button>

            <CadPresetRoomDropdown
              open={presetMenuOpen}
              onOpenChange={(next) => {
                setPresetMenuOpen(next);
                if (next) {
                  setWorkspaceMenuOpen(false);
                  setLayersMenuOpen(false);
                }
              }}
              label={t.studio.cadPresetRooms}
              templates={PRESET_ROOM_TEMPLATES}
              lang={lang}
              onSelectTemplate={handleAddPresetRoom}
            />

            <div className="h-4 w-px bg-[var(--cad-border-strong)] mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setSnapEnabled((s) => !s)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                snapEnabled
                  ? 'bg-[#0369A1]/12 text-[#0369A1] border-[#0369A1]/40 dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] dark:border-[#38BDF8]/50'
                  : 'bg-[var(--cad-toolbar-chip-bg)] text-[var(--cad-ink-muted)] border-[var(--cad-border)]'
              }`}
            >
              <Magnet className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.studio.cadSnapGrid}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setLayers((l) => ({
                  ...l,
                  dimensions: { ...l.dimensions, visible: !l.dimensions.visible },
                }))
              }
              className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                layers.dimensions.visible
                  ? 'bg-[#FFB000]/18 text-[#9A5B00] border-[#FFB000]/55 dark:text-[#FFB000] dark:border-[#FFB000]/50'
                  : 'bg-[var(--cad-toolbar-chip-bg)] text-[var(--cad-ink-muted)] border-[var(--cad-border)]'
              }`}
            >
              <Ruler className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.studio.cadDimensions}</span>
            </button>

            {/* Layers Manager Toggle */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() =>
                  setLayersMenuOpen((v) => {
                    const next = !v;
                    if (next) {
                      setWorkspaceMenuOpen(false);
                      setPresetMenuOpen(false);
                    }
                    return next;
                  })
                }
                className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap border ${
                  layersMenuOpen
                    ? 'bg-[var(--suncell-navy-deep)] text-[var(--suncell-lime)] border-[var(--suncell-navy-deep)] dark:bg-[var(--suncell-lime)] dark:text-[var(--suncell-navy-deep)] dark:border-[var(--suncell-lime)]'
                    : 'bg-[var(--cad-toolbar-chip-bg)] text-[var(--cad-ink)] border-[var(--cad-border)] hover:border-[#0369A1]/50 dark:hover:border-[#38BDF8]/50'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{t.studio.cadLayers}</span>
              </button>

              <AnimatePresence initial={false}>
                {layersMenuOpen && (
                  <motion.div
                    key="cad-layers-popover"
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    style={{ transformOrigin: lang === 'ar' ? 'top right' : 'top left' }}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -6, scale: 0.94, clipPath: 'inset(0% 0% 85% 0% round 8px)' }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, transition: { duration: 0.14 } }
                        : {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            clipPath: 'inset(0% 0% 0% 0% round 8px)',
                            transition: { duration: 0.36, ease: STUDIO_EASE_OUT },
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.1 } }
                        : {
                            opacity: 0,
                            y: -4,
                            scale: 0.95,
                            clipPath: 'inset(0% 0% 85% 0% round 8px)',
                            transition: { duration: 0.22, ease: STUDIO_EASE_FOLD },
                          }
                    }
                    className="absolute top-9 start-0 w-64 rounded-lg bg-[var(--cad-panel-solid)] border border-[var(--cad-border)] shadow-2xl p-2 space-y-1 z-50 overflow-hidden"
                  >
                    {(
                      [
                        ['walls', t.studio.layerWalls, '#38BDF8'],
                        ['doors', t.studio.layerDoors, '#F59E0B'],
                        ['windows', t.studio.layerWindows, '#0EA5E9'],
                        ['balconies', t.studio.layerBalconies, '#10B981'],
                        ['dimensions', t.studio.layerDimensions, '#FFB000'],
                        ['feeders', t.studio.layerFeeders, '#D4F128'],
                        ['appliances', t.studio.layerAppliances, '#FF224C'],
                        ['grid', t.studio.layerGrid, '#94A3B8'],
                      ] as [LayerKey, string, string][]
                    ).map(([key, label, swatch], idx) => (
                      <motion.div
                        key={key}
                        initial={getCardDealInitial(prefersReducedMotion)}
                        animate={getCardDealAnimate(idx, prefersReducedMotion, 0.06, 0.042)}
                        exit={getCardDealExit(prefersReducedMotion)}
                        className="w-full flex items-center justify-between gap-1 rounded px-1.5 py-1 text-[11px] text-[var(--cad-ink)] hover:bg-[var(--cad-subcard-hover)]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setLayers((prev) => ({
                              ...prev,
                              [key]: { ...prev[key], visible: !prev[key].visible },
                            }))
                          }
                          className="flex-1 flex items-center justify-between gap-2 text-start"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-sm shrink-0"
                              style={{ backgroundColor: swatch }}
                            />
                            <span className="truncate">{label}</span>
                          </span>
                          <span
                            className={`font-mono-num text-[10px] font-bold ${
                              layers[key].visible
                                ? 'text-[#0369A1] dark:text-[#38BDF8]'
                                : 'text-[var(--cad-ink-muted)]'
                            }`}
                          >
                            {layers[key].visible ? 'ON' : 'OFF'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setLayers((prev) => ({
                              ...prev,
                              [key]: { ...prev[key], locked: !prev[key].locked },
                            }))
                          }
                          className={`p-1 rounded ${
                            layers[key].locked
                              ? 'text-[#FF224C] bg-[#FF224C]/12'
                              : 'text-[var(--cad-ink-muted)] hover:text-[var(--cad-ink)]'
                          }`}
                          aria-label={`Lock ${label}`}
                          title={layers[key].locked ? 'Unlock layer' : 'Lock layer'}
                        >
                          {layers[key].locked ? (
                            <Lock className="h-3 w-3" />
                          ) : (
                            <Unlock className="h-3 w-3" />
                          )}
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Undo / Redo */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="rounded-md bg-[var(--cad-toolbar-chip-bg)] border border-[var(--cad-border)] p-1 text-[var(--cad-ink)] disabled:opacity-30 hover:border-[#0369A1]/50 dark:hover:border-[#38BDF8]/50"
                aria-label={t.studio.cadUndo}
                title={t.studio.cadUndo}
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="rounded-md bg-[var(--cad-toolbar-chip-bg)] border border-[var(--cad-border)] p-1 text-[var(--cad-ink)] disabled:opacity-30 hover:border-[#0369A1]/50 dark:hover:border-[#38BDF8]/50"
                aria-label={t.studio.cadRedo}
                title={t.studio.cadRedo}
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onToggleZenMode();
                setCommandLog('_FOCUSMODE toggled');
              }}
              className="rounded-md bg-[var(--cad-toolbar-chip-bg)] hover:bg-[var(--suncell-watermelon)]/12 border border-[var(--cad-border)] hover:border-[var(--suncell-watermelon)]/60 px-2.5 py-1 text-[11px] font-semibold text-[var(--cad-ink)] flex items-center gap-1 whitespace-nowrap shrink-0"
              title={`${t.studio.cadZenMode} (Tab)`}
            >
              <EyeOff className="h-3.5 w-3.5 text-[var(--suncell-watermelon)]" />
              <span>{t.studio.cadZenMode}</span>
            </button>
          </div>
        )}

        {/* Top-Right: Live CAD Coordinate Readout & Master Home Power Dial */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:flex items-center gap-1.5 rounded-md bg-[var(--cad-toolbar-chip-bg)] dark:bg-[var(--cad-kpi-dark-bg)] border border-[var(--cad-border)] dark:border-[var(--cad-kpi-dark-border)] px-2.5 py-1 font-mono-num text-[10.5px] text-[#4B5A73] dark:text-slate-300 whitespace-nowrap shrink-0">
            <span className="text-[#0369A1] dark:text-[#38BDF8] font-semibold">
              X: {cursorMeters.x.toFixed(1)}m
            </span>
            <span className="text-[#D5CBB2] dark:text-slate-600">|</span>
            <span className="text-[#0369A1] dark:text-[#38BDF8] font-semibold">
              Y: {cursorMeters.y.toFixed(1)}m
            </span>
            <span className="hidden 2xl:inline text-[#D5CBB2] dark:text-slate-600">|</span>
            <span className="hidden 2xl:inline text-[#B45309] dark:text-[#FFB000] font-semibold">
              GRID 0.5m
            </span>
            <span className="hidden 2xl:inline text-[#D5CBB2] dark:text-slate-600">|</span>
            <span
              className={`hidden 2xl:inline ${
                orthoEnabled
                  ? 'text-[#0A192F] dark:text-[var(--suncell-lime)] font-bold'
                  : 'text-[#4B5A73]/60 dark:text-slate-500'
              }`}
            >
              ORTHO
            </span>
            <span className="text-[#D5CBB2] dark:text-slate-600">|</span>
            <span
              className={
                snapEnabled
                  ? 'text-[#0A192F] dark:text-[var(--suncell-lime)] font-bold'
                  : 'text-[#4B5A73]/60 dark:text-slate-500'
              }
            >
              SNAP
            </span>
            <span className="text-[#D5CBB2] dark:text-slate-600">|</span>
            <span className="font-bold text-[#FF224C] dark:text-white">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <MasterPowerDial
            masterPower={masterPower}
            lang={lang}
            onLabel={t.studio.masterPowerOn}
            offLabel={t.studio.masterPowerOff}
            ariaLabel={t.studio.masterPowerAriaLabel}
            onToggle={onToggleMasterPower}
          />
        </div>
      </div>

      {/* Draw Mode / Architectural Placement Mode Banner */}
      <AnimatePresence>
        {(tool === 'draw' || placingArchItem) && !zenMode && (
          <motion.div
            key="cad-placement-banner"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.12 } }
                : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.28, ease: STUDIO_EASE_OUT } }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { opacity: 0, y: -8, scale: 0.96, transition: { duration: 0.18, ease: STUDIO_EASE_FOLD } }
            }
            className="pointer-events-none absolute top-13 inset-x-0 z-20 flex justify-center"
          >
            <div className="pointer-events-auto rounded-md bg-[var(--suncell-watermelon)] text-white px-3.5 py-1 text-xs font-semibold shadow-lg flex items-center gap-3">
              <span>
                {placingArchItem
                  ? `${t.studio.archPlacingBanner} · ${
                      lang === 'ar' ? placingArchItem.nameAr : placingArchItem.nameEn
                    }`
                  : t.studio.cadDrawHint}
              </span>
              <span className="font-mono-num">
                {cursorMeters.x.toFixed(1)}m, {cursorMeters.y.toFixed(1)}m
              </span>
              {placingArchItem && (
                <button
                  type="button"
                  onClick={() => {
                    setArchSnapPreview(null);
                    onCancelPlacingArch();
                  }}
                  className="rounded bg-white/20 hover:bg-white/30 px-2 py-0.5 text-[10px] font-bold"
                >
                  {t.studio.archCancelPlace}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CONTEXTUAL FLOATING CAD PROPERTY INSPECTOR */}
      <AnimatePresence>
        {!zenMode && (activeRoom || activeAppliance || activeOpening || activeBalcony) && (
          <motion.div
            key="cad-inspector"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1, transition: { duration: 0.14 } }
                : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.42, ease: STUDIO_EASE_OUT } }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, y: 14, scale: 0.97, transition: { duration: 0.24, ease: STUDIO_EASE_FOLD } }
            }
            className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-1.5rem)] max-w-[540px]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {inspectorMinimized ? (
                <motion.div
                  key="inspector-minimized-pill"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.95 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, transition: { duration: 0.12 } }
                      : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease: STUDIO_EASE_OUT } }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : { opacity: 0, y: 4, scale: 0.96, transition: { duration: 0.16, ease: STUDIO_EASE_FOLD } }
                  }
                  className="mx-auto w-fit rounded-lg bg-[var(--cad-panel-bg)] backdrop-blur-md border border-[var(--cad-border)] shadow-2xl px-3.5 py-1.5 flex items-center gap-2.5 text-xs"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#0369A1] dark:text-[#38BDF8]" />
                  <span className="font-bold text-[var(--cad-ink)] truncate max-w-[180px]">
                    {activeBalcony
                      ? lang === 'ar'
                        ? activeBalcony.nameAr
                        : activeBalcony.nameEn
                      : activeOpening
                      ? `${activeOpening.kind.toUpperCase()} (${Math.round(
                          activeOpening.widthM * 100
                        )}cm)`
                      : activeAppliance
                      ? lang === 'ar'
                        ? activeAppliance.nameAr
                        : activeAppliance.nameEn
                      : activeRoom
                      ? lang === 'ar'
                        ? activeRoom.nameAr
                        : activeRoom.nameEn
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInspectorMinimized(false)}
                    className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)]"
                    aria-label={t.studio.hudExpand}
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectAppliance(null, null);
                      onSelectRoom(null);
                      onSelectOpening(null);
                      onSelectBalcony(null);
                    }}
                    className="suncell-close-btn rounded-full min-w-[28px] min-h-[28px] p-1.5 flex items-center justify-center shrink-0"
                    aria-label="Close inspector"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="inspector-expanded-panel"
                  style={{ transformOrigin: 'bottom center' }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96, y: 10, clipPath: 'inset(72% 0% 0% 0% round 12px)' }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, transition: { duration: 0.14 } }
                      : {
                          opacity: 1,
                          scale: 1,
                          y: 0,
                          clipPath: 'inset(0% 0% 0% 0% round 12px)',
                          transition: { duration: 0.46, ease: STUDIO_EASE_OUT },
                        }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : {
                          opacity: 0,
                          scale: 0.96,
                          y: 8,
                          clipPath: 'inset(72% 0% 0% 0% round 12px)',
                          transition: { duration: 0.26, ease: STUDIO_EASE_FOLD },
                        }
                  }
                  className="rounded-xl bg-[var(--cad-panel-bg)] backdrop-blur-md border border-[var(--cad-border)] shadow-2xl p-3.5 space-y-2.5 text-[var(--cad-ink)] max-h-[42vh] overflow-y-auto cad-scrollbar"
                >
                  <motion.div
                    {...getHeaderRevealProps(prefersReducedMotion)}
                    className="flex items-center justify-between gap-2"
                  >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-6 w-6 rounded bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] text-[#0369A1] dark:text-[#38BDF8] flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-xs font-bold text-[#0369A1] dark:text-[#38BDF8] truncate">
                      {t.studio.inspectorTitle} ·{' '}
                      {activeBalcony
                        ? t.studio.inspectorBalcony
                        : activeOpening
                        ? activeOpening.kind === 'door'
                          ? t.studio.inspectorDoor
                          : t.studio.inspectorWindow
                        : activeAppliance
                        ? t.studio.inspectorAppliance
                        : t.studio.inspectorRoom}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {activeOpening && (
                      <>
                        <button
                          type="button"
                          onClick={() => cycleOpeningWall(activeOpening)}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-[#0369A1] dark:hover:text-[#38BDF8]"
                          title={lang === 'ar' ? 'تدوير للجدار التالي' : 'Move to next wall'}
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateOpening(activeOpening.id)}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-emerald-500"
                          title={lang === 'ar' ? 'تكرار' : 'Duplicate'}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteOpening(activeOpening.id);
                            setCommandLog('_ERASE Deleted architectural opening');
                          }}
                          className="rounded p-1 text-[var(--suncell-watermelon)] hover:bg-[var(--suncell-watermelon)]/15"
                          title={lang === 'ar' ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}

                    {activeBalcony && (
                      <>
                        <button
                          type="button"
                          onClick={() => cycleBalconyWall(activeBalcony)}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-[#0369A1] dark:hover:text-[#38BDF8]"
                          title={lang === 'ar' ? 'تدوير لجدار خارجي آخر' : 'Rotate to next exterior wall'}
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateBalcony(activeBalcony.id)}
                          className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)] hover:text-emerald-500"
                          title={lang === 'ar' ? 'تكرار' : 'Duplicate'}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteBalcony(activeBalcony.id);
                            setCommandLog('_ERASE Deleted balcony / veranda');
                          }}
                          className="rounded p-1 text-[var(--suncell-watermelon)] hover:bg-[var(--suncell-watermelon)]/15"
                          title={lang === 'ar' ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}

                    {activeRoom && !activeAppliance && !activeOpening && !activeBalcony && rooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteRoom(activeRoom.id);
                          onSelectRoom(null);
                          setCommandLog('_ERASE Deleted room');
                        }}
                        className="rounded px-2 py-1 text-[11px] font-bold text-[var(--suncell-watermelon)] hover:bg-[var(--suncell-watermelon)]/15 flex items-center gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">
                          {lang === 'ar' ? 'حذف' : 'Delete'}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setInspectorMinimized(true)}
                      className="rounded p-1 text-[var(--cad-ink-muted)] hover:bg-[var(--cad-subcard-hover)]"
                      aria-label={t.studio.hudMinimize}
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAppliance(null, null);
                        onSelectRoom(null);
                        onSelectOpening(null);
                        onSelectBalcony(null);
                      }}
                      className="suncell-close-btn rounded-full min-w-[28px] min-h-[28px] p-1.5 flex items-center justify-center shrink-0"
                      aria-label="Close inspector"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  key={
                    activeBalcony
                      ? `balcony-${activeBalcony.id}`
                      : activeOpening
                      ? `opening-${activeOpening.id}`
                      : activeAppliance
                      ? `app-${activeAppliance.instanceId}`
                      : activeRoom
                      ? `room-${activeRoom.id}`
                      : 'empty'
                  }
                  initial={getCardDealInitial(prefersReducedMotion)}
                  animate={getCardDealAnimate(0, prefersReducedMotion, 0.08, 0.06)}
                >

                {activeOpening ? (() => {
                  const hostRoom = rooms.find((r) => r.id === activeOpening.roomId);
                  const wallLen = hostRoom ? getWallLengthM(hostRoom, activeOpening.wall) : 4;
                  const widthPresets =
                    activeOpening.kind === 'door'
                      ? [0.7, 0.8, 0.9, 1.0, 1.2, 1.6, 1.8]
                      : [0.6, 0.9, 1.2, 1.5, 1.8];
                  const updateSafeOpening = (patch: Partial<WallOpening>) => {
                    if (!hostRoom) return;
                    const nextWall = patch.wall ?? activeOpening.wall;
                    const nextWallLen = getWallLengthM(hostRoom, nextWall);
                    const nextWidth = Math.min(patch.widthM ?? activeOpening.widthM, Math.max(0.5, nextWallLen - 0.08));
                    const nextOffset = clampOffsetToWall(
                      patch.offsetM ?? activeOpening.offsetM,
                      nextWidth,
                      nextWallLen
                    );
                    onUpdateOpening(activeOpening.id, {
                      ...patch,
                      widthM: Number(nextWidth.toFixed(2)),
                      offsetM: nextOffset,
                    });
                  };

                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[var(--cad-ink)]">
                          {hostRoom ? (lang === 'ar' ? hostRoom.nameAr : hostRoom.nameEn) : ''} · {activeOpening.wall.toUpperCase()} ({wallLen.toFixed(1)}m)
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {widthPresets
                            .filter((w) => w <= wallLen - 0.08)
                            .map((w) => (
                              <button
                                key={w}
                                type="button"
                                onClick={() => updateSafeOpening({ widthM: w })}
                                className={`rounded px-1.5 py-0.5 text-[10px] font-mono-num font-bold border ${
                                  Math.abs(activeOpening.widthM - w) < 0.04
                                    ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-transparent'
                                    : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)] text-[var(--cad-ink-muted)]'
                                }`}
                              >
                                {Math.round(w * 100)}cm
                              </button>
                            ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'العرض (م)' : 'Width (m)'}
                          </span>
                          <input
                            type="number"
                            min={0.5}
                            max={Math.max(0.6, wallLen - 0.08)}
                            step={0.1}
                            value={activeOpening.widthM}
                            onChange={(e) => updateSafeOpening({ widthM: Number(e.target.value) })}
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[#0369A1] dark:text-[#38BDF8]"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'الارتفاع (م)' : 'Height (m)'}
                          </span>
                          <input
                            type="number"
                            min={0.5}
                            max={3.0}
                            step={0.1}
                            value={activeOpening.heightM}
                            onChange={(e) =>
                              onUpdateOpening(activeOpening.id, {
                                heightM: Math.max(0.5, Math.min(3.0, Number(e.target.value))),
                              })
                            }
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold"
                          />
                        </label>
                        {activeOpening.kind === 'door' ? (
                          <label className="space-y-0.5">
                            <span className="text-[11px] text-[var(--cad-ink-muted)]">
                              {lang === 'ar' ? 'النمط' : 'Door Style'}
                            </span>
                            <select
                              value={activeOpening.doorStyle ?? 'flush'}
                              onChange={(e) =>
                                onUpdateOpening(activeOpening.id, {
                                  doorStyle: e.target.value as DoorStyle,
                                })
                              }
                              className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2 py-1 font-semibold"
                            >
                              <option value="flush">Flush</option>
                              <option value="paneled">Paneled</option>
                              <option value="glazed">Glazed</option>
                            </select>
                          </label>
                        ) : (
                          <label className="space-y-0.5">
                            <span className="text-[11px] text-[var(--cad-ink-muted)]">
                              {lang === 'ar' ? 'ارتفاع العتبة (م)' : 'Sill Height (m)'}
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={2.0}
                              step={0.1}
                              value={activeOpening.sillHeightM ?? 0.9}
                              onChange={(e) =>
                                onUpdateOpening(activeOpening.id, {
                                  sillHeightM: Math.max(0, Math.min(2.0, Number(e.target.value))),
                                })
                              }
                              className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold"
                            />
                          </label>
                        )}
                      </div>

                      {activeOpening.kind === 'door' && activeOpening.subtype !== 'sliding' ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOpening(activeOpening.id, {
                                swingDir: activeOpening.swingDir === 'outward' ? 'inward' : 'outward',
                              })
                            }
                            className="rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 text-[11px] font-semibold"
                          >
                            {lang === 'ar' ? 'الفتح: ' : 'Swing: '}
                            {activeOpening.swingDir === 'outward' ? 'Outward' : 'Inward'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOpening(activeOpening.id, {
                                hingeSide: activeOpening.hingeSide === 'right' ? 'left' : 'right',
                              })
                            }
                            className="rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 text-[11px] font-semibold"
                          >
                            {lang === 'ar' ? 'المفصلة: ' : 'Hinge: '}
                            {activeOpening.hingeSide === 'right' ? 'Right' : 'Left'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOpening(activeOpening.id, {
                                doubleLeaf: !activeOpening.doubleLeaf,
                              })
                            }
                            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                              activeOpening.doubleLeaf || activeOpening.subtype === 'double'
                                ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-transparent'
                                : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)]'
                            }`}
                          >
                            {lang === 'ar' ? 'مصراع مزدوج' : 'Double Leaf'}
                          </button>
                        </div>
                      ) : activeOpening.kind === 'window' ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'الأقسام:' : 'Glazing Panels:'}
                          </span>
                          {([1, 2, 3] as const).map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() => onUpdateOpening(activeOpening.id, { panelCount: cnt })}
                              className={`rounded px-2.5 py-0.5 text-[11px] font-mono-num font-bold border ${
                                (activeOpening.panelCount ?? 2) === cnt
                                  ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-transparent'
                                  : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)]'
                              }`}
                            >
                              {cnt}×
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })() : activeBalcony ? (() => {
                  const hostRoom = rooms.find((r) => r.id === activeBalcony.roomId);
                  const wallLen = hostRoom ? getWallLengthM(hostRoom, activeBalcony.wall) : 5;
                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'الاسم' : 'Label'}
                          </span>
                          <input
                            type="text"
                            value={lang === 'ar' ? activeBalcony.nameAr : activeBalcony.nameEn}
                            onChange={(e) =>
                              onUpdateBalcony(
                                activeBalcony.id,
                                lang === 'ar' ? { nameAr: e.target.value } : { nameEn: e.target.value }
                              )
                            }
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-semibold"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'العرض (م)' : 'Width (m)'}
                          </span>
                          <input
                            type="number"
                            min={1.2}
                            max={Math.max(1.5, wallLen - 0.08)}
                            step={0.25}
                            value={activeBalcony.widthM}
                            onChange={(e) => {
                              const nextW = Math.max(1.2, Math.min(wallLen - 0.08, Number(e.target.value)));
                              onUpdateBalcony(activeBalcony.id, {
                                widthM: Number(nextW.toFixed(2)),
                                offsetM: clampOffsetToWall(activeBalcony.offsetM, nextW, wallLen),
                              });
                            }}
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[#0369A1] dark:text-[#38BDF8]"
                          />
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'العمق الخارجي (م)' : 'Projection Depth (m)'}
                          </span>
                          <input
                            type="number"
                            min={0.9}
                            max={4.5}
                            step={0.25}
                            value={activeBalcony.depthM}
                            onChange={(e) =>
                              onUpdateBalcony(activeBalcony.id, {
                                depthM: Math.max(0.9, Math.min(4.5, Number(e.target.value))),
                              })
                            }
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-emerald-600 dark:text-[#D4F128]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'الأرضية' : 'Floor Surface'}
                          </span>
                          <select
                            value={activeBalcony.surface}
                            onChange={(e) =>
                              onUpdateBalcony(activeBalcony.id, {
                                surface: e.target.value as BalconySurface,
                              })
                            }
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2 py-1 font-semibold"
                          >
                            <option value="ceramic">Ceramic Tile</option>
                            <option value="wood-deck">Wood Deck</option>
                            <option value="stone">Natural Stone</option>
                          </select>
                        </label>
                        <label className="space-y-0.5">
                          <span className="text-[11px] text-[var(--cad-ink-muted)]">
                            {lang === 'ar' ? 'الدرابزين' : 'Railing'}
                          </span>
                          <select
                            value={activeBalcony.hasRailing ? activeBalcony.railingStyle : 'none'}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === 'none') {
                                onUpdateBalcony(activeBalcony.id, { hasRailing: false });
                              } else {
                                onUpdateBalcony(activeBalcony.id, {
                                  hasRailing: true,
                                  railingStyle: val as RailingStyle,
                                });
                              }
                            }}
                            className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2 py-1 font-semibold"
                          >
                            <option value="bars">Metal Bars</option>
                            <option value="glass">Glass Guard</option>
                            <option value="solid-parapet">Solid Parapet</option>
                            <option value="none">No Railing</option>
                          </select>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBalcony(activeBalcony.id, {
                              isCovered: !activeBalcony.isCovered,
                            })
                          }
                          className={`self-end rounded-md border px-2 py-1 text-[11px] font-semibold ${
                            activeBalcony.isCovered
                              ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-transparent'
                              : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)]'
                          }`}
                        >
                          {lang === 'ar' ? 'مسقوفة' : 'Covered Roof'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBalcony(activeBalcony.id, {
                              hasColumns: !activeBalcony.hasColumns,
                            })
                          }
                          className={`self-end rounded-md border px-2 py-1 text-[11px] font-semibold ${
                            activeBalcony.hasColumns
                              ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-transparent'
                              : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)]'
                          }`}
                        >
                          {lang === 'ar' ? 'أعمدة' : 'Columns'}
                        </button>
                      </div>
                    </div>
                  );
                })() : activeAppliance && activeRoom ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--cad-ink)] truncate">
                          {lang === 'ar'
                            ? activeAppliance.nameAr
                            : activeAppliance.nameEn}
                        </p>
                        <p className="text-[11px] text-[var(--cad-ink-muted)]">
                          {lang === 'ar' ? activeRoom.nameAr : activeRoom.nameEn}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <QuantityPill
                          key={activeAppliance.instanceId}
                          value={activeAppliance.quantity}
                          min={0}
                          onChange={(nextQty) =>
                            nextQty > 0
                              ? onUpdateAppliance(
                                  activeRoom.id,
                                  activeAppliance.instanceId,
                                  { quantity: nextQty }
                                )
                              : onRemoveAppliance(
                                  activeRoom.id,
                                  activeAppliance.instanceId
                                )
                          }
                          size="xs"
                          decreaseLabel="Decrease quantity"
                          increaseLabel="Increase quantity"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            onRemoveAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId
                            )
                          }
                          className="h-7 w-7 rounded text-[var(--suncell-watermelon)] hover:bg-[var(--suncell-watermelon)]/15 flex items-center justify-center"
                          aria-label="Remove appliance"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <label className="space-y-0.5">
                        <span className="text-[11px] text-[var(--cad-ink-muted)]">
                          {t.studio.runWattsLabel}
                        </span>
                        <input
                          type="number"
                          min={5}
                          max={10000}
                          value={activeAppliance.runWatts}
                          onChange={(e) =>
                            onUpdateAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId,
                              { runWatts: Math.max(5, Number(e.target.value)) }
                            )
                          }
                          className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[var(--suncell-navy)] dark:text-[var(--suncell-lime)]"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-[var(--cad-ink-muted)]">
                          {t.studio.surgeWattsLabel}
                        </span>
                        <input
                          type="number"
                          min={5}
                          max={15000}
                          value={activeAppliance.surgeWatts}
                          onChange={(e) =>
                            onUpdateAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId,
                              { surgeWatts: Math.max(5, Number(e.target.value)) }
                            )
                          }
                          className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[#0369A1] dark:text-[#38BDF8]"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-[var(--cad-ink-muted)]">
                          {t.studio.dayHours}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={12}
                          step={0.5}
                          value={activeAppliance.dayHours}
                          onChange={(e) =>
                            onUpdateAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId,
                              {
                                dayHours: Math.min(
                                  12,
                                  Math.max(0, Number(e.target.value))
                                ),
                                period: 'custom',
                              }
                            )
                          }
                          className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[var(--cad-ink)]"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-[var(--cad-ink-muted)]">
                          {t.studio.nightHours}
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={12}
                          step={0.5}
                          value={activeAppliance.nightHours}
                          onChange={(e) =>
                            onUpdateAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId,
                              {
                                nightHours: Math.min(
                                  12,
                                  Math.max(0, Number(e.target.value))
                                ),
                                period: 'custom',
                              }
                            )
                          }
                          className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-2.5 py-1 font-mono-num font-bold text-[var(--cad-ink)]"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          ['day', t.studio.periodDay],
                          ['night', t.studio.periodNight],
                          ['continuous', t.studio.period24h],
                        ] as [OperatingPeriod, string][]
                      ).map(([periodKey, label]) => (
                        <button
                          key={periodKey}
                          type="button"
                          onClick={() =>
                            applyPeriodPreset(
                              activeRoom.id,
                              activeAppliance,
                              periodKey
                            )
                          }
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors border ${
                            activeAppliance.period === periodKey
                              ? 'bg-[var(--cad-toolbar-active-bg)] text-[var(--cad-toolbar-active-ink)] border-[var(--cad-toolbar-active-bg)]'
                              : 'bg-[var(--cad-subcard-bg)] border-[var(--cad-border)] text-[var(--cad-ink-muted)]'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : activeRoom ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    <label className="space-y-0.5">
                      <span className="text-[11px] text-[var(--cad-ink-muted)]">
                        {lang === 'ar' ? 'اسم الغرفة' : 'Room Label'}
                      </span>
                      <input
                        type="text"
                        value={lang === 'ar' ? activeRoom.nameAr : activeRoom.nameEn}
                        onChange={(e) =>
                          onUpdateRoom(
                            activeRoom.id,
                            lang === 'ar'
                              ? { nameAr: e.target.value }
                              : { nameEn: e.target.value }
                          )
                        }
                        className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-3 py-1 font-semibold text-[var(--cad-ink)]"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[11px] text-[var(--cad-ink-muted)]">
                        {t.studio.roomWidth}
                      </span>
                      <input
                        type="number"
                        min={2.5}
                        max={18}
                        step={0.5}
                        value={activeRoom.widthM}
                        onChange={(e) =>
                          onUpdateRoom(activeRoom.id, {
                            widthM: Math.max(2.5, Math.min(18, Number(e.target.value))),
                          })
                        }
                        className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-3 py-1 font-mono-num font-bold text-[#0369A1] dark:text-[#38BDF8]"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[11px] text-[var(--cad-ink-muted)]">
                        {t.studio.roomLength}
                      </span>
                      <input
                        type="number"
                        min={2.5}
                        max={14}
                        step={0.5}
                        value={activeRoom.heightM}
                        onChange={(e) =>
                          onUpdateRoom(activeRoom.id, {
                            heightM: Math.max(2.5, Math.min(14, Number(e.target.value))),
                          })
                        }
                        className="w-full rounded-md bg-[var(--cad-subcard-bg)] border border-[var(--cad-border)] px-3 py-1 font-mono-num font-bold text-[#B45309] dark:text-[#FFB000]"
                      />
                    </label>
                  </div>
                ) : null}
                </motion.div>
              </motion.div>
            )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. BOTTOM AUTOCAD COMMAND LINE & STATUS BAR */}
      <div className="pointer-events-auto absolute bottom-0 inset-x-0 z-30 bg-[var(--cad-statusbar-bg)] backdrop-blur-md border-t border-[var(--cad-statusbar-border)] px-3 py-1.5 flex items-center justify-between gap-3 text-[11px] font-mono-num shadow-[0_-8px_24px_-14px_rgba(10,25,47,0.12)] dark:shadow-none">
        {/* Interactive CAD Command Line */}
        <form
          onSubmit={handleCommandSubmit}
          className="flex items-center gap-2 min-w-0 flex-1"
        >
          <Terminal className="h-3.5 w-3.5 text-[#0369A1] dark:text-[#38BDF8] shrink-0" />
          <span className="text-[#0369A1] dark:text-[#38BDF8] font-bold shrink-0">
            Command:
          </span>
          <span className="text-[#0A192F] dark:text-[var(--suncell-lime)] font-semibold truncate hidden sm:inline">
            {commandLog}
          </span>
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="FIT / ROOM / SNAP / ORTHO / FOCUS..."
            aria-label="CAD Command Input"
            className="min-w-[110px] max-w-[240px] flex-1 bg-[#FAF7F0] dark:bg-[#081326] border border-[#D5CBB2] dark:border-[#1E3A5F] rounded px-2 py-0.5 text-[10.5px] text-[#0A192F] dark:text-white placeholder:text-[#4B5A73]/75 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#0369A1] dark:focus:border-[#38BDF8]"
          />
        </form>

        {/* CAD Mode Toggles & Zoom Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1">
            {statusChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={chip.onClick}
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors border ${
                  chip.active
                    ? 'bg-[#081326] text-[#D4F128] border-[#081326] dark:bg-[#38BDF8]/18 dark:text-[#38BDF8] dark:border-[#38BDF8]/45'
                    : 'bg-[#FAF7F0] text-[#4B5A73] border-[#E6DEC8] hover:text-[#0A192F] dark:bg-[#081326] dark:text-slate-400 dark:border-[#1E3A5F] dark:hover:text-slate-200'
                }`}
              >
                {chip.id}
              </button>
            ))}
          </div>

          <div className="h-3.5 w-px bg-[#D5CBB2] dark:bg-[#1E3A5F] hidden md:block" />

          <div className="flex items-center gap-1 text-[#0A192F] dark:text-slate-200">
            <button
              type="button"
              onClick={() => zoomAtCenter(0.85)}
              className="rounded p-1 hover:bg-[#EFE6D5] hover:text-[#0369A1] dark:hover:bg-[#0D2240] dark:hover:text-[#38BDF8]"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetZoom100}
              className="rounded px-1.5 py-0.5 hover:bg-[#EFE6D5] dark:hover:bg-[#0D2240] font-bold text-[#0A192F] dark:text-[var(--suncell-lime)]"
              title={t.studio.cadResetZoom}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => zoomAtCenter(1.18)}
              className="rounded p-1 hover:bg-[#EFE6D5] hover:text-[#0369A1] dark:hover:bg-[#0D2240] dark:hover:text-[#38BDF8]"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={fitFloorPlanToScreen}
              className="rounded px-2 py-0.5 bg-[#081326] text-[#D4F128] border border-[#081326] hover:bg-[#FF224C] hover:border-[#FF224C] hover:text-white dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] dark:border-[#38BDF8]/35 dark:hover:bg-[#38BDF8] dark:hover:text-[#081326] text-[10px] font-sans font-bold flex items-center gap-1 transition-colors"
              title={t.studio.cadFitScreen}
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">{t.studio.cadFitScreen}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5. SMART ROOM & ELEMENT CONTEXT MENU OVERLAY */}
      <AnimatePresence>
        {contextTarget && (
          <CadContextMenu
            key={contextTarget.openId}
            target={contextTarget}
            lang={lang}
            t={t}
            rooms={rooms}
            allowOverlap={allowRoomOverlap}
            onToggleAllowOverlap={() => setAllowRoomOverlap((prev) => !prev)}
            onSelectPresetRoom={handleSelectPresetRoom}
            onEditRoom={(roomId) => {
              onSelectRoom(roomId);
              onSelectAppliance(roomId, null);
              onSelectOpening(null);
              onSelectBalcony(null);
              setInspectorMinimized(false);
            }}
            onAddApplianceToRoom={(roomId, item) => {
              const targetRoom = rooms.find((r) => r.id === roomId);
              const slot = findNextFreeApplianceSlot(targetRoom?.appliances ?? []);
              onSelectRoom(roomId);
              onAddApplianceAt(roomId, item, slot.xRel, slot.yRel);
              setInspectorMinimized(false);
              setCommandLog(`_INSERT ${item.nameEn} (${item.runWatts}W)`);
            }}
            onDuplicateRoom={handleDuplicateRoom}
            onChangeRoomType={(roomId, roomType: RoomType) => {
              onCommitRoomPatch(roomId, { roomType });
              setCommandLog(`_ROOM_TYPE -> ${roomType}`);
            }}
            onRenameRoom={(roomId, nextName) => {
              onCommitRoomPatch(
                roomId,
                lang === 'ar' ? { nameAr: nextName } : { nameEn: nextName }
              );
              setCommandLog(`_RENAME_ROOM -> ${nextName}`);
            }}
            onDeleteRoom={(roomId) => {
              onDeleteRoom(roomId);
              if (selectedRoomId === roomId) {
                onSelectRoom(null);
                onSelectAppliance(null, null);
              }
              setCommandLog('_ERASE Deleted room');
            }}
            onEditAppliance={(roomId, instanceId) => {
              onSelectRoom(roomId);
              onSelectAppliance(roomId, instanceId);
              onSelectOpening(null);
              onSelectBalcony(null);
              setInspectorMinimized(false);
            }}
            onDuplicateAppliance={(roomId, instanceId) => {
              onDuplicateAppliance(roomId, instanceId);
              setCommandLog('_COPY_APPLIANCE');
            }}
            onReplaceAppliance={(roomId, instanceId, item) => {
              onReplaceAppliance(roomId, instanceId, item);
              setCommandLog(`_REPLACE_APPLIANCE -> ${item.nameEn} (${item.runWatts}W)`);
            }}
            onRemoveAppliance={(roomId, instanceId) => {
              onRemoveAppliance(roomId, instanceId);
              setCommandLog('_ERASE Removed appliance');
            }}
            onClose={() => setContextTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
