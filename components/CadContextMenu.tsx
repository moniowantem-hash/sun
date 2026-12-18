'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Bath,
  BedDouble,
  BedSingle,
  Briefcase,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Maximize2,
  Pencil,
  PlusCircle,
  Power,
  RefreshCw,
  Search,
  Shirt,
  SlidersHorizontal,
  Sofa,
  Sparkles,
  SunMedium,
  Tag,
  Trash2,
  UtensilsCrossed,
  WashingMachine,
  Zap,
} from 'lucide-react';
import {
  ApplianceCatalogItem,
  Language,
  PlacedAppliance,
  RoomNode,
  RoomType,
} from '@/lib/types';
import {
  ALL_CONTEXT_APPLIANCE_OPTIONS,
  ROOM_TYPE_META,
  SMART_ROOM_PRESETS,
  SmartRoomPreset,
} from '@/lib/room-presets';
import { Translations } from '@/lib/i18n';
import {
  getCardDealAnimate,
  getCardDealInitial,
  STUDIO_EASE_FOLD,
  STUDIO_EASE_OUT,
} from '@/lib/studio-motion';

export type CadContextTarget =
  | {
      kind: 'grid';
      openId: string;
      clientX: number;
      clientY: number;
      worldXM: number;
      worldYM: number;
    }
  | {
      kind: 'room';
      openId: string;
      clientX: number;
      clientY: number;
      roomId: string;
    }
  | {
      kind: 'appliance';
      openId: string;
      clientX: number;
      clientY: number;
      roomId: string;
      instanceId: string;
    };

type MenuSubview =
  | 'root'
  | 'add-appliance'
  | 'change-type'
  | 'rename'
  | 'replace-appliance';

interface CadContextMenuProps {
  target: CadContextTarget;
  lang: Language;
  t: Translations;
  rooms: RoomNode[];
  masterPower: boolean;
  allowOverlap: boolean;
  onToggleAllowOverlap: () => void;
  onFitPlan: () => void;
  onToggleMasterPower: () => void;
  onSelectPresetRoom: (
    preset: SmartRoomPreset,
    worldXM: number,
    worldYM: number
  ) => void;
  onEditRoom: (roomId: string) => void;
  onAddApplianceToRoom: (roomId: string, item: ApplianceCatalogItem) => void;
  onDuplicateRoom: (roomId: string) => void;
  onChangeRoomType: (roomId: string, roomType: RoomType) => void;
  onRenameRoom: (roomId: string, nextName: string) => void;
  onDeleteRoom: (roomId: string) => void;
  onEditAppliance: (roomId: string, instanceId: string) => void;
  onDuplicateAppliance: (roomId: string, instanceId: string) => void;
  onReplaceAppliance: (
    roomId: string,
    instanceId: string,
    item: ApplianceCatalogItem
  ) => void;
  onRemoveAppliance: (roomId: string, instanceId: string) => void;
  onClose: () => void;
}

function renderPresetRoomIcon(iconKey: SmartRoomPreset['iconKey']) {
  const cls = 'h-4 w-4 shrink-0';
  switch (iconKey) {
    case 'living':
      return <Sofa className={cls} />;
    case 'master_bedroom':
      return <BedDouble className={cls} />;
    case 'bedroom':
      return <BedSingle className={cls} />;
    case 'kitchen':
      return <UtensilsCrossed className={cls} />;
    case 'bathroom':
      return <Bath className={cls} />;
    case 'dressing':
      return <Shirt className={cls} />;
    case 'laundry':
      return <WashingMachine className={cls} />;
    case 'office':
      return <Briefcase className={cls} />;
    case 'garage':
      return <Car className={cls} />;
    case 'balcony':
      return <SunMedium className={cls} />;
  }
}

export default function CadContextMenu({
  target,
  lang,
  t,
  rooms,
  masterPower,
  allowOverlap,
  onToggleAllowOverlap,
  onFitPlan,
  onToggleMasterPower,
  onSelectPresetRoom,
  onEditRoom,
  onAddApplianceToRoom,
  onDuplicateRoom,
  onChangeRoomType,
  onRenameRoom,
  onDeleteRoom,
  onEditAppliance,
  onDuplicateAppliance,
  onReplaceAppliance,
  onRemoveAppliance,
  onClose,
}: CadContextMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const renameInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const targetRoom: RoomNode | null =
    target.kind === 'room' || target.kind === 'appliance'
      ? rooms.find((r) => r.id === target.roomId) ?? null
      : null;

  const targetAppliance: PlacedAppliance | null =
    target.kind === 'appliance' && targetRoom
      ? targetRoom.appliances.find((a) => a.instanceId === target.instanceId) ??
        null
      : null;

  const [subview, setSubview] = useState<MenuSubview>('root');
  const [searchTerm, setSearchTerm] = useState('');
  const [renameDraft, setRenameDraft] = useState(() =>
    targetRoom ? (lang === 'ar' ? targetRoom.nameAr : targetRoom.nameEn) : ''
  );

  // Clamp floating menu inside visible viewport after any subview/content resize
  const clampToViewport = () => {
    const el = menuRef.current;
    if (!el || typeof window === 'undefined') return;
    const pad = 12;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = target.clientX;
    let top = target.clientY;

    if (left + rect.width > vw - pad) {
      left = Math.max(pad, vw - rect.width - pad);
    }
    if (left < pad) left = pad;

    if (top + rect.height > vh - pad) {
      top = Math.max(pad, vh - rect.height - pad);
    }
    if (top < pad) top = pad;

    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  };

  useLayoutEffect(() => {
    clampToViewport();
  });

  useEffect(() => {
    const handlePointerDownOutside = (e: PointerEvent) => {
      const el = menuRef.current;
      if (el && e.target instanceof Node && !el.contains(e.target)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (subview !== 'root') {
          setSubview('root');
          setSearchTerm('');
        } else {
          onClose();
        }
        return;
      }

      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'Home' ||
        e.key === 'End'
      ) {
        const el = menuRef.current;
        if (!el) return;
        const active = document.activeElement;
        if (active instanceof HTMLInputElement) return;
        const items = Array.from(
          el.querySelectorAll<HTMLButtonElement>(
            'button[data-ctx-item="true"]:not(:disabled)'
          )
        );
        if (items.length === 0) return;
        e.preventDefault();
        const currentIdx = items.findIndex((btn) => btn === active);
        let nextIdx = 0;
        if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = items.length - 1;
        else if (e.key === 'ArrowDown') {
          nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
        } else {
          nextIdx =
            currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
        }
        items[nextIdx]?.focus();
      }
    };

    const handleWindowResize = () => onClose();

    window.addEventListener('pointerdown', handlePointerDownOutside, true);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleWindowResize);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDownOutside, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [onClose, subview]);

  useEffect(() => {
    if (subview === 'rename') {
      requestAnimationFrame(() => {
        renameInputRef.current?.focus();
        renameInputRef.current?.select();
      });
    } else if (subview === 'add-appliance' || subview === 'replace-appliance') {
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [subview]);

  const filteredApplianceOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return ALL_CONTEXT_APPLIANCE_OPTIONS;
    return ALL_CONTEXT_APPLIANCE_OPTIONS.filter(
      (item) =>
        item.nameEn.toLowerCase().includes(q) ||
        item.nameAr.toLowerCase().includes(q) ||
        `${item.runWatts}w`.includes(q)
    );
  }, [searchTerm]);

  const roomCanDelete = rooms.length > 1;
  const roomWatts = targetRoom
    ? targetRoom.appliances.reduce((s, a) => s + a.runWatts * a.quantity, 0)
    : 0;

  return (
    <motion.div
      ref={menuRef}
      role="menu"
      aria-label={
        target.kind === 'grid'
          ? t.studio.ctxAddRoomTitle
          : target.kind === 'room'
          ? t.studio.ctxRoomMenuTitle
          : t.studio.ctxApplianceMenuTitle
      }
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: 'fixed',
        left: target.clientX,
        top: target.clientY,
        transformOrigin: 'top left',
      }}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.92, y: -4 }
      }
      animate={
        prefersReducedMotion
          ? { opacity: 1, transition: { duration: 0.12 } }
          : {
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { duration: 0.22, ease: STUDIO_EASE_OUT },
            }
      }
      exit={
        prefersReducedMotion
          ? { opacity: 0, transition: { duration: 0.09 } }
          : {
              opacity: 0,
              scale: 0.94,
              y: -3,
              transition: { duration: 0.14, ease: STUDIO_EASE_FOLD },
            }
      }
      className="z-[90] w-[296px] sm:w-[316px] rounded-2xl border border-[#FAF6F0]/15 bg-[#0A192F]/97 text-[#FAF6F0] shadow-[0_24px_56px_-14px_rgba(5,14,29,0.78),0_0_0_1px_rgba(255,176,0,0.16)] backdrop-blur-xl overflow-hidden select-none"
    >
      {/* Top SunCell Navy & Gold Accent Header */}
      <div className="bg-[#07162B] px-3.5 py-2.5 border-b border-[#FAF6F0]/12 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {subview !== 'root' ? (
            <button
              type="button"
              onClick={() => {
                setSubview('root');
                setSearchTerm('');
              }}
              className="h-6 w-6 rounded-lg bg-white/10 hover:bg-[#D4F128] text-[#D4F128] hover:text-[#071E3D] flex items-center justify-center transition-colors shrink-0"
              aria-label={t.studio.ctxBack}
            >
              <ChevronLeft className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          ) : (
            <span className="h-6 w-6 rounded-lg bg-[#D4F128]/15 border border-[#D4F128]/40 text-[#D4F128] flex items-center justify-center shrink-0">
              {target.kind === 'grid' ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : target.kind === 'room' ? (
                <SlidersHorizontal className="h-3.5 w-3.5" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-xs font-extrabold tracking-tight text-white truncate">
              {target.kind === 'grid'
                ? t.studio.ctxAddRoomTitle
                : target.kind === 'room'
                ? targetRoom
                  ? lang === 'ar'
                    ? targetRoom.nameAr
                    : targetRoom.nameEn
                  : t.studio.ctxRoomMenuTitle
                : targetAppliance
                ? lang === 'ar'
                  ? targetAppliance.nameAr
                  : targetAppliance.nameEn
                : t.studio.ctxApplianceMenuTitle}
            </p>
            <p className="text-[10px] font-mono-num text-[#FFB000] truncate">
              {target.kind === 'grid'
                ? `${target.worldXM.toFixed(1)}m, ${target.worldYM.toFixed(1)}m`
                : target.kind === 'room' && targetRoom
                ? `${targetRoom.widthM.toFixed(1)}×${targetRoom.heightM.toFixed(1)}m · ${roomWatts}W`
                : targetAppliance
                ? `${targetAppliance.runWatts}W · ${targetAppliance.quantity}×`
                : ''}
            </p>
          </div>
        </div>

        {target.kind === 'grid' && (
          <button
            type="button"
            onClick={onToggleAllowOverlap}
            className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold border transition-colors shrink-0 ${
              allowOverlap
                ? 'bg-[#FFB000]/20 text-[#FFB000] border-[#FFB000]/50'
                : 'bg-[#D4F128]/15 text-[#D4F128] border-[#D4F128]/45'
            }`}
            title={
              allowOverlap ? t.studio.ctxAllowOverlap : t.studio.ctxPreventOverlap
            }
          >
            {allowOverlap ? t.studio.ctxAllowOverlap : t.studio.ctxPreventOverlap}
          </button>
        )}
      </div>

      {/* GRID RIGHT-CLICK: 10 SMART ROOM PRESETS */}
      {target.kind === 'grid' && (
        <div className="p-1.5 max-h-[54vh] overflow-y-auto cad-scrollbar space-y-0.5">
          {SMART_ROOM_PRESETS.map((preset, idx) => {
            const totalPresetWatts = preset.appliances.reduce(
              (s, a) => s + a.runWatts,
              0
            );
            return (
              <motion.button
                key={preset.id}
                type="button"
                role="menuitem"
                data-ctx-item="true"
                initial={getCardDealInitial(prefersReducedMotion)}
                animate={getCardDealAnimate(idx, prefersReducedMotion, 0.02, 0.018)}
                onClick={() => {
                  onSelectPresetRoom(preset, target.worldXM, target.worldYM);
                  onClose();
                }}
                className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2.5 text-start text-[#FAF6F0] transition-all duration-150 hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] hover:translate-x-0.5 rtl:hover:-translate-x-0.5 focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="h-7 w-7 rounded-lg bg-[#FAF6F0]/8 border border-[#FAF6F0]/14 text-[#C6FF1A] group-hover:bg-[#C6FF1A] group-hover:border-[#C6FF1A] group-hover:text-[#0A192F] flex items-center justify-center transition-colors shrink-0">
                    {renderPresetRoomIcon(preset.iconKey)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold leading-tight truncate">
                      {lang === 'ar' ? preset.nameAr : preset.nameEn}
                    </p>
                    <p className="text-[10px] font-mono-num text-[#FAF6F0]/60 group-hover:text-[#FAF6F0]/85 truncate">
                      {preset.appliances.length} {t.studio.ctxPresetDevicesLabel} ·{' '}
                      {preset.widthM}×{preset.heightM}m
                    </p>
                  </div>
                </div>

                <span className="rounded-md px-1.5 py-0.5 text-[10px] font-mono-num font-bold bg-[#FAF6F0]/8 border border-[#FAF6F0]/14 text-[#FFB000] group-hover:bg-[#C6FF1A] group-hover:text-[#0A192F] group-hover:border-transparent shrink-0 transition-colors">
                  {totalPresetWatts}W
                </span>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* EXISTING ROOM CONTEXT MENU */}
      {target.kind === 'room' && targetRoom && subview === 'root' && (
        <div className="p-1.5 space-y-0.5">
          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              onEditRoom(targetRoom.id);
              onClose();
            }}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-[#C6FF1A] group-hover:text-current" />
              <span>{t.studio.ctxEditRoom}</span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              setSearchTerm('');
              setSubview('add-appliance');
            }}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <PlusCircle className="h-4 w-4 text-[#C6FF1A] group-hover:text-current" />
              <span>{t.studio.ctxAddAppliance}</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 opacity-60 rtl:rotate-180" />
          </button>

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              onDuplicateRoom(targetRoom.id);
              onClose();
            }}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <Copy className="h-4 w-4 text-[#FFB000] group-hover:text-current" />
              <span>{t.studio.ctxDuplicateRoom}</span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => setSubview('change-type')}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 text-[#38BDF8] group-hover:text-current" />
              <span>{t.studio.ctxChangeRoomType}</span>
            </span>
            <ChevronRight className="h-3.5 w-3.5 opacity-60 rtl:rotate-180" />
          </button>

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              setRenameDraft(
                lang === 'ar' ? targetRoom.nameAr : targetRoom.nameEn
              );
              setSubview('rename');
            }}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <Pencil className="h-4 w-4 text-[#FFB000] group-hover:text-current" />
              <span>{t.studio.ctxRenameRoom}</span>
            </span>
          </button>

          <div className="my-1 border-t border-[#FAF6F0]/12" />

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            disabled={!roomCanDelete}
            title={!roomCanDelete ? t.studio.ctxLastRoomHint : undefined}
            onClick={() => {
              if (!roomCanDelete) return;
              onDeleteRoom(targetRoom.id);
              onClose();
            }}
            className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#FF6B86] hover:bg-[#FF224C]/16 hover:text-[#FF224C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus:bg-[#FF224C]/16"
          >
            <span className="flex items-center gap-2.5">
              <Trash2 className="h-4 w-4" />
              <span>{t.studio.ctxDeleteRoom}</span>
            </span>
          </button>
        </div>
      )}

      {/* ROOM SUBVIEW: ADD APPLIANCE */}
      {target.kind === 'room' && targetRoom && subview === 'add-appliance' && (
        <div className="p-2 space-y-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#FAF6F0]/55 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.studio.ctxSearchAppliances}
              className="w-full rounded-lg bg-[#07162B] border border-[#FAF6F0]/15 ps-8 pe-2.5 py-1.5 text-xs text-[#FAF6F0] placeholder:text-[#FAF6F0]/45 focus:outline-none focus:border-[#C6FF1A]"
            />
          </div>
          <div className="max-h-[44vh] overflow-y-auto cad-scrollbar space-y-0.5">
            {filteredApplianceOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                data-ctx-item="true"
                onClick={() => {
                  onAddApplianceToRoom(targetRoom.id, item);
                  onClose();
                }}
                className="group w-full rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-start text-xs text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-colors"
              >
                <span className="font-semibold truncate">
                  {lang === 'ar' ? item.nameAr : item.nameEn}
                </span>
                <span className="font-mono-num text-[10px] font-bold text-[#FFB000] group-hover:text-current shrink-0">
                  {item.runWatts}W
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ROOM SUBVIEW: CHANGE ROOM TYPE */}
      {target.kind === 'room' && targetRoom && subview === 'change-type' && (
        <div className="p-1.5 max-h-[50vh] overflow-y-auto cad-scrollbar grid grid-cols-1 gap-0.5">
          {ROOM_TYPE_META.map((rt) => {
            const active = targetRoom.roomType === rt.type;
            return (
              <button
                key={rt.type}
                type="button"
                role="menuitem"
                data-ctx-item="true"
                onClick={() => {
                  onChangeRoomType(targetRoom.id, rt.type);
                  onClose();
                }}
                className={`w-full rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-start text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#C6FF1A] text-[#0A192F]'
                    : 'text-[#FAF6F0] hover:bg-[#FAF6F0]/10'
                }`}
              >
                <span>{lang === 'ar' ? rt.labelAr : rt.labelEn}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {/* ROOM SUBVIEW: INLINE RENAME */}
      {target.kind === 'room' && targetRoom && subview === 'rename' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = renameDraft.trim();
            if (trimmed) {
              onRenameRoom(targetRoom.id, trimmed);
            }
            onClose();
          }}
          className="p-3 space-y-2.5"
        >
          <label className="block space-y-1">
            <span className="text-[11px] font-bold text-[#FAF6F0]/75">
              {t.studio.ctxRenameRoom}
            </span>
            <input
              ref={renameInputRef}
              type="text"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              className="w-full rounded-lg bg-[#07162B] border border-[#FAF6F0]/15 px-2.5 py-1.5 text-xs font-semibold text-[#FAF6F0] focus:outline-none focus:border-[#C6FF1A]"
            />
          </label>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSubview('root')}
              className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#FAF6F0]/75 hover:bg-[#FAF6F0]/10"
            >
              {t.studio.ctxBack}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#C6FF1A] text-[#0A192F] px-3 py-1 text-[11px] font-bold hover:opacity-90"
            >
              {t.studio.ctxApplyRename}
            </button>
          </div>
        </form>
      )}

      {/* EXISTING APPLIANCE CONTEXT MENU */}
      {target.kind === 'appliance' &&
        targetRoom &&
        targetAppliance &&
        subview === 'root' && (
          <div className="p-1.5 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              data-ctx-item="true"
              onClick={() => {
                onEditAppliance(targetRoom.id, targetAppliance.instanceId);
                onClose();
              }}
              className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
            >
              <span className="flex items-center gap-2.5">
                <SlidersHorizontal className="h-4 w-4 text-[#C6FF1A] group-hover:text-current" />
                <span>{t.studio.ctxEditAppliance}</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              data-ctx-item="true"
              onClick={() => {
                onDuplicateAppliance(targetRoom.id, targetAppliance.instanceId);
                onClose();
              }}
              className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
            >
              <span className="flex items-center gap-2.5">
                <Copy className="h-4 w-4 text-[#FFB000] group-hover:text-current" />
                <span>{t.studio.ctxDuplicateAppliance}</span>
              </span>
            </button>

            <button
              type="button"
              role="menuitem"
              data-ctx-item="true"
              onClick={() => {
                setSearchTerm('');
                setSubview('replace-appliance');
              }}
              className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
            >
              <span className="flex items-center gap-2.5">
                <RefreshCw className="h-4 w-4 text-[#C6FF1A] group-hover:text-current" />
                <span>{t.studio.ctxReplaceAppliance}</span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 opacity-60 rtl:rotate-180" />
            </button>

            <div className="my-1 border-t border-[#FAF6F0]/12" />

            <button
              type="button"
              role="menuitem"
              data-ctx-item="true"
              onClick={() => {
                onRemoveAppliance(targetRoom.id, targetAppliance.instanceId);
                onClose();
              }}
              className="w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#FF6B86] hover:bg-[#FF224C]/16 hover:text-[#FF224C] transition-colors focus:outline-none focus:bg-[#FF224C]/16"
            >
              <span className="flex items-center gap-2.5">
                <Trash2 className="h-4 w-4" />
                <span>{t.studio.ctxRemoveAppliance}</span>
              </span>
            </button>
          </div>
        )}

      {/* APPLIANCE SUBVIEW: REPLACE APPLIANCE */}
      {target.kind === 'appliance' &&
        targetRoom &&
        targetAppliance &&
        subview === 'replace-appliance' && (
          <div className="p-2 space-y-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#FAF6F0]/55 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.studio.ctxSearchAppliances}
                className="w-full rounded-lg bg-[#07162B] border border-[#FAF6F0]/15 ps-8 pe-2.5 py-1.5 text-xs text-[#FAF6F0] placeholder:text-[#FAF6F0]/45 focus:outline-none focus:border-[#C6FF1A]"
              />
            </div>
            <div className="max-h-[44vh] overflow-y-auto cad-scrollbar space-y-0.5">
              {filteredApplianceOptions.map((item) => {
                const isSame = item.id === targetAppliance.catalogId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    data-ctx-item="true"
                    onClick={() => {
                      onReplaceAppliance(
                        targetRoom.id,
                        targetAppliance.instanceId,
                        item
                      );
                      onClose();
                    }}
                    className={`group w-full rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-start text-xs transition-colors ${
                      isSame
                        ? 'bg-[#C6FF1A] text-[#0A192F] font-bold'
                        : 'text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A]'
                    }`}
                  >
                    <span className="font-semibold truncate">
                      {lang === 'ar' ? item.nameAr : item.nameEn}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold text-[#FFB000] group-hover:text-current shrink-0">
                      {item.runWatts}W
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {/* WORKSPACE & PROJECT CONTROLS (Fit Plan + Turn Project Off/On) */}
      {subview === 'root' && (
        <div className="border-t border-[#FAF6F0]/12 bg-[#07162B]/80 p-1.5 space-y-0.5">
          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              onFitPlan();
              onClose();
            }}
            className="group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-[#FAF6F0] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]"
          >
            <span className="flex items-center gap-2.5">
              <span className="h-6 w-6 rounded-lg bg-[#C6FF1A]/15 border border-[#C6FF1A]/35 text-[#C6FF1A] group-hover:bg-[#C6FF1A] group-hover:text-[#0A192F] flex items-center justify-center transition-colors shrink-0">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
              <span>{t.studio.ctxFitPlan}</span>
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            data-ctx-item="true"
            onClick={() => {
              onToggleMasterPower();
              onClose();
            }}
            className={
              masterPower
                ? 'group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#FF6B86] hover:bg-[#FF224C]/16 hover:text-[#FF224C] transition-all focus:outline-none focus:bg-[#FF224C]/16 focus:text-[#FF224C]'
                : 'group w-full rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-start text-xs font-bold text-[#C6FF1A] hover:bg-[#C6FF1A]/15 hover:text-[#C6FF1A] transition-all focus:outline-none focus:bg-[#C6FF1A]/15 focus:text-[#C6FF1A]'
            }
          >
            <span className="flex items-center gap-2.5">
              <span
                className={
                  masterPower
                    ? 'h-6 w-6 rounded-lg bg-[#FF224C]/15 border border-[#FF224C]/35 text-[#FF224C] group-hover:bg-[#FF224C] group-hover:text-white flex items-center justify-center transition-colors shrink-0'
                    : 'h-6 w-6 rounded-lg bg-[#C6FF1A]/15 border border-[#C6FF1A]/35 text-[#C6FF1A] group-hover:bg-[#C6FF1A] group-hover:text-[#0A192F] flex items-center justify-center transition-colors shrink-0'
                }
              >
                <Power className="h-3.5 w-3.5" />
              </span>
              <span>
                {masterPower
                  ? t.studio.ctxTurnProjectOff
                  : t.studio.ctxTurnProjectOn}
              </span>
            </span>
          </button>
        </div>
      )}
    </motion.div>
  );
}
