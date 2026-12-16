'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Compass,
  Cpu,
  Search,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import {
  AppView,
  Language,
  RoomNode,
  SolarComponent,
  SolarStore,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import { APPLIANCE_CATALOG } from '@/lib/solar-data';

interface HeaderSearchBarProps {
  lang: Language;
  t: Translations;
  activeView: AppView;
  inventory?: SolarComponent[];
  stores?: SolarStore[];
  rooms?: RoomNode[];
  forceCollapseSignal?: number;
  onExpandStart?: () => void;
  onNavigate: (view: AppView) => void;
  onVisitStore?: (storeId: string) => void;
  onInspectProduct?: (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
}

type SearchResultItem =
  | {
      key: string;
      group: 'sections';
      title: string;
      subtitle: string;
      meta?: string;
      view: AppView;
    }
  | {
      key: string;
      group: 'hardware';
      title: string;
      subtitle: string;
      meta: string;
      product: SolarComponent;
    }
  | {
      key: string;
      group: 'stores';
      title: string;
      subtitle: string;
      meta: string;
      store: SolarStore;
    }
  | {
      key: string;
      group: 'studio';
      title: string;
      subtitle: string;
      meta: string;
    };

export default function HeaderSearchBar({
  lang,
  t,
  activeView,
  inventory = [],
  stores = [],
  rooms = [],
  forceCollapseSignal = 0,
  onExpandStart,
  onNavigate,
  onVisitStore,
  onInspectProduct,
}: HeaderSearchBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [query, setQuery] = useState('');
  const [resultsOpen, setResultsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const hasText = query.trim().length > 0;
  const showExpanded = isExpanded || hasText;
  const glowMode: 'idle' | 'focused' | 'typing' =
    isFocused && hasText ? 'typing' : isFocused ? 'focused' : 'idle';

  // Collapse when parent signals (e.g. Settings popover opened) and input is empty
  useEffect(() => {
    if (forceCollapseSignal === 0) return;
    queueMicrotask(() => {
      setResultsOpen(false);
      setIsFocused(false);
      if (!query.trim()) {
        setIsExpanded(false);
      }
    });
  }, [forceCollapseSignal, query]);

  // Build instant grouped search results
  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matches: SearchResultItem[] = [];

    const sections: {
      view: AppView;
      title: string;
      subtitle: string;
      keywords: string;
    }[] = [
      {
        view: 'overview',
        title: t.nav.overview,
        subtitle: lang === 'ar' ? 'العمارة الشمسية والملخص' : 'Solar architecture & lifecycle',
        keywords: 'home overview architecture pv mppt الرئيسية',
      },
      {
        view: 'studio',
        title: t.nav.studio,
        subtitle: lang === 'ar' ? 'مخطط الغرف 2D CAD وحاسبة الأحمال' : '2D CAD floor plan & sizing engine',
        keywords: 'cad studio room load watts floor plan حاسبة الأحمال غرف استوديو',
      },
      {
        view: 'optimizer',
        title: t.nav.optimizer,
        subtitle: lang === 'ar' ? 'خوارزمية MCKP وحساب العائد ROI' : 'Budget MCKP solver & ROI payback',
        keywords: 'mckp budget optimizer roi payback ميزانية عائد',
      },
      {
        view: 'marketplace',
        title: t.nav.marketplace,
        subtitle: lang === 'ar' ? 'المتاجر والمنتجات والفنيون' : 'Solar stores, hardware & technicians',
        keywords: 'market store technician panels inverters batteries سوق متاجر فنيون',
      },
      {
        view: 'monitor',
        title: t.nav.monitor,
        subtitle: lang === 'ar' ? 'توقعات الطقس والصيانة والطلبات' : 'Weather forecast, alerts & orders',
        keywords: 'weather cloud storm monitor maintenance orders طقس متابعة صيانة طلبات',
      },
      {
        view: 'supplier',
        title: t.nav.supplier,
        subtitle: lang === 'ar' ? 'إدارة المتجر والمخزون' : 'Storefront studio & inventory hub',
        keywords: 'supplier seller hub inventory portal مورد بائع متجر مخزون',
      },
      {
        view: 'about',
        title: t.nav.about,
        subtitle: lang === 'ar' ? 'قدرات المنصة والركائز الأساسية' : 'Platform pillars, stores & technician care',
        keywords: 'about us features solar monitoring store technicians من نحن حول ميزات',
      },
    ];

    sections.forEach((sec) => {
      if (
        sec.title.toLowerCase().includes(q) ||
        sec.subtitle.toLowerCase().includes(q) ||
        sec.keywords.toLowerCase().includes(q)
      ) {
        matches.push({
          key: `sec-${sec.view}`,
          group: 'sections',
          title: sec.title,
          subtitle: sec.subtitle,
          meta: activeView === sec.view ? (lang === 'ar' ? 'الحالي' : 'Active') : undefined,
          view: sec.view,
        });
      }
    });

    // Hardware inventory matches (top 4)
    let hwCount = 0;
    for (const item of inventory) {
      if (hwCount >= 4) break;
      const hay = `${item.brand} ${item.modelEn} ${item.modelAr} ${item.category} ${item.condition} ${item.city} ${item.supplierNameEn} ${item.supplierNameAr}`.toLowerCase();
      if (hay.includes(q)) {
        const netPrice = Math.round(item.priceUsd * (1 - item.promoPercent / 100));
        const specText = item.powerWatts
          ? `${item.powerWatts}W`
          : item.capacityAh
          ? `${item.capacityAh}Ah`
          : `${item.warrantyYears}y`;
        matches.push({
          key: `hw-${item.id}`,
          group: 'hardware',
          title: `${item.brand} · ${lang === 'ar' ? item.modelAr : item.modelEn}`,
          subtitle: `${lang === 'ar' ? item.supplierNameAr : item.supplierNameEn} · ${specText}`,
          meta: `$${netPrice}`,
          product: item,
        });
        hwCount++;
      }
    }

    // Verified Store matches (top 3)
    let storeCount = 0;
    for (const store of stores) {
      if (storeCount >= 3) break;
      const hay = `${store.nameEn} ${store.nameAr} ${store.taglineEn} ${store.taglineAr} ${store.city}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          key: `store-${store.id}`,
          group: 'stores',
          title: lang === 'ar' ? store.nameAr : store.nameEn,
          subtitle: lang === 'ar' ? store.taglineAr : store.taglineEn,
          meta: `${store.city} · ★ ${store.rating.toFixed(1)}`,
          store,
        });
        storeCount++;
      }
    }

    // Active Rooms & Studio Appliances (top 3)
    let studioCount = 0;
    for (const room of rooms) {
      if (studioCount >= 2) break;
      const hay = `${room.nameEn} ${room.nameAr} ${room.roomType}`.toLowerCase();
      if (hay.includes(q)) {
        const totalW = room.appliances.reduce((s, a) => s + a.runWatts * a.quantity, 0);
        matches.push({
          key: `room-${room.id}`,
          group: 'studio',
          title: lang === 'ar' ? room.nameAr : room.nameEn,
          subtitle: `${room.widthM}m × ${room.heightM}m · ${room.appliances.length} ${
            lang === 'ar' ? 'أجهزة' : 'appliances'
          }`,
          meta: `${totalW}W`,
        });
        studioCount++;
      }
    }

    for (const app of APPLIANCE_CATALOG) {
      if (studioCount >= 3) break;
      const hay = `${app.nameEn} ${app.nameAr} ${app.category}`.toLowerCase();
      if (hay.includes(q)) {
        matches.push({
          key: `app-${app.id}`,
          group: 'studio',
          title: lang === 'ar' ? app.nameAr : app.nameEn,
          subtitle:
            lang === 'ar'
              ? `مكتبة الأجهزة · إقلاع ${app.surgeWatts} واط`
              : `Appliance Library · ${app.surgeWatts}W surge`,
          meta: `${app.runWatts}W`,
        });
        studioCount++;
      }
    }

    return matches;
  }, [query, inventory, stores, rooms, lang, t, activeView]);

  // Keep activeIndex in bounds
  const clampedActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  // Position floating results popover cleanly below the expanding search pill
  useEffect(() => {
    if (!resultsOpen || !hasText) return;

    const updatePosition = () => {
      const el = pillRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const width = Math.min(380, vw - 24);
      const isRtl =
        document.documentElement.dir === 'rtl' || lang === 'ar';
      const preferredLeft = isRtl ? rect.left : rect.right - width;
      const clampedLeft = Math.max(
        12,
        Math.min(preferredLeft, vw - width - 12)
      );
      setPopoverCoords({
        top: rect.bottom + 10,
        left: clampedLeft,
        width,
      });
    };

    updatePosition();
    const timer = window.setTimeout(updatePosition, 290);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    const ro =
      typeof ResizeObserver !== 'undefined' && pillRef.current
        ? new ResizeObserver(updatePosition)
        : null;
    if (ro && pillRef.current) ro.observe(pillRef.current);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      ro?.disconnect();
    };
  }, [resultsOpen, hasText, lang]);

  // Outside click dismissal
  useEffect(() => {
    if (!showExpanded && !resultsOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setResultsOpen(false);
      setIsFocused(false);
      if (!query.trim()) {
        setIsExpanded(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showExpanded, resultsOpen, query]);

  const handleActivateSearch = () => {
    onExpandStart?.();
    setIsExpanded(true);
    setIsFocused(true);
    if (query.trim()) {
      setResultsOpen(true);
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSelectResult = (item: SearchResultItem) => {
    setResultsOpen(false);
    setQuery('');
    setIsExpanded(false);
    setIsFocused(false);
    inputRef.current?.blur();

    if (item.group === 'sections') {
      onNavigate(item.view);
    } else if (item.group === 'hardware') {
      if (onInspectProduct) {
        onInspectProduct(item.product);
      } else {
        onNavigate('marketplace');
      }
    } else if (item.group === 'stores') {
      if (onVisitStore) {
        onVisitStore(item.store.id);
      } else {
        onNavigate('marketplace');
      }
    } else if (item.group === 'studio') {
      onNavigate('studio');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setResultsOpen(false);
      setIsExpanded(false);
      setIsFocused(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown' && results.length > 0) {
      e.preventDefault();
      setResultsOpen(true);
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }

    if (e.key === 'ArrowUp' && results.length > 0) {
      e.preventDefault();
      setResultsOpen(true);
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }

    if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      const chosen = results[clampedActiveIndex] ?? results[0];
      if (chosen) handleSelectResult(chosen);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextFocus = e.relatedTarget as Node | null;
    if (
      nextFocus &&
      (containerRef.current?.contains(nextFocus) ||
        popoverRef.current?.contains(nextFocus))
    ) {
      return;
    }
    setResultsOpen(false);
    setIsFocused(false);
    if (!query.trim()) {
      setIsExpanded(false);
    }
  };

  const groupLabels: Record<SearchResultItem['group'], string> = {
    sections: t.global.searchCategorySections,
    hardware: t.global.searchCategoryHardware,
    stores: t.global.searchCategoryStores,
    studio: t.global.searchCategoryStudio,
  };

  const renderGroupIcon = (group: SearchResultItem['group']) => {
    if (group === 'sections') return <Compass className="h-3.5 w-3.5" />;
    if (group === 'hardware') return <Cpu className="h-3.5 w-3.5" />;
    if (group === 'stores') return <Store className="h-3.5 w-3.5" />;
    return <Wrench className="h-3.5 w-3.5" />;
  };

  const groupedOrder: SearchResultItem['group'][] = [
    'sections',
    'hardware',
    'stores',
    'studio',
  ];

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      data-glow={glowMode}
      className="suncell-search-shell relative flex items-center h-10 shrink-0 rounded-full"
    >
      {/* Medium-Intensity SunCell Multi-Color Ambient Glow (Navy · Cream · Watermelon · Lime) */}
      <span aria-hidden="true" className="suncell-search-glow-halo" />
      <span aria-hidden="true" className="suncell-search-glow-ring" />

      <div
        ref={pillRef}
        role="search"
        onClick={() => {
          if (!showExpanded) handleActivateSearch();
        }}
        className={`relative z-10 h-10 rounded-full flex items-center overflow-hidden border transition-[width,border-color,background-color,box-shadow] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showExpanded
            ? `w-[136px] min-[420px]:w-[180px] sm:w-[244px] xl:w-[284px] bg-[#FFFDF7] dark:bg-[#081326] shadow-sm ${
                glowMode === 'idle'
                  ? 'border-[#0A192F]/25 dark:border-white/25'
                  : 'border-transparent'
              }`
            : 'w-10 bg-[#FFFDF7]/90 dark:bg-[#081326]/90 border-[#0A192F]/18 dark:border-white/15 text-[#0A192F] dark:text-slate-100 hover:border-[#FF224C]/60 hover:ring-2 hover:ring-[#FF224C]/20'
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!showExpanded) {
              handleActivateSearch();
            } else if (results.length > 0 && hasText) {
              handleSelectResult(results[clampedActiveIndex] ?? results[0]);
            } else {
              inputRef.current?.focus();
            }
          }}
          aria-label={t.global.searchAriaLabel}
          aria-expanded={showExpanded}
          className={`h-10 w-10 shrink-0 flex items-center justify-center rounded-full transition-colors focus-visible:outline-none ${
            showExpanded
              ? 'text-[#FF224C]'
              : 'text-[#0A192F] dark:text-slate-100 hover:text-[#FF224C]'
          }`}
        >
          <Search className="h-4 w-4" />
        </button>

        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={resultsOpen && hasText}
          aria-controls="suncell-header-search-results"
          aria-label={t.global.searchAriaLabel}
          tabIndex={showExpanded ? 0 : -1}
          value={query}
          placeholder={t.global.searchPlaceholder}
          onFocus={() => {
            onExpandStart?.();
            setIsExpanded(true);
            setIsFocused(true);
            if (query.trim()) setResultsOpen(true);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setActiveIndex(0);
            setResultsOpen(val.trim().length > 0);
          }}
          onKeyDown={handleKeyDown}
          className={`h-full min-w-0 bg-transparent text-xs sm:text-sm font-medium text-[#0A192F] dark:text-white placeholder:text-[#0A192F]/45 dark:placeholder:text-slate-400 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden transition-opacity duration-200 ${
            showExpanded
              ? 'flex-1 opacity-100 pe-2'
              : 'w-0 opacity-0 pointer-events-none p-0'
          }`}
        />

        {showExpanded && hasText && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.stopPropagation();
              setQuery('');
              setResultsOpen(false);
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label={t.global.searchClear}
            className="suncell-close-btn h-7 w-7 me-1.5 shrink-0 rounded-full bg-[#FF224C]/10 hover:bg-[#FF224C]/18 flex items-center justify-center"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Detached Fixed Search Results Popover — Zero Header Layout Shift */}
      <AnimatePresence>
        {resultsOpen && hasText && popoverCoords && (
          <motion.div
            ref={popoverRef}
            id="suncell-header-search-results"
            role="listbox"
            aria-label={t.global.searchAriaLabel}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: popoverCoords.top,
              left: popoverCoords.left,
              width: popoverCoords.width,
              zIndex: 9998,
            }}
            className="rounded-3xl bg-[#FFFDF7]/96 dark:bg-[#081326]/96 backdrop-blur-xl border border-[#E6DEC8] dark:border-white/15 border-b-2 border-b-[#FF224C]/40 shadow-2xl p-2.5 max-h-[min(420px,65vh)] overflow-y-auto cad-scrollbar"
          >
            {results.length === 0 ? (
              <div className="px-3 py-5 text-center text-xs text-[#0A192F]/65 dark:text-slate-400">
                {t.global.searchNoResults}
              </div>
            ) : (
              <div className="space-y-2.5">
                {groupedOrder.map((group) => {
                  const groupItems = results.filter((r) => r.group === group);
                  if (groupItems.length === 0) return null;
                  return (
                    <div key={group} className="space-y-1">
                      <div className="px-2.5 pt-1 text-[11px] font-bold text-[#0A192F]/55 dark:text-slate-400 flex items-center gap-1.5">
                        <span className="text-[#FF224C]">
                          {renderGroupIcon(group)}
                        </span>
                        <span>{groupLabels[group]}</span>
                      </div>
                      {groupItems.map((item) => {
                        const globalIdx = results.indexOf(item);
                        const isHighlighted = globalIdx === clampedActiveIndex;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            role="option"
                            aria-selected={isHighlighted}
                            onMouseEnter={() => setActiveIndex(globalIdx)}
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelectResult(item)}
                            className={`w-full rounded-2xl px-3 py-2 flex items-center justify-between gap-2.5 text-start transition-colors ${
                              isHighlighted
                                ? 'bg-[#FF224C]/10 text-[#0A192F] dark:bg-[#FF224C]/20 dark:text-white'
                                : 'text-[#0A192F] dark:text-slate-100 hover:bg-[#0A192F]/5 dark:hover:bg-white/8'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold truncate">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-[#0A192F]/60 dark:text-slate-400 truncate">
                                {item.subtitle}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {item.meta && (
                                <span className="text-[11px] font-bold font-mono-num text-[#FF224C] dark:text-[#D4F128]">
                                  {item.meta}
                                </span>
                              )}
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#0A192F]/40 dark:text-slate-400 rtl:-scale-x-100" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
