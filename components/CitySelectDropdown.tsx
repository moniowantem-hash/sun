'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, MapPin } from 'lucide-react';
import { Language } from '@/lib/types';

interface CitySelectDropdownProps {
  cities: readonly string[];
  value: string;
  onChange: (city: string) => void;
  ariaLabel: string;
  lang: Language;
}

const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;

export default function CitySelectDropdown({
  cities,
  value,
  onChange,
  ariaLabel,
  lang,
}: CitySelectDropdownProps) {
  const prefersReducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() =>
    Math.max(0, cities.indexOf(value))
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();
  const isRtl = lang === 'ar';

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const openMenu = (initialIndex?: number) => {
    const selectedIdx = Math.max(0, cities.indexOf(value));
    setHighlightedIndex(initialIndex ?? selectedIdx);
    setOpen(true);
  };

  const selectCity = (cityName: string) => {
    onChange(cityName);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (cities.length === 0) return;

    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        openMenu(cities.length - 1);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % cities.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + cities.length) % cities.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIndex(cities.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const targetCity = cities[highlightedIndex];
      if (targetCity) selectCity(targetCity);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative inline-block"
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={
          open ? `${listboxId}-opt-${highlightedIndex}` : undefined
        }
        onClick={() => {
          if (open) {
            setOpen(false);
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`liquid-glass rounded-full min-h-[40px] px-4 py-2 flex items-center justify-between gap-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6FF1A] whitespace-nowrap ${
          open
            ? 'border-[#0A192F]/40 dark:border-[#C6FF1A]/55 shadow-[0_10px_28px_-10px_rgba(10,25,47,0.38)]'
            : 'border-[#E6DEC8]/90 dark:border-white/15 hover:border-[#0A192F]/30 dark:hover:border-[#C6FF1A]/40 hover:shadow-md'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <MapPin
            className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
              open
                ? 'text-[#0A192F] dark:text-[#C6FF1A]'
                : 'text-[#FF9A00]'
            }`}
          />
          <span className="text-[#071E3D] dark:text-white truncate">{value}</span>
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#071E3D]/65 dark:text-slate-300 transition-transform duration-300 ${
            open ? 'rotate-180 text-[#0A192F] dark:text-[#C6FF1A]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.94 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.95 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.28,
              ease: EASE_LUXURY,
            }}
            style={{ transformOrigin: 'top center' }}
            className="absolute start-0 top-full mt-2 z-40 min-w-[210px] w-full max-w-[calc(100vw-2rem)] rounded-3xl p-2 bg-[#0A192F]/97 backdrop-blur-xl text-[#FAF7F0] border border-[#C6FF1A]/28 shadow-[0_24px_56px_-14px_rgba(5,14,29,0.75),0_0_0_1px_rgba(255,253,247,0.06)_inset] space-y-1"
          >
            {cities.map((cityName, idx) => {
              const isSelected = cityName === value;
              const isHighlighted = idx === highlightedIndex;
              return (
                <motion.li
                  key={cityName}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: -4 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.08 : 0.22,
                    delay: prefersReducedMotion ? 0 : 0.03 + idx * 0.025,
                    ease: EASE_LUXURY,
                  }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => selectCity(cityName)}
                    className={`w-full rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 transition-all duration-150 ${
                      isSelected
                        ? 'bg-white/12 text-[#C6FF1A] shadow-[inset_0_0_0_1px_rgba(198,255,26,0.22)]'
                        : isHighlighted
                          ? 'bg-white/8 text-[#FFFDF7]'
                          : 'text-[#FAF7F0]/86 hover:bg-white/8 hover:text-[#FFFDF7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-4 w-1 rounded-full transition-all duration-200 shrink-0 ${
                          isSelected
                            ? 'bg-[#C6FF1A] shadow-[0_0_10px_rgba(198,255,26,0.8)] opacity-100'
                            : isHighlighted
                              ? 'bg-[#FFB000]/65 opacity-75'
                              : 'bg-transparent opacity-0'
                        }`}
                      />
                      <span className="truncate">{cityName}</span>
                    </span>

                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 text-[#C6FF1A] shrink-0"
                        strokeWidth={2.75}
                      />
                    )}
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
