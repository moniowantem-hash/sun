'use client';

import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, Star } from 'lucide-react';
import { Language, SolarComponent, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';
import InteractiveHeading from './InteractiveHeading';
import FavoriteHeartButton from './FavoriteHeartButton';

interface ProductRailProps {
  title: string;
  subtitle?: string;
  items: SolarComponent[];
  storesById: Record<string, SolarStore>;
  favoriteProductIds?: string[];
  lang: Language;
  t: Translations;
  onAddToCart: (
    componentId: string,
    qty?: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onVisitStore: (storeId: string) => void;
  onInspectProduct: (
    component: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
  onToggleFavoriteProduct?: (componentId: string) => void;
}

export default function ProductRail({
  title,
  subtitle,
  items,
  storesById,
  favoriteProductIds = [],
  lang,
  t,
  onAddToCart,
  onVisitStore,
  onInspectProduct,
  onToggleFavoriteProduct,
}: ProductRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const handleScroll = (direction: 'prev' | 'next') => {
    const el = scrollerRef.current;
    if (!el) return;
    const isRtl = lang === 'ar';
    const step = Math.min(el.clientWidth * 0.8, 640);
    const signedStep = direction === 'next' ? step : -step;
    el.scrollBy({
      left: isRtl ? -signedStep : signedStep,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <InteractiveHeading
            as="h3"
            text={title}
            className="text-lg sm:text-xl font-bold text-[#071E3D] dark:text-white"
          />
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 mt-0.5">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleScroll('prev')}
            aria-label={lang === 'ar' ? 'السابق' : 'Previous items'}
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
            onClick={() => handleScroll('next')}
            aria-label={lang === 'ar' ? 'التالي' : 'Next items'}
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
        ref={scrollerRef}
        className="flex gap-4 overflow-x-auto pt-6 pb-7 -mt-6 -mb-5 px-6 -mx-6 scroll-px-6 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const finalPrice = getEffectiveUnitPrice(item);
          const isFavorite = favoriteProductIds.includes(item.id);
          const store = storesById[item.supplierId];
          const sellerName = store
            ? lang === 'ar'
              ? store.nameAr
              : store.nameEn
            : lang === 'ar'
            ? item.supplierNameAr
            : item.supplierNameEn;
          const imgSrc = getStoreProductFallbackImage(item);

          return (
            <article
              key={item.id}
              data-product-card={item.id}
              data-favorited={isFavorite ? 'true' : 'false'}
              className="product-card-interactive snap-start shrink-0 w-[265px] sm:w-[285px] liquid-glass rounded-[1.75rem] overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-40 w-full overflow-hidden [contain:paint] bg-[#081326]/5 dark:bg-white/5">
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

                  {/* Top overlay controls */}
                  <div className="pointer-events-none absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                    {item.promoPercent > 0 ? (
                      <span className="rounded-full bg-[#FE2553] text-white px-2.5 py-0.5 text-[11px] font-mono-num font-bold shadow-sm">
                        -{item.promoPercent}%
                      </span>
                    ) : item.condition === 'used' ? (
                      <span className="rounded-full bg-[#081326]/85 text-[#D4F128] px-2.5 py-0.5 text-[11px] font-bold">
                        {lang === 'ar' ? 'مستعمل مفحوص' : 'Certified Used'}
                      </span>
                    ) : (
                      <span />
                    )}

                    <div className="pointer-events-auto flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#081326]/75 backdrop-blur-md text-white px-2 py-0.5 text-[11px] font-mono-num font-semibold">
                        <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                        {item.rating.toFixed(1)}
                      </span>
                      {onToggleFavoriteProduct && (
                        <FavoriteHeartButton
                          isFavorite={isFavorite}
                          size="sm"
                          addLabel={lang === 'ar' ? t.dock.addToFavorites : 'Add to favorites'}
                          removeLabel={t.dock.removeFromFavorites}
                          onToggle={() => onToggleFavoriteProduct(item.id)}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#071E3D]/65 dark:text-slate-300">
                    <span className="font-semibold uppercase tracking-wide">
                      {item.brand}
                    </span>
                    <span className="font-mono-num">
                      {item.powerWatts
                        ? `${item.powerWatts}W`
                        : item.capacityAh
                        ? `${item.capacityAh}Ah`
                        : `${item.warrantyYears}y`}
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
                    <h4 className="text-sm font-bold text-[#071E3D] dark:text-white leading-snug line-clamp-2 hover:text-[#FE2553] dark:hover:text-[#D4F128] transition-colors">
                      {lang === 'ar' ? item.modelAr : item.modelEn}
                    </h4>
                  </button>

                  {/* Clickable Store / Seller Link */}
                  <button
                    type="button"
                    onClick={() => onVisitStore(item.supplierId)}
                    className="text-xs font-semibold text-[#FF9A00] hover:underline truncate max-w-full block text-start"
                  >
                    {t.marketplace.soldBy} {sellerName}
                  </button>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2.5 border-t border-[#071E3D]/8 dark:border-white/10 flex items-center justify-between gap-2">
                <div className="font-mono-num">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-[#071E3D] dark:text-white">
                      ${finalPrice}
                    </span>
                    {item.promoPercent > 0 && (
                      <span className="text-[11px] line-through text-[#071E3D]/45 dark:text-slate-400">
                        ${item.priceUsd}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#071E3D]/60 dark:text-slate-400">
                    {item.stock > 0
                      ? `${item.stock} ${t.marketplace.inStock}`
                      : t.marketplace.outOfStock}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={item.stock <= 0}
                  onClick={(e) => {
                    const card = e.currentTarget.closest('[data-product-card]');
                    const thumb = card?.querySelector('img') as HTMLElement | null;
                    onAddToCart(item.id, 1, thumb ?? e.currentTarget);
                  }}
                  className="rounded-full bg-[#081326] text-[#D4F128] hover:bg-[#0f2547] disabled:opacity-40 dark:bg-[#FFB000] dark:text-[#081326] px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{t.marketplace.addToCart}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
