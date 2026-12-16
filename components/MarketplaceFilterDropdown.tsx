'use client';

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';
import { Language } from '@/lib/types';
import { STUDIO_EASE_FOLD, STUDIO_EASE_OUT } from '@/lib/studio-motion';

export interface MarketplaceDropdownOption<T extends string = string> {
  value: T;
  label: string;
  meta?: string;
  icon?: LucideIcon;
}

interface PortalCoords {
  top: number;
  left: number;
  minWidth: number;
  maxHeight: number;
  openUpward: boolean;
}

function usePortalDropdownPosition(
  open: boolean,
  triggerRef: React.RefObject<HTMLButtonElement | null>,
  menuWidthPx: number,
  alignEnd: boolean,
  optionCount: number
): PortalCoords | null {
  const [coords, setCoords] = useState<PortalCoords | null>(null);

  const measure = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const minWidth = Math.max(menuWidthPx, Math.round(rect.width));
    const maxAllowedWidth = Math.min(minWidth, window.innerWidth - 24);
    const rawLeft = alignEnd ? rect.right - maxAllowedWidth : rect.left;
    const clampedLeft = Math.max(
      12,
      Math.min(rawLeft, window.innerWidth - maxAllowedWidth - 12)
    );

    const estimatedMenuHeight = Math.min(320, optionCount * 46 + 20);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward =
      spaceBelow < Math.min(estimatedMenuHeight, 210) &&
      spaceAbove > spaceBelow;

    const maxHeight = Math.max(
      140,
      Math.min(320, openUpward ? spaceAbove - 8 : spaceBelow - 8)
    );
    const top = openUpward
      ? Math.max(12, rect.top - Math.min(estimatedMenuHeight, maxHeight) - 8)
      : Math.min(rect.bottom + 8, window.innerHeight - 120);

    setCoords({
      top,
      left: clampedLeft,
      minWidth: maxAllowedWidth,
      maxHeight,
      openUpward,
    });
  }, [alignEnd, menuWidthPx, optionCount, triggerRef]);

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

interface MarketplaceFilterDropdownProps<T extends string = string> {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  value: T;
  options: readonly MarketplaceDropdownOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  lang: Language;
  triggerIcon: LucideIcon;
  menuMinWidth?: number;
  fullWidth?: boolean;
  size?: 'sm' | 'md';
}

export default function MarketplaceFilterDropdown<T extends string = string>({
  open,
  onOpenChange,
  value,
  options,
  onChange,
  ariaLabel,
  lang,
  triggerIcon: TriggerIcon,
  menuMinWidth = 236,
  fullWidth = false,
  size = 'sm',
}: MarketplaceFilterDropdownProps<T>) {
  const prefersReducedMotion = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();
  const isRtl = lang === 'ar';
  const [highlightedIdx, setHighlightedIdx] = useState(() =>
    Math.max(
      0,
      options.findIndex((o) => o.value === value)
    )
  );

  const coords = usePortalDropdownPosition(
    open,
    triggerRef,
    menuMinWidth,
    isRtl,
    options.length
  );

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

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
    const selectedIdx = Math.max(
      0,
      options.findIndex((o) => o.value === value)
    );
    setHighlightedIdx(initialIdx ?? selectedIdx);
    onOpenChange(true);
  };

  const handleSelectOption = (nextValue: T) => {
    onChange(nextValue);
    onOpenChange(false);
    triggerRef.current?.focus();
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
      const target = options[highlightedIdx];
      if (target) {
        handleSelectOption(target.value);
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
                    : {
                        opacity: 0,
                        y: coords.openUpward ? 6 : -6,
                        scale: 0.94,
                      }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: coords.openUpward ? 5 : -5,
                        scale: 0.95,
                      }
                }
                transition={{
                  duration: prefersReducedMotion ? 0.12 : open ? 0.26 : 0.2,
                  ease: open ? STUDIO_EASE_OUT : STUDIO_EASE_FOLD,
                }}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  minWidth: coords.minWidth,
                  maxHeight: coords.maxHeight,
                  zIndex: 9990,
                  transformOrigin: coords.openUpward
                    ? isRtl
                      ? 'bottom right'
                      : 'bottom left'
                    : isRtl
                      ? 'top right'
                      : 'top left',
                }}
                className="overflow-y-auto rounded-2xl p-2 bg-[#FAF6F0]/98 dark:bg-[#0A192F]/97 backdrop-blur-xl text-[#0A192F] dark:text-[#FAF7F0] border border-[#E6DEC8] dark:border-[#C6FF1A]/28 shadow-[0_24px_56px_-14px_rgba(8,19,38,0.42)] space-y-1"
              >
                {options.map((opt, idx) => {
                  const OptionIcon = opt.icon ?? TriggerIcon;
                  const isSelected = opt.value === value;
                  const isHighlighted = idx === highlightedIdx;

                  return (
                    <motion.li
                      key={opt.value}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isSelected}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: -4 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.08 : 0.18,
                        delay: prefersReducedMotion ? 0 : 0.02 + idx * 0.022,
                        ease: STUDIO_EASE_OUT,
                      }}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => handleSelectOption(opt.value)}
                        className={`group w-full rounded-xl px-2.5 py-2 text-xs font-semibold flex items-center justify-between gap-3 transition-all duration-150 ${
                          isSelected
                            ? 'bg-[#0A192F] text-[#C6FF1A] dark:bg-[#C6FF1A]/18 dark:text-[#C6FF1A] shadow-sm'
                            : isHighlighted
                              ? 'bg-[#0A192F]/8 text-[#0A192F] dark:bg-white/10 dark:text-[#FAF7F0]'
                              : 'text-[#0A192F] dark:text-[#FAF7F0]/88 hover:bg-[#0A192F]/8 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5 min-w-0">
                          <span
                            className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#C6FF1A]/18 text-[#C6FF1A]'
                                : isHighlighted
                                  ? 'bg-[#0A192F]/12 text-[#0A192F] dark:bg-white/15 dark:text-[#C6FF1A]'
                                  : 'bg-[#0A192F]/6 dark:bg-white/10 text-[#0A192F] dark:text-[#FFB000] group-hover:bg-[#0A192F]/12 dark:group-hover:bg-white/15'
                            }`}
                          >
                            <OptionIcon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate">{opt.label}</span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {opt.meta && (
                            <span
                              className={`font-mono-num text-[11px] transition-colors ${
                                isSelected
                                  ? 'text-[#FAF6F0]/80 dark:text-[#C6FF1A]/85'
                                  : 'text-[#0A192F]/55 dark:text-slate-400'
                              }`}
                            >
                              {opt.meta}
                            </span>
                          )}
                          {isSelected && (
                            <Check
                              className="h-3.5 w-3.5 text-[#C6FF1A] shrink-0"
                              strokeWidth={2.75}
                            />
                          )}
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
        className={`${fullWidth ? 'w-full' : ''} rounded-full ${
          size === 'md' ? 'px-4 py-2.5 text-xs sm:text-sm' : 'px-3.5 py-1.5 text-xs'
        } font-semibold inline-flex items-center justify-between gap-2 transition-all duration-200 border whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF1A] ${
          open
            ? 'bg-[#0A192F] text-[#C6FF1A] border-[#C6FF1A]/55 shadow-[0_10px_24px_-10px_rgba(10,25,47,0.55)]'
            : 'bg-[#FAF6F0]/95 dark:bg-[#0A192F] text-[#0A192F] dark:text-[#FAF7F0] border-[#E6DEC8] dark:border-[#C6FF1A]/30 hover:border-[#0A192F]/35 dark:hover:border-[#C6FF1A] hover:shadow-xs'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <TriggerIcon
            className={`${size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} shrink-0 transition-colors duration-200 ${
              open
                ? 'text-[#C6FF1A]'
                : 'text-[#0A192F]/75 dark:text-[#C6FF1A]/85'
            }`}
          />
          <span className={`truncate ${fullWidth ? 'text-start' : 'max-w-[165px]'}`}>
            {selectedOption?.label ?? ''}
          </span>
        </span>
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
