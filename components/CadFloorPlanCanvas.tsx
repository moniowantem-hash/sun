'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Layers,
  Magnet,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  Ruler,
  SlidersHorizontal,
  SquarePen,
  Terminal,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ApplianceCatalogItem,
  Language,
  OperatingPeriod,
  PlacedAppliance,
  RoomNode,
} from '@/lib/types';
import { APPLIANCE_CATALOG } from '@/lib/solar-data';
import { Translations } from '@/lib/i18n';

interface CadFloorPlanCanvasProps {
  lang: Language;
  t: Translations;
  rooms: RoomNode[];
  selectedRoomId: string | null;
  selectedApplianceId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  zenMode: boolean;
  leftDockExpanded: boolean;
  rightDockExpanded: boolean;
  onToggleZenMode: () => void;
  onSelectRoom: (roomId: string | null) => void;
  onSelectAppliance: (roomId: string | null, instanceId: string | null) => void;
  onAddRoomWithGeometry: (room: RoomNode) => void;
  onUpdateRoom: (roomId: string, patch: Partial<RoomNode>) => void;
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
  onRemoveAppliance: (roomId: string, instanceId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const PX_PER_METER = 64;
const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.5;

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

interface CadLayerState {
  walls: boolean;
  dimensions: boolean;
  feeders: boolean;
  appliances: boolean;
  grid: boolean;
}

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
      return 'NET';
    case 'water-heater':
      return 'HTR';
    case 'microwave':
      return 'MW';
    default:
      return 'DEV';
  }
}

function renderTopDownCadSymbol(catalogId: string, isSelected: boolean) {
  const stroke = isSelected ? '#FF2A55' : '#00E5FF';
  const accent = isSelected ? '#FF2A55' : '#DFFF00';
  const amber = isSelected ? '#FF2A55' : '#FFB000';

  switch (catalogId) {
    case 'ac-1ton':
    case 'ac-2ton':
      return (
        <g>
          <rect
            x={-19}
            y={-9}
            width={38}
            height={18}
            rx={2}
            fill="#141B24"
            stroke={stroke}
            strokeWidth={1.5}
          />
          <line x1={-14} y1={3} x2={14} y2={3} stroke={accent} strokeWidth={1.4} />
          <line x1={-11} y1={-3} x2={11} y2={-3} stroke={amber} strokeWidth={1} />
        </g>
      );
    case 'fridge':
    case 'display-chiller':
      return (
        <g>
          <rect
            x={-13}
            y={-13}
            width={26}
            height={26}
            rx={2}
            fill="#141B24"
            stroke={stroke}
            strokeWidth={1.5}
          />
          <line x1={0} y1={-13} x2={0} y2={13} stroke={stroke} strokeWidth={1} />
          <circle cx={-3.5} cy={0} r={1.6} fill={accent} />
          <circle cx={3.5} cy={0} r={1.6} fill={accent} />
        </g>
      );
    case 'washer':
      return (
        <g>
          <rect
            x={-13}
            y={-13}
            width={26}
            height={26}
            rx={2}
            fill="#141B24"
            stroke={stroke}
            strokeWidth={1.5}
          />
          <circle
            cx={0}
            cy={1}
            r={7}
            fill="none"
            stroke={accent}
            strokeWidth={1.5}
          />
        </g>
      );
    case 'water-pump':
      return (
        <g>
          <circle cx={0} cy={0} r={11.5} fill="#141B24" stroke={stroke} strokeWidth={1.5} />
          <path d="M-5,0 L5,0 M0,-5 L0,5" stroke={amber} strokeWidth={1.8} />
        </g>
      );
    case 'led-pack':
      return (
        <g>
          <circle cx={0} cy={0} r={9.5} fill="#141B24" stroke={amber} strokeWidth={1.6} />
          <circle cx={0} cy={0} r={3.5} fill={accent} />
          <line x1={-12} y1={0} x2={-9.5} y2={0} stroke={amber} strokeWidth={1} />
          <line x1={9.5} y1={0} x2={12} y2={0} stroke={amber} strokeWidth={1} />
          <line x1={0} y1={-12} x2={0} y2={-9.5} stroke={amber} strokeWidth={1} />
          <line x1={0} y1={9.5} x2={0} y2={12} stroke={amber} strokeWidth={1} />
        </g>
      );
    case 'smart-tv':
      return (
        <g>
          <rect
            x={-19}
            y={-6}
            width={38}
            height={12}
            rx={2}
            fill="#141B24"
            stroke={stroke}
            strokeWidth={1.5}
          />
          <line x1={-14} y1={0} x2={14} y2={0} stroke={accent} strokeWidth={1.2} />
        </g>
      );
    default:
      return (
        <g>
          <rect
            x={-11}
            y={-11}
            width={22}
            height={22}
            rx={2}
            fill="#141B24"
            stroke={stroke}
            strokeWidth={1.5}
          />
          <circle cx={0} cy={0} r={3.5} fill={accent} />
        </g>
      );
  }
}

export default function CadFloorPlanCanvas({
  lang,
  t,
  rooms,
  selectedRoomId,
  selectedApplianceId,
  canUndo,
  canRedo,
  zenMode,
  leftDockExpanded,
  rightDockExpanded,
  onToggleZenMode,
  onSelectRoom,
  onSelectAppliance,
  onAddRoomWithGeometry,
  onUpdateRoom,
  onDeleteRoom,
  onAddApplianceAt,
  onUpdateAppliance,
  onRemoveAppliance,
  onUndo,
  onRedo,
}: CadFloorPlanCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [tool, setTool] = useState<'select' | 'draw'>('select');
  const [workspacePreset, setWorkspacePreset] = useState<WorkspacePreset>(
    'AutoCAD Solar Workspace v2.6'
  );
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [orthoEnabled, setOrthoEnabled] = useState(true);
  const [polarEnabled, setPolarEnabled] = useState(true);
  const [osnapEnabled, setOsnapEnabled] = useState(true);
  const [is3DGrid, setIs3DGrid] = useState(false);

  const [layers, setLayers] = useState<CadLayerState>({
    walls: true,
    dimensions: true,
    feeders: true,
    appliances: true,
    grid: true,
  });
  const [layersMenuOpen, setLayersMenuOpen] = useState(false);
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

  const zoomRef = useRef(zoom);
  const panRef = useRef(pan);
  const hasAutoFittedRef = useRef(false);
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
  }, [onToggleZenMode]);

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

  const clientToMeters = (clientX: number, clientY: number, snap = true) => {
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
  };

  const handleWorkspaceChange = (preset: string) => {
    if (preset === 'FIT_RESET') {
      setLayers({
        walls: true,
        dimensions: true,
        feeders: true,
        appliances: true,
        grid: true,
      });
      setWorkspacePreset('AutoCAD Solar Workspace v2.6');
      fitFloorPlanToScreen();
      setCommandLog('_WORKSPACE_RESET ... Fit Extents');
      return;
    }

    const chosen = preset as WorkspacePreset;
    setWorkspacePreset(chosen);
    if (chosen === 'PV Schematic & Feeders') {
      setLayers({
        walls: true,
        dimensions: false,
        feeders: true,
        appliances: true,
        grid: true,
      });
      setCommandLog('_WORKSPACE PV_SCHEMATIC active');
    } else if (chosen === 'Architectural CAD Plan') {
      setLayers({
        walls: true,
        dimensions: true,
        feeders: false,
        appliances: true,
        grid: true,
      });
      setCommandLog('_WORKSPACE ARCHITECTURAL_CAD active');
    } else {
      setLayers({
        walls: true,
        dimensions: true,
        feeders: true,
        appliances: true,
        grid: true,
      });
      setCommandLog('_SUNCELL_CALC_LOADS ... Ready');
    }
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
      setLayers((l) => ({ ...l, grid: !l.grid }));
      setCommandLog(`_GRID ${!layers.grid ? 'ON' : 'OFF'}`);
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

  const handlePointerDownCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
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
    if (e.touches.length === 2) {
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
    pinchStateRef.current = null;
  };

  const handleDropOnCanvas = (e: React.DragEvent<SVGSVGElement>) => {
    e.preventDefault();
    setDropHoverRoomId(null);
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
    const pt = clientToMeters(e.clientX, e.clientY, false);
    const hovered = rooms.find(
      (r) =>
        pt.x >= r.xM &&
        pt.x <= r.xM + r.widthM &&
        pt.y >= r.yM &&
        pt.y <= r.yM + r.heightM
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
      active: layers.grid,
      onClick: () => {
        setLayers((l) => ({ ...l, grid: !l.grid }));
        setCommandLog(`_GRID ${!layers.grid ? 'ON' : 'OFF'}`);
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
      className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#0F1318] to-[#12171D] select-none"
    >
      {/* 1. INFINITE DARK AUTOCAD DRAFTING SVG WORKSPACE */}
      <svg
        ref={svgRef}
        className={`w-full h-full block touch-none ${cursorClass}`}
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
        onDragLeave={() => setDropHoverRoomId(null)}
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
              stroke="#00E5FF"
              strokeOpacity={0.055}
              strokeWidth={0.7}
              vectorEffect="non-scaling-stroke"
            />
            <circle cx={0} cy={0} r={0.9} fill="#00E5FF" fillOpacity={0.18} />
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
              stroke="#00E5FF"
              strokeOpacity={0.14}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M -3 0 L 3 0 M 0 -3 L 0 3"
              stroke="#00E5FF"
              strokeOpacity={0.32}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          </pattern>
        </defs>

        {/* Infinite Grid Plane */}
        {layers.grid && (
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
          <g pointerEvents="none" opacity={0.45}>
            <line
              x1={-40}
              y1={0}
              x2={40}
              y2={0}
              stroke="#FF2A55"
              strokeWidth={1.3}
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={0}
              y1={-40}
              x2={0}
              y2={40}
              stroke="#DFFF00"
              strokeWidth={1.3}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={6}
              y={-6}
              className="fill-[#00E5FF]/60 text-[9px] font-mono-num"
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
              fill="rgba(26, 33, 42, 0.45)"
              stroke="#00E5FF"
              strokeOpacity={0.35}
              strokeWidth={1.4}
              strokeDasharray="6 4"
            />
            <text
              x={8.9 * PX_PER_METER}
              y={6.2 * PX_PER_METER}
              textAnchor="middle"
              direction={lang === 'ar' ? 'rtl' : 'ltr'}
              className="fill-[#00E5FF] text-[12px] font-bold"
            >
              {t.studio.cadCorridorPvdb}
            </text>

            {/* PVDB Distribution Panel Block inside Corridor */}
            <g
              transform={`translate(${8.9 * PX_PER_METER}, ${6.9 * PX_PER_METER})`}
            >
              <rect
                x={-34}
                y={-15}
                width={68}
                height={30}
                rx={3}
                fill="#0F1318"
                stroke="#DFFF00"
                strokeWidth={1.6}
              />
              <line
                x1={-26}
                y1={-7}
                x2={26}
                y2={-7}
                stroke="#00E5FF"
                strokeWidth={1}
                strokeOpacity={0.7}
              />
              <text
                x={0}
                y={7}
                textAnchor="middle"
                className="fill-[#DFFF00] text-[10px] font-bold font-mono-num"
              >
                PVDB · 48V
              </text>
            </g>

            {/* 4.8m Dimension Span for Corridor / PVDB */}
            {layers.dimensions && (
              <g pointerEvents="none">
                <line
                  x1={6.5 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 4}
                  x2={6.5 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 22}
                  stroke="#FFB000"
                  strokeOpacity={0.55}
                  strokeWidth={1}
                />
                <line
                  x1={11.3 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 4}
                  x2={11.3 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 22}
                  stroke="#FFB000"
                  strokeOpacity={0.55}
                  strokeWidth={1}
                />
                <line
                  x1={6.5 * PX_PER_METER}
                  y1={7.8 * PX_PER_METER + 15}
                  x2={11.3 * PX_PER_METER}
                  y2={7.8 * PX_PER_METER + 15}
                  stroke="#FFB000"
                  strokeWidth={1.2}
                />
                {/* 45-degree architectural ticks */}
                <line
                  x1={6.5 * PX_PER_METER - 4}
                  y1={7.8 * PX_PER_METER + 19}
                  x2={6.5 * PX_PER_METER + 4}
                  y2={7.8 * PX_PER_METER + 11}
                  stroke="#FFB000"
                  strokeWidth={1.5}
                />
                <line
                  x1={11.3 * PX_PER_METER - 4}
                  y1={7.8 * PX_PER_METER + 19}
                  x2={11.3 * PX_PER_METER + 4}
                  y2={7.8 * PX_PER_METER + 11}
                  stroke="#FFB000"
                  strokeWidth={1.5}
                />
                <rect
                  x={8.9 * PX_PER_METER - 22}
                  y={7.8 * PX_PER_METER + 7}
                  width={44}
                  height={16}
                  fill="#0F1318"
                />
                <text
                  x={8.9 * PX_PER_METER}
                  y={7.8 * PX_PER_METER + 19}
                  textAnchor="middle"
                  className="fill-[#FFB000] text-[11px] font-mono-num font-semibold"
                >
                  4.8m
                </text>
              </g>
            )}
          </g>

          {/* Dashed Orthogonal Feeder Lines from PVDB to Rooms */}
          {layers.feeders &&
            rooms.map((room) => {
              const cx = (room.xM + room.widthM / 2) * PX_PER_METER;
              const cy = (room.yM + room.heightM / 2) * PX_PER_METER;
              const pvX = 8.9 * PX_PER_METER;
              const pvY = 6.9 * PX_PER_METER;
              return (
                <path
                  key={`feeder-${room.id}`}
                  d={`M ${pvX} ${pvY} L ${pvX} ${cy} L ${cx} ${cy}`}
                  fill="none"
                  stroke="#FFB000"
                  strokeWidth={1.3}
                  strokeDasharray="6 4"
                  strokeOpacity={0.55}
                  pointerEvents="none"
                />
              );
            })}

          {/* Architectural Rooms Layer */}
          {rooms.map((room) => {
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
            const deviceSuffix =
              lang === 'ar' && room.appliances.length >= 3 ? ' أجهزة' : '';
            const badgeText = `${(roomWh / 1000).toFixed(2)} kWh - ${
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
                      ? 'rgba(255, 42, 85, 0.18)'
                      : isSelected
                      ? 'rgba(0, 229, 255, 0.11)'
                      : 'rgba(26, 33, 42, 0.72)'
                  }
                  stroke={
                    isDropTarget
                      ? '#FF2A55'
                      : isSelected
                      ? '#DFFF00'
                      : layers.walls
                      ? '#00E5FF'
                      : 'transparent'
                  }
                  strokeWidth={isSelected ? 2.6 : 2}
                  className="cursor-move"
                  onPointerDown={(e) => {
                    if (spacePressed || e.button === 1 || tool !== 'select') return;
                    e.stopPropagation();
                    onSelectRoom(room.id);
                    onSelectAppliance(room.id, null);
                    setInspectorMinimized(false);
                    const pt = clientToMeters(e.clientX, e.clientY);
                    setDragAction({
                      type: 'move-room',
                      roomId: room.id,
                      startXM: pt.x,
                      startYM: pt.y,
                      origX: room.xM,
                      origY: room.yM,
                    });
                    setCommandLog(
                      `_MOVE Selected: ${
                        lang === 'ar' ? room.nameAr : room.nameEn
                      }`
                    );
                  }}
                />

                {/* CAD Double-Line Inner Wall & Door Swing */}
                {layers.walls && (
                  <>
                    <rect
                      x={rx + 5}
                      y={ry + 5}
                      width={Math.max(4, rw - 10)}
                      height={Math.max(4, rh - 10)}
                      fill="none"
                      stroke={isSelected ? '#DFFF00' : '#00E5FF'}
                      strokeOpacity={isSelected ? 0.65 : 0.28}
                      strokeWidth={1}
                      pointerEvents="none"
                    />
                    <g pointerEvents="none" opacity={0.8}>
                      <path
                        d={`M ${rx + 18} ${ry + rh} A 26 26 0 0 1 ${rx + 44} ${
                          ry + rh - 26
                        }`}
                        fill="none"
                        stroke="#FFB000"
                        strokeWidth={1.3}
                        strokeDasharray="3 2"
                      />
                      <line
                        x1={rx + 18}
                        y1={ry + rh}
                        x2={rx + 18}
                        y2={ry + rh - 26}
                        stroke="#00E5FF"
                        strokeWidth={1.5}
                      />
                    </g>
                  </>
                )}

                {/* Room Name & Exact Load Readout Plate */}
                <g pointerEvents="none">
                  <text
                    x={lang === 'ar' ? rx + rw - 14 : rx + 14}
                    y={ry + 24}
                    textAnchor={lang === 'ar' ? 'end' : 'start'}
                    direction={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="fill-white text-[13.5px] font-bold"
                  >
                    {lang === 'ar' ? room.nameAr : room.nameEn}
                  </text>
                  <rect
                    x={lang === 'ar' ? rx + rw - 134 : rx + 14}
                    y={ry + 31}
                    width={120}
                    height={20}
                    rx={3}
                    fill="#0F1318"
                    stroke="#00E5FF"
                    strokeOpacity={0.45}
                    strokeWidth={1}
                  />
                  <text
                    x={lang === 'ar' ? rx + rw - 74 : rx + 74}
                    y={ry + 44.5}
                    textAnchor="middle"
                    direction={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="fill-[#DFFF00] text-[10.5px] font-bold font-mono-num"
                  >
                    {badgeText}
                  </text>
                </g>

                {/* AutoCAD Architectural Dimension Lines, Extension Lines & 45° Ticks */}
                {layers.dimensions && (
                  <g pointerEvents="none">
                    {/* Top Horizontal Dimension */}
                    <line
                      x1={rx}
                      y1={ry - 3}
                      x2={rx}
                      y2={ry - 21}
                      stroke="#00E5FF"
                      strokeOpacity={0.5}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx + rw}
                      y1={ry - 3}
                      x2={rx + rw}
                      y2={ry - 21}
                      stroke="#00E5FF"
                      strokeOpacity={0.5}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx}
                      y1={ry - 14}
                      x2={rx + rw}
                      y2={ry - 14}
                      stroke="#00E5FF"
                      strokeOpacity={0.75}
                      strokeWidth={1.1}
                    />
                    <line
                      x1={rx - 4}
                      y1={ry - 10}
                      x2={rx + 4}
                      y2={ry - 18}
                      stroke="#00E5FF"
                      strokeWidth={1.4}
                    />
                    <line
                      x1={rx + rw - 4}
                      y1={ry - 10}
                      x2={rx + rw + 4}
                      y2={ry - 18}
                      stroke="#00E5FF"
                      strokeWidth={1.4}
                    />
                    <rect
                      x={rx + rw / 2 - 48}
                      y={ry - 22}
                      width={96}
                      height={15}
                      fill="#0F1318"
                    />
                    <text
                      x={rx + rw / 2}
                      y={ry - 11}
                      textAnchor="middle"
                      className="fill-[#00E5FF] text-[11px] font-mono-num font-semibold"
                    >
                      {room.widthM.toFixed(1)}m ({(room.widthM * room.heightM).toFixed(1)} m²)
                    </text>

                    {/* Left Vertical Dimension */}
                    <line
                      x1={rx - 3}
                      y1={ry}
                      x2={rx - 20}
                      y2={ry}
                      stroke="#FFB000"
                      strokeOpacity={0.45}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx - 3}
                      y1={ry + rh}
                      x2={rx - 20}
                      y2={ry + rh}
                      stroke="#FFB000"
                      strokeOpacity={0.45}
                      strokeWidth={1}
                    />
                    <line
                      x1={rx - 13}
                      y1={ry}
                      x2={rx - 13}
                      y2={ry + rh}
                      stroke="#FFB000"
                      strokeOpacity={0.65}
                      strokeWidth={1}
                    />
                    <rect
                      x={rx - 32}
                      y={ry + rh / 2 - 8}
                      width={34}
                      height={15}
                      fill="#0F1318"
                    />
                    <text
                      x={rx - 15}
                      y={ry + rh / 2 + 3}
                      textAnchor="middle"
                      className="fill-[#FFB000] text-[10.5px] font-mono-num font-semibold"
                    >
                      {room.heightM.toFixed(1)}m
                    </text>
                  </g>
                )}

                {/* Placed CAD Appliance Symbols */}
                {layers.appliances &&
                  room.appliances.map((app, idx) => {
                    const fallbackX = 0.25 + ((idx * 0.26) % 0.6);
                    const fallbackY = 0.38 + (Math.floor(idx / 3) * 0.26) % 0.44;
                    const ax = rx + (app.xRel ?? fallbackX) * rw;
                    const ay = ry + (app.yRel ?? fallbackY) * rh;
                    const appSelected =
                      isSelected && selectedApplianceId === app.instanceId;
                    const shortTag = getShortCadTag(app.catalogId);

                    return (
                      <g
                        key={app.instanceId}
                        transform={`translate(${ax}, ${ay})`}
                        className="cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => {
                          if (spacePressed || e.button === 1 || tool !== 'select') return;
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
                        {appSelected && (
                          <circle
                            cx={0}
                            cy={0}
                            r={24}
                            fill="rgba(255, 42, 85, 0.16)"
                            stroke="#FF2A55"
                            strokeWidth={1.5}
                            strokeDasharray="3 2"
                          />
                        )}
                        {renderTopDownCadSymbol(app.catalogId, appSelected)}
                        <rect
                          x={-34}
                          y={14}
                          width={68}
                          height={15}
                          rx={2}
                          fill={appSelected ? '#FF2A55' : '#0F1318'}
                          stroke={appSelected ? '#FF2A55' : '#263140'}
                          strokeWidth={1}
                        />
                        <text
                          x={0}
                          y={24.5}
                          textAnchor="middle"
                          className="fill-[#E2E8F0] text-[9.5px] font-bold font-mono-num"
                        >
                          {shortTag} {app.runWatts * app.quantity}W
                          {app.quantity > 1 ? ` ×${app.quantity}` : ''}
                        </text>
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
                    fill="#FF2A55"
                    stroke="#DFFF00"
                    strokeWidth={1.5}
                    className="cursor-nwse-resize"
                    onPointerDown={(e) => {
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

          {/* Live Rubberband Box when Drawing a New Room */}
          {dragAction.type === 'draw-room' && (
            <g pointerEvents="none">
              <rect
                x={Math.min(dragAction.startXM, dragAction.currXM) * PX_PER_METER}
                y={Math.min(dragAction.startYM, dragAction.currYM) * PX_PER_METER}
                width={Math.abs(dragAction.currXM - dragAction.startXM) * PX_PER_METER}
                height={Math.abs(dragAction.currYM - dragAction.startYM) * PX_PER_METER}
                fill="rgba(0, 229, 255, 0.14)"
                stroke="#DFFF00"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
              <text
                x={((dragAction.startXM + dragAction.currXM) / 2) * PX_PER_METER}
                y={((dragAction.startYM + dragAction.currYM) / 2) * PX_PER_METER}
                textAnchor="middle"
                className="fill-[#DFFF00] text-xs font-bold font-mono-num"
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
              stroke={zenMode || tool === 'draw' ? '#DFFF00' : '#00E5FF'}
              strokeOpacity={zenMode || tool === 'draw' ? 0.45 : 0.18}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            <line
              x1={cursorScreen.x}
              y1={0}
              x2={cursorScreen.x}
              y2="100%"
              stroke={zenMode || tool === 'draw' ? '#DFFF00' : '#00E5FF'}
              strokeOpacity={zenMode || tool === 'draw' ? 0.45 : 0.18}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
          </g>
        )}
      </svg>

      {/* 2. TOP AUTOCAD WORKSTATION DRAFTING TOOLBAR */}
      <div className="pointer-events-auto absolute top-0 inset-x-0 z-30 bg-[#1A212A]/95 backdrop-blur-md border-b border-[#2A3544] px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto cad-scrollbar">
        {/* Top-Left: AutoCAD Solar Workspace v2.6 Selector */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1">
            <span className="h-2 w-2 rounded-sm bg-[#00E5FF] shrink-0" />
            <select
              value={workspacePreset}
              onChange={(e) => handleWorkspaceChange(e.target.value)}
              aria-label={t.studio.cadWorkspaceTitle}
              className="bg-transparent text-[11px] font-bold text-[#E2E8F0] focus:outline-none cursor-pointer"
            >
              <option value="AutoCAD Solar Workspace v2.6" className="bg-[#1A212A] text-white">
                AutoCAD Solar Workspace v2.6
              </option>
              <option value="PV Schematic & Feeders" className="bg-[#1A212A] text-white">
                PV Schematic &amp; Feeders
              </option>
              <option value="Architectural CAD Plan" className="bg-[#1A212A] text-white">
                Architectural CAD Plan
              </option>
              <option value="FIT_RESET" className="bg-[#1A212A] text-[#DFFF00]">
                ↺ Reset &amp; Fit Extents
              </option>
            </select>
          </div>
        </div>

        {/* Center: CAD Drafting Tools */}
        {zenMode ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleZenMode}
              className="rounded-md bg-[#DFFF00] text-[#0F1318] px-3 py-1 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{t.studio.cadExitZen}</span>
            </button>
            <button
              type="button"
              onClick={fitFloorPlanToScreen}
              className="rounded-md bg-[#0F1318] border border-[#2C3848] px-3 py-1 text-xs font-semibold text-[#00E5FF] flex items-center gap-1 whitespace-nowrap"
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
                  ? 'bg-[#00E5FF] text-[#0F1318]'
                  : 'bg-[#0F1318] text-slate-200 border border-[#2C3848] hover:border-[#00E5FF]/50'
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
                  ? 'bg-[#FF2A55] text-white'
                  : 'bg-[#0F1318] text-slate-200 border border-[#2C3848] hover:border-[#FF2A55]/50'
              }`}
            >
              <SquarePen className="h-3.5 w-3.5" />
              <span>{t.studio.cadDrawRoom}</span>
            </button>

            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value !== '') {
                  handleAddPresetRoom(Number(e.target.value));
                  e.target.value = '';
                }
              }}
              aria-label={t.studio.cadPresetRooms}
              className="rounded-md bg-[#0F1318] border border-[#2C3848] px-2 py-1 text-[11px] font-semibold text-[#DFFF00] shrink-0"
            >
              <option value="" disabled>
                + {t.studio.cadPresetRooms}
              </option>
              {PRESET_ROOM_TEMPLATES.map((tpl, i) => (
                <option key={tpl.labelEn} value={i} className="bg-[#1A212A] text-white">
                  {lang === 'ar' ? tpl.labelAr : tpl.labelEn} ({tpl.w}×{tpl.h}m)
                </option>
              ))}
            </select>

            <div className="h-4 w-px bg-[#2C3848] mx-0.5 shrink-0" />

            <button
              type="button"
              onClick={() => setSnapEnabled((s) => !s)}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                snapEnabled
                  ? 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/50'
                  : 'bg-[#0F1318] text-slate-400 border-[#2C3848]'
              }`}
            >
              <Magnet className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.studio.cadSnapGrid}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setLayers((l) => ({ ...l, dimensions: !l.dimensions }))
              }
              className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 border ${
                layers.dimensions
                  ? 'bg-[#FFB000]/15 text-[#FFB000] border-[#FFB000]/50'
                  : 'bg-[#0F1318] text-slate-400 border-[#2C3848]'
              }`}
            >
              <Ruler className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.studio.cadDimensions}</span>
            </button>

            {/* Layers Manager Toggle */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setLayersMenuOpen((v) => !v)}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap border ${
                  layersMenuOpen
                    ? 'bg-[#DFFF00] text-[#0F1318] border-[#DFFF00]'
                    : 'bg-[#0F1318] text-slate-200 border-[#2C3848] hover:border-[#00E5FF]/50'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{t.studio.cadLayers}</span>
              </button>

              {layersMenuOpen && (
                <div
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  className="absolute top-9 start-0 w-52 rounded-lg bg-[#1A212A] border border-[#2C3848] shadow-2xl p-2 space-y-1 z-50"
                >
                  {(
                    [
                      ['walls', lang === 'ar' ? 'الجدران والأبواب' : 'Walls & Doors', '#00E5FF'],
                      ['dimensions', lang === 'ar' ? 'الأبعاد والمساحات' : 'Dimensions & Area', '#FFB000'],
                      ['feeders', lang === 'ar' ? 'مسارات PVDB' : 'PVDB Feeders', '#DFFF00'],
                      ['appliances', lang === 'ar' ? 'رموز الأجهزة' : 'Appliance Blocks', '#FF2A55'],
                      ['grid', lang === 'ar' ? 'الشبكة الهندسية' : 'Coordinate Matrix', '#94A3B8'],
                    ] as [keyof CadLayerState, string, string][]
                  ).map(([key, label, swatch]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className="w-full flex items-center justify-between rounded px-2 py-1 text-[11px] text-slate-200 hover:bg-[#0F1318]"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-sm"
                          style={{ backgroundColor: swatch }}
                        />
                        <span>{label}</span>
                      </span>
                      <span className="font-mono-num text-[10px] text-[#00E5FF]">
                        {layers[key] ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Undo / Redo */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="rounded-md bg-[#0F1318] border border-[#2C3848] p-1 text-slate-200 disabled:opacity-30 hover:border-[#00E5FF]/50"
                aria-label={t.studio.cadUndo}
                title={t.studio.cadUndo}
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="rounded-md bg-[#0F1318] border border-[#2C3848] p-1 text-slate-200 disabled:opacity-30 hover:border-[#00E5FF]/50"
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
              className="rounded-md bg-[#0F1318] hover:bg-[#FF2A55]/15 border border-[#2C3848] hover:border-[#FF2A55]/60 px-2.5 py-1 text-[11px] font-semibold text-white flex items-center gap-1 whitespace-nowrap shrink-0"
              title={`${t.studio.cadZenMode} (Tab)`}
            >
              <EyeOff className="h-3.5 w-3.5 text-[#FF2A55]" />
              <span>{t.studio.cadZenMode}</span>
            </button>
          </div>
        )}

        {/* Top-Right: Live CAD Coordinate & Mode Readout */}
        <div className="hidden md:flex items-center gap-2 rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1 font-mono-num text-[10.5px] text-slate-300 whitespace-nowrap shrink-0">
          <span className="text-[#00E5FF]">X: {cursorMeters.x.toFixed(1)}m</span>
          <span className="text-slate-600">|</span>
          <span className="text-[#00E5FF]">Y: {cursorMeters.y.toFixed(1)}m</span>
          <span className="text-slate-600">|</span>
          <span className="text-[#FFB000]">GRID 0.5m</span>
          <span className="text-slate-600">|</span>
          <span className={orthoEnabled ? 'text-[#DFFF00]' : 'text-slate-500'}>
            ORTHO
          </span>
          <span className="text-slate-600">|</span>
          <span className={snapEnabled ? 'text-[#DFFF00]' : 'text-slate-500'}>
            SNAP
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-bold text-white">{Math.round(zoom * 100)}%</span>
        </div>
      </div>

      {/* Draw Mode Banner */}
      {tool === 'draw' && !zenMode && (
        <div className="pointer-events-none absolute top-13 inset-x-0 z-20 flex justify-center">
          <div className="rounded-md bg-[#FF2A55] text-white px-3.5 py-1 text-xs font-semibold shadow-lg flex items-center gap-3">
            <span>{t.studio.cadDrawHint}</span>
            <span className="font-mono-num">
              {cursorMeters.x.toFixed(1)}m, {cursorMeters.y.toFixed(1)}m
            </span>
          </div>
        </div>
      )}

      {/* 3. CONTEXTUAL FLOATING CAD PROPERTY INSPECTOR */}
      <AnimatePresence>
        {!zenMode && (activeRoom || activeAppliance) && (
          <motion.div
            key="cad-inspector"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 w-[calc(100vw-1.5rem)] max-w-[520px]"
          >
            {inspectorMinimized ? (
              <div className="mx-auto w-fit rounded-lg bg-[#1A212A]/95 backdrop-blur-md border border-[#2C3848] shadow-2xl px-3.5 py-1.5 flex items-center gap-2.5 text-xs">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#00E5FF]" />
                <span className="font-bold text-white truncate max-w-[180px]">
                  {activeAppliance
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
                  className="rounded p-1 text-slate-300 hover:bg-[#0F1318]"
                  aria-label={t.studio.hudExpand}
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectAppliance(null, null);
                    onSelectRoom(null);
                  }}
                  className="rounded p-1 hover:bg-[#FF2A55]/15 text-[#FF2A55]"
                  aria-label="Close inspector"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-[#1A212A]/95 backdrop-blur-md border border-[#2C3848] shadow-2xl p-3.5 space-y-2.5 text-slate-100">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-6 w-6 rounded bg-[#0F1318] border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center shrink-0">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-xs font-bold text-[#00E5FF] truncate">
                      {t.studio.inspectorTitle} ·{' '}
                      {activeAppliance
                        ? t.studio.inspectorAppliance
                        : t.studio.inspectorRoom}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {activeRoom && !activeAppliance && rooms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteRoom(activeRoom.id);
                          onSelectRoom(null);
                          setCommandLog('_ERASE Deleted room');
                        }}
                        className="rounded px-2 py-1 text-[11px] font-bold text-[#FF2A55] hover:bg-[#FF2A55]/15 flex items-center gap-1"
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
                      className="rounded p-1 text-slate-300 hover:bg-[#0F1318]"
                      aria-label={t.studio.hudMinimize}
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectAppliance(null, null);
                        onSelectRoom(null);
                      }}
                      className="rounded p-1 text-slate-300 hover:bg-[#FF2A55]/15 hover:text-[#FF2A55]"
                      aria-label="Close inspector"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {activeAppliance && activeRoom ? (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">
                          {lang === 'ar'
                            ? activeAppliance.nameAr
                            : activeAppliance.nameEn}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {lang === 'ar' ? activeRoom.nameAr : activeRoom.nameEn}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 rounded-md bg-[#0F1318] border border-[#2C3848] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              activeAppliance.quantity > 1
                                ? onUpdateAppliance(
                                    activeRoom.id,
                                    activeAppliance.instanceId,
                                    { quantity: activeAppliance.quantity - 1 }
                                  )
                                : onRemoveAppliance(
                                    activeRoom.id,
                                    activeAppliance.instanceId
                                  )
                            }
                            className="h-5 w-5 rounded bg-[#1A212A] flex items-center justify-center hover:text-[#00E5FF]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-mono-num text-xs font-bold px-1.5 text-[#DFFF00]">
                            {activeAppliance.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateAppliance(
                                activeRoom.id,
                                activeAppliance.instanceId,
                                { quantity: activeAppliance.quantity + 1 }
                              )
                            }
                            className="h-5 w-5 rounded bg-[#1A212A] flex items-center justify-center hover:text-[#00E5FF]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onRemoveAppliance(
                              activeRoom.id,
                              activeAppliance.instanceId
                            )
                          }
                          className="h-7 w-7 rounded text-[#FF2A55] hover:bg-[#FF2A55]/15 flex items-center justify-center"
                          aria-label="Remove appliance"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <label className="space-y-0.5">
                        <span className="text-[11px] text-slate-400">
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
                          className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1 font-mono-num font-bold text-[#DFFF00]"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-slate-400">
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
                          className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1 font-mono-num font-bold text-[#00E5FF]"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-slate-400">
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
                          className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1 font-mono-num font-bold text-white"
                        />
                      </label>

                      <label className="space-y-0.5">
                        <span className="text-[11px] text-slate-400">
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
                          className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-2.5 py-1 font-mono-num font-bold text-white"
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
                              ? 'bg-[#00E5FF] text-[#0F1318] border-[#00E5FF]'
                              : 'bg-[#0F1318] border-[#2C3848] text-slate-300'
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
                      <span className="text-[11px] text-slate-400">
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
                        className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-3 py-1 font-semibold text-white"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[11px] text-slate-400">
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
                        className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-3 py-1 font-mono-num font-bold text-[#00E5FF]"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[11px] text-slate-400">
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
                        className="w-full rounded-md bg-[#0F1318] border border-[#2C3848] px-3 py-1 font-mono-num font-bold text-[#FFB000]"
                      />
                    </label>
                  </div>
                ) : null}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. BOTTOM AUTOCAD COMMAND LINE & STATUS BAR */}
      <div className="pointer-events-auto absolute bottom-0 inset-x-0 z-30 bg-[#141A22]/96 backdrop-blur-md border-t border-[#2A3544] px-3 py-1.5 flex items-center justify-between gap-3 text-[11px] font-mono-num">
        {/* Interactive CAD Command Line */}
        <form
          onSubmit={handleCommandSubmit}
          className="flex items-center gap-2 min-w-0 flex-1"
        >
          <Terminal className="h-3.5 w-3.5 text-[#00E5FF] shrink-0" />
          <span className="text-[#00E5FF] font-bold shrink-0">Command:</span>
          <span className="text-[#DFFF00] truncate hidden sm:inline">
            {commandLog}
          </span>
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="FIT / ROOM / SNAP / ORTHO / FOCUS..."
            aria-label="CAD Command Input"
            className="min-w-[110px] max-w-[240px] flex-1 bg-[#0F1318] border border-[#263140] rounded px-2 py-0.5 text-[10.5px] text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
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
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                  chip.active
                    ? 'bg-[#00E5FF]/18 text-[#00E5FF] border border-[#00E5FF]/45'
                    : 'bg-[#0F1318] text-slate-500 border border-[#263140] hover:text-slate-300'
                }`}
              >
                {chip.id}
              </button>
            ))}
          </div>

          <div className="h-3.5 w-px bg-[#2A3544] hidden md:block" />

          <div className="flex items-center gap-1 text-slate-200">
            <button
              type="button"
              onClick={() => zoomAtCenter(0.85)}
              className="rounded p-1 hover:bg-[#1A212A] hover:text-[#00E5FF]"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetZoom100}
              className="rounded px-1.5 py-0.5 hover:bg-[#1A212A] font-bold text-[#DFFF00]"
              title={t.studio.cadResetZoom}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => zoomAtCenter(1.18)}
              className="rounded p-1 hover:bg-[#1A212A] hover:text-[#00E5FF]"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={fitFloorPlanToScreen}
              className="rounded px-2 py-0.5 bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/35 hover:bg-[#00E5FF] hover:text-[#0F1318] text-[10px] font-sans font-bold flex items-center gap-1 transition-colors"
              title={t.studio.cadFitScreen}
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">{t.studio.cadFitScreen}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
