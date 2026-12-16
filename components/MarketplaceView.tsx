'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import QuantityPill from './QuantityPill';
import {
  CartItem,
  ComponentCategory,
  ItemCondition,
  Language,
  MckpSolution,
  ServiceRequest,
  SolarComponent,
  SolarStore,
  TechnicianProfile,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';
import InteractiveHeading from './InteractiveHeading';
import StoreCard from './StoreCard';
import ProductRail from './ProductRail';
import FavoriteHeartButton from './FavoriteHeartButton';
import VerifiedTechniciansSection from './VerifiedTechniciansSection';
import LiquidWaveFill from './LiquidWaveFill';
import MarketplaceFilterDropdown, {
  MarketplaceDropdownOption,
} from './MarketplaceFilterDropdown';

type RailPreset =
  | 'new_arrivals'
  | 'panels'
  | 'inverters'
  | 'batteries'
  | 'offers';

interface MarketplaceViewProps {
  lang: Language;
  t: Translations;
  stores: SolarStore[];
  inventory: SolarComponent[];
  technicians: TechnicianProfile[];
  mckp: MckpSolution;
  cart: CartItem[];
  favoriteProductIds: string[];
  onAddToCart: (
    componentId: string,
    qty?: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onUpdateCartQty: (componentId: string, qty: number) => void;
  onLoadMckpBundle: () => void;
  onPlaceOrder: () => void;
  onCreateServiceRequest: (
    tech: TechnicianProfile,
    type: ServiceRequest['type'],
    notes: string
  ) => void;
  onVisitStore: (storeId: string) => void;
  onInspectProduct: (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
  onToggleFavoriteProduct: (componentId: string) => void;
  onOpenSupplierPortal: () => void;
  onExploreAllTechnicians: () => void;
  onViewTechnicianProfile: (technicianId: string) => void;
  onContactTechnician?: (tech: TechnicianProfile) => void;
}

export default function MarketplaceView({
  lang,
  t,
  stores,
  inventory,
  technicians,
  mckp,
  cart,
  favoriteProductIds,
  onAddToCart,
  onUpdateCartQty,
  onLoadMckpBundle,
  onPlaceOrder,
  onCreateServiceRequest,
  onVisitStore,
  onInspectProduct,
  onToggleFavoriteProduct,
  onOpenSupplierPortal,
  onExploreAllTechnicians,
  onViewTechnicianProfile,
  onContactTechnician,
}: MarketplaceViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | ComponentCategory>('all');
  const [condFilter, setCondFilter] = useState<'all' | ItemCondition>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [promoOnly, setPromoOnly] = useState(false);
  const [openFilterMenu, setOpenFilterMenu] = useState<
    'store' | 'condition' | null
  >(null);
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [activeRailPreset, setActiveRailPreset] =
    useState<RailPreset>('new_arrivals');

  const [bookingTech, setBookingTech] = useState<TechnicianProfile | null>(
    null
  );
  const [serviceType, setServiceType] =
    useState<ServiceRequest['type']>('installation');
  const [serviceNotes, setServiceNotes] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const newStoresScrollerRef = useRef<HTMLDivElement>(null);

  const storesById = useMemo(() => {
    const map: Record<string, SolarStore> = {};
    for (const s of stores) {
      map[s.id] = s;
    }
    return map;
  }, [stores]);

  const productCountByStore = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of inventory) {
      counts[item.supplierId] = (counts[item.supplierId] ?? 0) + 1;
    }
    return counts;
  }, [inventory]);

  const storeDropdownOptions = useMemo<MarketplaceDropdownOption<string>[]>(
    () => [
      {
        value: 'all',
        label: t.marketplace.allStoresOption,
        icon: Layers,
      },
      ...stores.map((s) => ({
        value: s.id,
        label: lang === 'ar' ? s.nameAr : s.nameEn,
        meta:
          productCountByStore[s.id] !== undefined
            ? String(productCountByStore[s.id])
            : undefined,
        icon: Store,
      })),
    ],
    [lang, productCountByStore, stores, t.marketplace.allStoresOption]
  );

  const conditionDropdownOptions = useMemo<
    MarketplaceDropdownOption<'all' | ItemCondition>[]
  >(
    () => [
      {
        value: 'all',
        label: t.marketplace.conditionAll,
        icon: Layers,
      },
      {
        value: 'new',
        label: t.marketplace.conditionNew,
        icon: Sparkles,
      },
      {
        value: 'used',
        label: t.marketplace.conditionUsed,
        icon: ShieldCheck,
      },
    ],
    [
      t.marketplace.conditionAll,
      t.marketplace.conditionNew,
      t.marketplace.conditionUsed,
    ]
  );

  const featuredStores = useMemo(
    () => stores.filter((s) => s.isFeatured).slice(0, 4),
    [stores]
  );

  const newStores = useMemo(() => {
    const news = stores.filter((s) => s.isNew);
    return news.length > 0 ? news : stores.slice(0, 3);
  }, [stores]);

  const popularStores = useMemo(
    () =>
      [...stores]
        .sort((a, b) => b.popularityScore - a.popularityScore || b.rating - a.rating)
        .slice(0, 3),
    [stores]
  );

  const bestProductsRail = useMemo(
    () =>
      [...inventory]
        .sort(
          (a, b) =>
            (b.soldCount ?? 0) + b.rating * 20 - ((a.soldCount ?? 0) + a.rating * 20)
        )
        .slice(0, 8),
    [inventory]
  );

  const curatedCategoryRailItems = useMemo(() => {
    if (activeRailPreset === 'new_arrivals') {
      const news = inventory.filter((i) => i.isNewArrival);
      return news.length > 0 ? news : inventory.slice(0, 6);
    }
    if (activeRailPreset === 'panels') {
      return inventory.filter((i) => i.category === 'panel');
    }
    if (activeRailPreset === 'inverters') {
      return inventory.filter((i) => i.category === 'inverter');
    }
    if (activeRailPreset === 'batteries') {
      return inventory.filter((i) => i.category === 'battery');
    }
    return inventory.filter((i) => i.promoPercent > 0);
  }, [inventory, activeRailPreset]);

  const activeRailTitle = useMemo(() => {
    switch (activeRailPreset) {
      case 'new_arrivals':
        return t.marketplace.railNewArrivals;
      case 'panels':
        return t.marketplace.railBestPanels;
      case 'inverters':
        return t.marketplace.railRecommendedInverters;
      case 'batteries':
        return t.marketplace.railBatteries;
      case 'offers':
        return t.marketplace.railSpecialOffers;
    }
  }, [activeRailPreset, t]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (condFilter !== 'all' && item.condition !== condFilter) return false;
      if (storeFilter !== 'all' && item.supplierId !== storeFilter) return false;
      if (promoOnly && item.promoPercent <= 0) return false;
      return true;
    });
  }, [inventory, catFilter, condFilter, storeFilter, promoOnly]);

  const cities = useMemo(
    () => Array.from(new Set(technicians.map((tech) => tech.city))),
    [technicians]
  );

  const filteredTechs = useMemo(() => {
    if (cityFilter === 'all') return technicians;
    return technicians.filter((tech) => tech.city === cityFilter);
  }, [technicians, cityFilter]);

  const cartDetails = useMemo(() => {
    return cart
      .map((ci) => {
        const comp = inventory.find((i) => i.id === ci.componentId);
        if (!comp) return null;
        const unitPrice = getEffectiveUnitPrice(comp);
        return { comp, qty: ci.quantity, unitPrice };
      })
      .filter(Boolean) as { comp: SolarComponent; qty: number; unitPrice: number }[];
  }, [cart, inventory]);

  const cartTotal = cartDetails.reduce(
    (sum, line) => sum + line.unitPrice * line.qty,
    0
  );

  const scrollNewStores = (direction: 'prev' | 'next') => {
    const el = newStoresScrollerRef.current;
    if (!el) return;
    const isRtl = lang === 'ar';
    const delta = direction === 'next' ? 380 : -380;
    el.scrollBy({
      left: isRtl ? -delta : delta,
      behavior: 'smooth',
    });
  };

  const handleCheckout = () => {
    onPlaceOrder();
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTech) return;
    onCreateServiceRequest(bookingTech, serviceType, serviceNotes);
    setBookingTech(null);
    setServiceNotes('');
    setFeedbackBanner(t.marketplace.serviceSuccess);
    setTimeout(() => setFeedbackBanner(null), 5000);
  };

  return (
    <div className="space-y-10">
      {/* Header & Seller Storefront Launch Callout */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <InteractiveHeading
            as="h1"
            text={t.marketplace.title}
            className="text-2xl sm:text-3xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-sm sm:text-base text-[#071E3D]/75 dark:text-slate-300 mt-1 max-w-2xl">
            {t.marketplace.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={onOpenSupplierPortal}
            className="rounded-full bg-[var(--accent-watermelon)] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#FE2553]/25 hover:bg-[#e11b47] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Store className="h-4 w-4 text-white" />
            <span>{t.marketplace.createStorePromptCta}</span>
          </button>

          <button
            type="button"
            onClick={onExploreAllTechnicians}
            className="liquid-glass suncell-budget-liquid-btn suncell-budget-liquid-btn--compact suncell-portal-liquid-btn group rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <LiquidWaveFill compact />
            <span className="relative z-10 inline-flex items-center gap-2 suncell-budget-liquid-label">
              <Wrench className="h-4 w-4 text-[#FF9A00] suncell-portal-liquid-icon" />
              <span>{t.marketplace.techniciansPortalCta}</span>
            </span>
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="rounded-full bg-[#071E3D] text-[#D4F128] px-5 py-3 flex items-center gap-2.5 text-sm font-semibold shadow-lg">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Smart Order Matching Banner from MCKP */}
      {mckp.feasible && mckp.panel && mckp.inverter && mckp.battery && (
        <div className="rounded-[2rem] bg-[#071E3D] text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#D4F128]">
              <Sparkles className="h-4 w-4 text-[#FF9A00]" />
              <span>{t.marketplace.smartMatchBanner}</span>
            </div>
            <p className="text-sm sm:text-base font-semibold">
              {mckp.panelCount}× {mckp.panel.brand} + 1× {mckp.inverter.brand} +{' '}
              {mckp.batteryCount}× {mckp.battery.brand} —{' '}
              <span className="font-mono-num text-[#FF9A00]">
                ${mckp.effectiveCostAfterPromoUsd.toLocaleString()}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadMckpBundle}
            className="rounded-full bg-[#FE2553] hover:bg-[#e11b47] px-6 py-3 text-sm font-bold text-white transition-colors whitespace-nowrap shrink-0"
          >
            {t.marketplace.smartMatchCta}
          </button>
        </div>
      )}

      {/* 1. Featured Solar Stores Showcase */}
      <section className="space-y-4">
        <div>
          <InteractiveHeading
            as="h2"
            text={t.marketplace.featuredStoresTitle}
            className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
            {t.marketplace.featuredStoresSub}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {featuredStores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              productCount={productCountByStore[store.id] ?? 0}
              lang={lang}
              t={t}
              onVisitStore={onVisitStore}
            />
          ))}
        </div>
      </section>

      {/* 2. Best Products from Solar Stores Horizontal Rail */}
      <ProductRail
        title={t.marketplace.railBestProducts}
        items={bestProductsRail}
        storesById={storesById}
        favoriteProductIds={favoriteProductIds}
        lang={lang}
        t={t}
        onAddToCart={onAddToCart}
        onVisitStore={onVisitStore}
        onInspectProduct={onInspectProduct}
        onToggleFavoriteProduct={onToggleFavoriteProduct}
      />

      {/* 3. New Solar Stores Horizontal Carousel */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <InteractiveHeading
              as="h2"
              text={t.marketplace.newStoresTitle}
              className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white"
            />
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
              {t.marketplace.newStoresSub}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollNewStores('prev')}
              aria-label={lang === 'ar' ? 'السابق' : 'Previous stores'}
              className="liquid-glass h-9 w-9 rounded-full flex items-center justify-center text-[#071E3D] dark:text-white hover:bg-[#081326] hover:text-[#D4F128] dark:hover:bg-[#FFB000] dark:hover:text-[#081326] transition-colors"
            >
              {lang === 'ar' ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => scrollNewStores('next')}
              aria-label={lang === 'ar' ? 'التالي' : 'Next stores'}
              className="liquid-glass h-9 w-9 rounded-full flex items-center justify-center text-[#071E3D] dark:text-white hover:bg-[#081326] hover:text-[#D4F128] dark:hover:bg-[#FFB000] dark:hover:text-[#081326] transition-colors"
            >
              {lang === 'ar' ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div
          ref={newStoresScrollerRef}
          className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {newStores.map((store) => (
            <div key={store.id} className="snap-start shrink-0 w-[310px] sm:w-[360px]">
              <StoreCard
                store={store}
                productCount={productCountByStore[store.id] ?? 0}
                lang={lang}
                t={t}
                onVisitStore={onVisitStore}
                compact
              />
            </div>
          ))}
        </div>
      </section>

      {/* Verified Solar Technicians Showcase */}
      <VerifiedTechniciansSection
        lang={lang}
        t={t}
        technicians={technicians}
        onExploreAll={onExploreAllTechnicians}
        onViewProfile={onViewTechnicianProfile}
        onContactTechnician={(tech) => {
          if (onContactTechnician) {
            onContactTechnician(tech);
          } else {
            setBookingTech(tech);
          }
        }}
      />

      {/* 4. Curated Category & Offers Horizontal Product Rail */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['new_arrivals', t.marketplace.railNewArrivals],
              ['panels', t.marketplace.railBestPanels],
              ['inverters', t.marketplace.railRecommendedInverters],
              ['batteries', t.marketplace.railBatteries],
              ['offers', t.marketplace.railSpecialOffers],
            ] as [RailPreset, string][]
          ).map(([presetKey, label]) => (
            <button
              key={presetKey}
              type="button"
              onClick={() => setActiveRailPreset(presetKey)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                activeRailPreset === presetKey
                  ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326]'
                  : 'liquid-glass text-[#071E3D] dark:text-slate-200 hover:bg-white/70 dark:hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <ProductRail
          title={activeRailTitle}
          items={curatedCategoryRailItems}
          storesById={storesById}
          favoriteProductIds={favoriteProductIds}
          lang={lang}
          t={t}
          onAddToCart={onAddToCart}
          onVisitStore={onVisitStore}
          onInspectProduct={onInspectProduct}
          onToggleFavoriteProduct={onToggleFavoriteProduct}
        />
      </div>

      {/* 5. Popular Solar Stores Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#FE2553]" />
              <InteractiveHeading
                as="span"
                text={t.marketplace.popularStoresTitle}
                className="inline"
              />
            </h2>
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
              {t.marketplace.popularStoresSub}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {popularStores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              productCount={productCountByStore[store.id] ?? 0}
              lang={lang}
              t={t}
              onVisitStore={onVisitStore}
              compact
            />
          ))}
        </div>
      </section>

      {/* Main Split: Full Filterable Marketplace Catalog + Purchase Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 space-y-5">
          {/* Filter Bar */}
          <div className="liquid-glass rounded-[1.75rem] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', t.marketplace.filterAll],
                  ['panel', t.marketplace.filterPanels],
                  ['inverter', t.marketplace.filterInverters],
                  ['battery', t.marketplace.filterBatteries],
                  ['accessory', t.marketplace.filterAccessories],
                ] as ['all' | ComponentCategory, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCatFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    catFilter === key
                      ? 'bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D]'
                      : 'text-[#071E3D]/75 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <MarketplaceFilterDropdown<string>
                open={openFilterMenu === 'store'}
                onOpenChange={(next) =>
                  setOpenFilterMenu(next ? 'store' : null)
                }
                value={storeFilter}
                options={storeDropdownOptions}
                onChange={setStoreFilter}
                ariaLabel={t.marketplace.allStoresOption}
                lang={lang}
                triggerIcon={Store}
                menuMinWidth={248}
              />

              <MarketplaceFilterDropdown<'all' | ItemCondition>
                open={openFilterMenu === 'condition'}
                onOpenChange={(next) =>
                  setOpenFilterMenu(next ? 'condition' : null)
                }
                value={condFilter}
                options={conditionDropdownOptions}
                onChange={setCondFilter}
                ariaLabel={t.marketplace.conditionAll}
                lang={lang}
                triggerIcon={Sparkles}
                menuMinWidth={210}
              />

              <button
                type="button"
                onClick={() => setPromoOnly((p) => !p)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  promoOnly
                    ? 'bg-[#FE2553] text-white'
                    : 'bg-white/70 dark:bg-white/10 text-[#071E3D] dark:text-slate-200'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                <span>{t.marketplace.promoOnly}</span>
              </button>
            </div>
          </div>

          {/* Component Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredInventory.map((item) => {
              const finalPrice = getEffectiveUnitPrice(item);
              const isFavorite = favoriteProductIds.includes(item.id);
              const store = storesById[item.supplierId];
              const sellerLabel = store
                ? lang === 'ar'
                  ? store.nameAr
                  : store.nameEn
                : lang === 'ar'
                ? item.supplierNameAr
                : item.supplierNameEn;
              const imgSrc = getStoreProductFallbackImage(item);

              return (
                <div
                  key={item.id}
                  data-product-card={item.id}
                  data-favorited={isFavorite ? 'true' : 'false'}
                  className="product-card-interactive liquid-glass rounded-[2rem] overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden [contain:paint] bg-[#081326]/5">
                      <button
                        type="button"
                        onClick={(e) =>
                          onInspectProduct(
                            item,
                            e.currentTarget.closest('[data-product-card]') as HTMLElement | null
                          )
                        }
                        className="h-full w-full block text-start"
                      >
                        <img
                          src={imgSrc}
                          alt={`${item.brand} ${lang === 'ar' ? item.modelAr : item.modelEn}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-center transition-[transform,filter] duration-500 ease-[cubic-bezier(0.25,1,0.35,1)] group-hover:scale-[1.045] group-hover:brightness-[1.06]"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#081326]/45 via-transparent to-transparent"
                        />
                      </button>
                      {item.promoPercent > 0 && (
                        <span className="pointer-events-none absolute top-3 start-3 rounded-full bg-[#FE2553] text-white px-2.5 py-0.5 text-xs font-mono-num font-bold">
                          -{item.promoPercent}%
                        </span>
                      )}
                      <div className="absolute top-3 end-3">
                        <FavoriteHeartButton
                          isFavorite={isFavorite}
                          size="md"
                          addLabel={lang === 'ar' ? t.dock.addToFavorites : 'Add to favorites'}
                          removeLabel={t.dock.removeFromFavorites}
                          onToggle={() => onToggleFavoriteProduct(item.id)}
                        />
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#071E3D]/65 dark:text-slate-300">
                        <span>
                          {item.brand} ·{' '}
                          {item.condition === 'used'
                            ? lang === 'ar'
                              ? 'مستعمل مفحوص'
                              : 'Certified Used'
                            : lang === 'ar'
                            ? 'جديد'
                            : 'New'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono-num font-bold text-[#071E3D] dark:text-[#D4F128]">
                          <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                          {item.rating.toFixed(1)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) =>
                          onInspectProduct(
                            item,
                            e.currentTarget.closest('[data-product-card]') as HTMLElement | null
                          )
                        }
                        className="text-start block w-full"
                      >
                        <h3 className="text-base font-bold text-[#071E3D] dark:text-white leading-snug hover:text-[#FE2553] dark:hover:text-[#D4F128] transition-colors">
                          {lang === 'ar' ? item.modelAr : item.modelEn}
                        </h3>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#071E3D]/70 dark:text-slate-300">
                        <button
                          type="button"
                          onClick={() => onVisitStore(item.supplierId)}
                          className="font-semibold text-[#FF9A00] hover:underline"
                        >
                          {sellerLabel}
                        </button>
                        <span aria-hidden="true">·</span>
                        <span>{item.city}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {item.warrantyYears} {t.marketplace.warranty}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#071E3D]/8 dark:border-white/10 flex items-center justify-between gap-2">
                    <div className="font-mono-num">
                      <span className="text-lg font-bold text-[#071E3D] dark:text-white">
                        ${finalPrice}
                      </span>
                      {item.promoPercent > 0 && (
                        <span className="ms-2 text-xs line-through text-[#071E3D]/50 dark:text-slate-400">
                          ${item.priceUsd}
                        </span>
                      )}
                      <p className="text-[11px] text-[#071E3D]/60 dark:text-slate-400">
                        {item.stock > 0
                          ? `${item.stock} ${t.marketplace.inStock}`
                          : t.marketplace.outOfStock}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) =>
                          onInspectProduct(
                            item,
                            e.currentTarget.closest('[data-product-card]') as HTMLElement | null
                          )
                        }
                        className="rounded-full bg-[#071E3D]/8 dark:bg-white/10 hover:bg-[#071E3D]/15 px-3 py-2 text-xs font-semibold text-[#071E3D] dark:text-white transition-colors"
                      >
                        {t.marketplace.viewDetails}
                      </button>
                      <button
                        type="button"
                        disabled={item.stock <= 0}
                        onClick={(e) => {
                          const card = e.currentTarget.closest('[data-product-card]');
                          const thumb = card?.querySelector('img') as HTMLElement | null;
                          onAddToCart(item.id, 1, thumb ?? e.currentTarget);
                        }}
                        className="rounded-full bg-[#071E3D] text-[#D4F128] hover:bg-[#0b2a54] disabled:opacity-40 dark:bg-[#FF9A00] dark:text-[#071E3D] px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors"
                      >
                        {t.marketplace.addToCart}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right: Order Cart */}
        <aside className="lg:col-span-4 liquid-glass rounded-[2rem] p-6 space-y-4 sticky top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#FF9A00]" />
              <span>{t.marketplace.cartTitle}</span>
            </h2>
            <span className="font-mono-num text-xs font-bold text-[#FE2553]">
              {cart.reduce((s, c) => s + c.quantity, 0)}
            </span>
          </div>

          {cartDetails.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 py-4">
              {t.marketplace.cartEmpty}
            </p>
          ) : (
            <div className="space-y-3">
              {cartDetails.map(({ comp, qty, unitPrice }) => (
                <div
                  key={comp.id}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#071E3D] dark:text-white truncate">
                      {comp.brand}{' '}
                      {lang === 'ar' ? comp.modelAr : comp.modelEn}
                    </p>
                    <p className="text-xs font-mono-num text-[#FF9A00]">
                      ${unitPrice} × {qty} = ${(unitPrice * qty).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <QuantityPill
                      value={qty}
                      min={0}
                      onChange={(nextQty) => onUpdateCartQty(comp.id, nextQty)}
                      size="xs"
                      decreaseLabel="Decrease cart quantity"
                      increaseLabel="Increase cart quantity"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(comp.id, 0)}
                      className="h-6 w-6 rounded-full text-[#FE2553] flex items-center justify-center"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-3 border-t border-[#071E3D]/10 dark:border-white/10 flex items-center justify-between font-bold">
                <span className="text-sm">
                  {lang === 'ar' ? 'الإجمالي' : 'Total'}
                </span>
                <span className="font-mono-num text-xl text-[#071E3D] dark:text-[#D4F128]">
                  ${cartTotal.toLocaleString()}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] py-3 text-sm font-bold text-white shadow-md shadow-[#FE2553]/25 transition-colors"
              >
                {t.marketplace.placeOrder}
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Create Your Solar Store Seller CTA Banner */}
      <section className="rounded-[2.25rem] bg-[#081326] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xl">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D4F128]">
            <Store className="h-4 w-4 text-[#FFB000]" />
            <span>SunCell Multi-Vendor Ecosystem</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">
            {t.marketplace.createStorePromptTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {t.marketplace.createStorePromptSub}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSupplierPortal}
          className="rounded-full bg-[#FFB000] hover:bg-[#ffc033] text-[#081326] px-6 py-3 text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
        >
          {t.marketplace.createStorePromptCta}
        </button>
      </section>

      {/* Certified Installation & Maintenance Technicians Directory */}
      <section id="technicians-directory" className="scroll-mt-24 space-y-5 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#FF9A00] shrink-0" />
              <InteractiveHeading
                as="span"
                text={t.marketplace.techTitle}
                className="inline"
              />
            </h2>
            <p className="text-sm text-[#071E3D]/70 dark:text-slate-300 mt-1">
              {t.marketplace.techSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCityFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                cityFilter === 'all'
                  ? 'bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D]'
                  : 'liquid-glass text-[#071E3D] dark:text-white'
              }`}
            >
              {t.marketplace.allCities}
            </button>
            {cities.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  cityFilter === c
                    ? 'bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D]'
                    : 'liquid-glass text-[#071E3D] dark:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredTechs.map((tech) => (
            <div
              key={tech.id}
              className="liquid-glass rounded-[2rem] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#071E3D]/70 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#FF9A00]" />
                    {tech.city}
                  </span>
                  <span className="flex items-center gap-1 font-mono-num font-bold text-[#071E3D] dark:text-[#D4F128]">
                    <Star className="h-3.5 w-3.5 fill-[#FF9A00] text-[#FF9A00]" />
                    {tech.rating}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#071E3D] dark:text-white">
                  {lang === 'ar' ? tech.nameAr : tech.nameEn}
                </h3>
                <p className="text-xs text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
                  {lang === 'ar'
                    ? tech.specializationAr
                    : tech.specializationEn}
                </p>
                <p className="text-xs font-mono-num text-[#071E3D]/65 dark:text-slate-400 flex items-center gap-1.5">
                  <Phone className="h-3 w-3" /> {tech.phone}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setBookingTech(tech)}
                className="w-full rounded-full bg-[#071E3D] text-[#D4F128] hover:bg-[#0b2a54] dark:bg-[#FF9A00] dark:text-[#071E3D] py-2.5 text-xs font-bold transition-colors"
              >
                {t.marketplace.requestService}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Technician Booking Modal */}
      {bookingTech && (
        <div className="fixed inset-0 z-50 bg-[#071E3D]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitBooking}
            className="liquid-glass bg-white/95 dark:bg-[#071E3D]/95 rounded-[2rem] max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#071E3D] dark:text-white">
                {lang === 'ar' ? bookingTech.nameAr : bookingTech.nameEn}
              </h3>
              <button
                type="button"
                onClick={() => setBookingTech(null)}
                aria-label={t.storefront.closeModal}
                className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['installation', t.marketplace.serviceTypeInstall],
                  ['maintenance', t.marketplace.serviceTypeMaint],
                  ['emergency', t.marketplace.serviceTypeEmergency],
                ] as [ServiceRequest['type'], string][]
              ).map(([typeKey, label]) => (
                <button
                  key={typeKey}
                  type="button"
                  onClick={() => setServiceType(typeKey)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    serviceType === typeKey
                      ? 'bg-[#FE2553] text-white'
                      : 'bg-[#071E3D]/8 dark:bg-white/10 text-[#071E3D] dark:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              required
              value={serviceNotes}
              onChange={(e) => setServiceNotes(e.target.value)}
              placeholder={t.marketplace.serviceNotesPlaceholder}
              className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-sm text-[#071E3D] dark:text-white"
            />

            <button
              type="submit"
              className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] py-3 text-sm font-bold text-white"
            >
              {t.marketplace.submitServiceRequest}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
