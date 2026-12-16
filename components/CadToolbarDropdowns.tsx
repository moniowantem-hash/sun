'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BedDouble,
  Check,
  ChevronDown,
  Compass,
  DoorOpen,
  DraftingCompass,
  Layers,
  Monitor,
  Plus,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { Language, RoomNode } from '@/lib/types';
import { STUDIO_EASE_FOLD, STUDIO_EASE_OUT } from '@/lib/studio-motion';

export interface WorkspaceOptionItem {
  value: string;
  label: string;
  isReset?: boolean;
}

export interface PresetRoomTemplateItem {
  labelEn: string;
  labelAr: string;
  roomType: RoomNode['roomType'];
  w: number;
  h: number;
}

interface PortalCoords {
  top: number;
  left: number;
  minWidth: number;
}

function usePortalDropdownPosition(
  open: boolean,
  triggerRef: React.RefObject<HTMLButtonElement | null>,
  menuWidthPx: number,
  alignEnd: boolean
): PortalCoords | null {
  const [coords, setCoords] = useState<PortalCoords | null>(null);

  const measure = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const minWidth = Math.max(menuWidthPx, Math.round(rect.width));
    const rawLeft = alignEnd ? rect.right - minWidth : rect.left;
    const clampedLeft = Math.max(
      12,
      Math.min(rawLeft, window.innerWidth - minWidth - 12)
    );
    const top = Math.min(rect.bottom + 8, window.innerHeight - 80);
    setCoords({ top, left: clampedLeft, minWidth });
  }, [alignEnd, menuWidthPx, triggerRef]);

  useLayoutEffect(() => {
    if (!open) return;
    measure();
    const handleUpdate = () => measure();
    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);
    return () => {
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [open, measure]);

  return open ? coords : null;
}

function getWorkspaceOptionIcon(value: string) {
  switch (value) {
    case 'PV Schematic & Feeders':
      return Layers;
    case 'Architectural CAD Plan':
      return DraftingCompass;
    case 'FIT_RESET':
      return RotateCcw;
    default:
      return Compass;
  }
}

function getPresetRoomIcon(roomType: RoomNode['roomType']) {
  switch (roomType) {
    case 'bedroom':
    case 'master_bedroom':
      return BedDouble;
    case 'hall':
      return DoorOpen;
    case 'office':
      return Monitor;
    default:
      return Wrench;
  }
}

/* ==========================================================================
   1. AutoCAD Solar Workspace Dropdown
   ========================================================================== */
interface CadWorkspaceDropdownProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  value: string;
  options: readonly WorkspaceOptionItem[];
  ariaLabel: string;
  lang: Language;
  onSelect: (value: string) => void;
}

export function CadWorkspaceDropdown({
  open,
  onOpenChange,
  value,
  options,
  ariaLabel,
  lang,
  onSelect,
}: CadWorkspaceDropdownProps) {
  const prefersReducedMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const isRtl = lang === 'ar';
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const coords = usePortalDropdownPosition(open, triggerRef, 264, isRtl);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        onOpenChange(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onOpenChange]);

  const handleOpen = (initialIdx?: number) => {
    const activeIdx = Math.max(
      0,
      options.findIndex((o) => o.value === value)
    );
    setHighlightedIdx(initialIdx ?? activeIdx);
    onOpenChange(true);
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleOpen(options.length - 1);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + options.length) % options.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIdx(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = options[highlightedIdx];
      if (opt) {
        onSelect(opt.value);
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    } else if (e.key === 'Tab') {
      onOpenChange(false);
    }
  };

  const menuNode =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.ul
                ref={menuRef}
                id={listboxId}
                role="listbox"
                dir={isRtl ? 'rtl' : 'ltr'}
                aria-label={ariaLabel}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -6, scale: 0.94 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -5, scale: 0.95 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.12 : open ? 0.28 : 0.24,
                  ease: open ? STUDIO_EASE_OUT : STUDIO_EASE_FOLD,
                }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  minWidth: coords.minWidth,
                  zIndex: 9990,
                  transformOrigin: isRtl ? 'top right' : 'top left',
                }}
                className="rounded-2xl p-1.5 bg-[#0A192F]/97 backdrop-blur-xl text-[#FAF7F0] border border-[#FFB000]/28 shadow-[0_24px_56px_-14px_rgba(5,14,29,0.78),0_0_0_1px_rgba(255,253,247,0.06)_inset] space-y-0.5"
              >
                {options.map((opt, idx) => {
                  const Icon = getWorkspaceOptionIcon(opt.value);
                  const isActive = opt.value === value;
                  const isHighlighted = idx === highlightedIdx;
                  const isReset = Boolean(opt.isReset);

                  return (
                    <React.Fragment key={opt.value}>
                      {isReset && (
                        <li
                          aria-hidden="true"
                          className="my-1 border-t border-white/10"
                        />
                      )}
                      <motion.li
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, y: -4 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.08 : 0.2,
                          delay: prefersReducedMotion ? 0 : 0.025 + idx * 0.025,
                          ease: STUDIO_EASE_OUT,
                        }}
                      >
                        <button
                          type="button"
                          onMouseEnter={() => setHighlightedIdx(idx)}
                          onClick={() => {
                            onSelect(opt.value);
                            onOpenChange(false);
                            triggerRef.current?.focus();
                          }}
                          className={`w-full rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2.5 transition-all duration-150 ${
                            isReset
                              ? isHighlighted
                                ? 'bg-[#FF224C]/22 text-[#FF8A9E]'
                                : 'text-[#FF6B84] hover:bg-[#FF224C]/18 hover:text-[#FF9EB0]'
                              : isActive
                                ? 'bg-white/12 text-[#C6FF1A] shadow-[inset_0_0_0_1px_rgba(198,255,26,0.25)]'
                                : isHighlighted
                                  ? 'bg-white/8 text-[#FFFDF7]'
                                  : 'text-[#FAF7F0]/86 hover:bg-white/8 hover:text-[#FFFDF7]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className={`h-3.5 w-1 rounded-full shrink-0 transition-all duration-150 ${
                                isActive
                                  ? 'bg-[#C6FF1A] shadow-[0_0_8px_rgba(198,255,26,0.85)]'
                                  : isReset && isHighlighted
                                    ? 'bg-[#FF224C]'
                                    : isHighlighted
                                      ? 'bg-[#FFB000]/75'
                                      : 'bg-transparent'
                              }`}
                            />
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isReset
                                  ? 'text-[#FF6B84]'
                                  : isActive
                                    ? 'text-[#C6FF1A]'
                                    : 'text-[#FFB000]/80'
                              }`}
                            />
                            <span className="truncate">{opt.label}</span>
                          </span>

                          {isActive && (
                            <Check
                              className="h-3.5 w-3.5 text-[#C6FF1A] shrink-0"
                              strokeWidth={2.75}
                            />
                          )}
                        </button>
                      </motion.li>
                    </React.Fragment>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open ? `${listboxId}-opt-${highlightedIdx}` : undefined
        }
        onClick={() => {
          if (open) {
            onOpenChange(false);
          } else {
            handleOpen();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`rounded-full px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-2 transition-all duration-200 border whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF1A] ${
          open
            ? 'bg-[#0A192F] text-[#C6FF1A] border-[#C6FF1A]/50 shadow-[0_10px_24px_-10px_rgba(10,25,47,0.55)]'
            : 'bg-[#FAF7F0] dark:bg-[#0A192F] text-[var(--cad-ink)] border-[var(--cad-border-strong)] hover:border-[#0A192F]/40 dark:hover:border-[#C6FF1A]/45 shadow-xs'
        }`}
      >
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full shrink-0 transition-all duration-200 ${
            open
              ? 'bg-[#C6FF1A] ring-2 ring-[#C6FF1A]/35 shadow-[0_0_8px_rgba(198,255,26,0.75)]'
              : 'bg-[#10B981] dark:bg-[#C6FF1A] ring-2 ring-[#10B981]/20 dark:ring-[#C6FF1A]/25'
          }`}
        />
        <span className="truncate max-w-[205px]">{value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
            open
              ? 'rotate-180 text-[#C6FF1A]'
              : 'text-[var(--cad-ink-muted)]'
          }`}
        />
      </button>

      {menuNode}
    </>
  );
}

/* ==========================================================================
   2. + Preset Room Toolbar Dropdown
   ========================================================================== */
interface CadPresetRoomDropdownProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  label: string;
  templates: readonly PresetRoomTemplateItem[];
  lang: Language;
  onSelectTemplate: (index: number) => void;
}

export function CadPresetRoomDropdown({
  open,
  onOpenChange,
  label,
  templates,
  lang,
  onSelectTemplate,
}: CadPresetRoomDropdownProps) {
  const prefersReducedMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const isRtl = lang === 'ar';
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const coords = usePortalDropdownPosition(open, triggerRef, 248, isRtl);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        onOpenChange(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onOpenChange]);

  const handleOpen = (initialIdx?: number) => {
    setHighlightedIdx(initialIdx ?? 0);
    onOpenChange(true);
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (templates.length === 0) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOpen(0);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleOpen(templates.length - 1);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % templates.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx(
        (prev) => (prev - 1 + templates.length) % templates.length
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIdx(templates.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectTemplate(highlightedIdx);
      onOpenChange(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      onOpenChange(false);
    }
  };

  const menuNode =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.ul
                ref={menuRef}
                id={listboxId}
                role="listbox"
                dir={isRtl ? 'rtl' : 'ltr'}
                aria-label={label}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -6, scale: 0.94 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -5, scale: 0.95 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.12 : open ? 0.28 : 0.24,
                  ease: open ? STUDIO_EASE_OUT : STUDIO_EASE_FOLD,
                }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  minWidth: coords.minWidth,
                  zIndex: 9990,
                  transformOrigin: isRtl ? 'top right' : 'top left',
                }}
                className="rounded-2xl p-2 bg-[#FFFDF7]/98 dark:bg-[#0A192F]/97 backdrop-blur-xl text-[#0A192F] dark:text-[#FAF7F0] border border-[#E6DEC8] dark:border-[#C6FF1A]/28 shadow-[0_24px_56px_-14px_rgba(8,19,38,0.42)] space-y-1"
              >
                {templates.map((tpl, idx) => {
                  const Icon = getPresetRoomIcon(tpl.roomType);
                  const isHighlighted = idx === highlightedIdx;
                  const title = lang === 'ar' ? tpl.labelAr : tpl.labelEn;

                  return (
                    <motion.li
                      key={tpl.labelEn}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={false}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: -4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.08 : 0.2,
                        delay: prefersReducedMotion ? 0 : 0.025 + idx * 0.028,
                        ease: STUDIO_EASE_OUT,
                      }}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => {
                          onSelectTemplate(idx);
                          onOpenChange(false);
                          triggerRef.current?.focus();
                        }}
                        className={`group w-full rounded-xl px-2.5 py-2 text-xs font-semibold flex items-center justify-between gap-3 transition-all duration-150 ${
                          isHighlighted
                            ? 'bg-[#0A192F] text-[#C6FF1A] dark:bg-[#C6FF1A]/16 dark:text-[#C6FF1A] shadow-sm'
                            : 'hover:bg-[#0A192F] hover:text-[#C6FF1A] dark:hover:bg-[#C6FF1A]/16 dark:hover:text-[#C6FF1A]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <span
                            className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isHighlighted
                                ? 'bg-[#C6FF1A]/18 text-[#C6FF1A]'
                                : 'bg-[#0A192F]/6 dark:bg-white/10 text-[#0A192F] dark:text-[#FFB000] group-hover:bg-[#C6FF1A]/18 group-hover:text-[#C6FF1A]'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{title}</span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          <span
                            className={`font-mono-num text-[11px] transition-colors ${
                              isHighlighted
                                ? 'text-[#FAF7F0]/80 dark:text-[#C6FF1A]/85'
                                : 'text-[#0A192F]/60 dark:text-slate-400 group-hover:text-[#FAF7F0]/80 dark:group-hover:text-[#C6FF1A]/85'
                            }`}
                          >
                            {tpl.w}×{tpl.h}m
                          </span>
                          <Plus
                            className={`h-3.5 w-3.5 transition-opacity ${
                              isHighlighted
                                ? 'opacity-100 text-[#C6FF1A]'
                                : 'opacity-40 group-hover:opacity-100 group-hover:text-[#C6FF1A]'
                            }`}
                          />
                        </span>
                      </button>
                    </motion.li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open ? `${listboxId}-opt-${highlightedIdx}` : undefined
        }
        onClick={() => {
          if (open) {
            onOpenChange(false);
          } else {
            handleOpen();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`rounded-full px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 transition-all duration-200 border whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF1A] ${
          open
            ? 'bg-[#0A192F] text-[#C6FF1A] border-[#C6FF1A]/55 shadow-[0_10px_24px_-10px_rgba(10,25,47,0.55)]'
            : 'bg-[#FAF7F0] dark:bg-[#0A192F] text-[#0A192F] dark:text-[#C6FF1A] border-[#0A192F]/22 dark:border-[#C6FF1A]/35 hover:border-[#0A192F] dark:hover:border-[#C6FF1A] hover:shadow-xs'
        }`}
      >
        <Plus
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-45 text-[#C6FF1A]' : ''
          }`}
        />
        <span>{label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 ${
            open ? 'rotate-180 text-[#C6FF1A]' : 'opacity-70'
          }`}
        />
      </button>

      {menuNode}
    </>
  );
}
