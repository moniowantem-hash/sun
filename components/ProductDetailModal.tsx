'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  X,
} from 'lucide-react';
import { Language, SolarComponent, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';
import FavoriteHeartButton from './FavoriteHeartButton';
import QuantityPill from './QuantityPill';

export interface ProductModalOrigin {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ProductDetailModalProps {
  product: SolarComponent | null;
  store: SolarStore | null;
  originRect?: ProductModalOrigin | null;
  getLiveOriginRect?: () => ProductModalOrigin | null;
  onRevealOriginCard?: () => void;
  isFavorite?: boolean;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onAddToCart: (
    componentId: string,
    qty: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onVisitStore: (storeId: string) => void;
  onToggleFavorite?: (componentId: string) => void;
}

const LUXURY_EASE = 'cubic-bezier(0.25, 1, 0.35, 1)';

export default function ProductDetailModal({
  product,
  store,
  originRect = null,
  getLiveOriginRect,
  onRevealOriginCard,
  isFavorite = false,
  lang,
  t,
  onClose,
  onAddToCart,
  onVisitStore,
  onToggleFavorite,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);

  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const contentPaneRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  const handleRequestClose = useCallback(
    (afterClose?: () => void) => {
      if (closingRef.current) return;
      closingRef.current = true;

      const modalEl = modalRef.current;
      const backdropEl = backdropRef.current;
      const contentEl = contentPaneRef.current;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion || !modalEl) {
        onRevealOriginCard?.();
        onClose();
        afterClose?.();
        return;
      }

      activeAnimRef.current?.cancel();

      const liveOriginRect = getLiveOriginRect?.() ?? originRect;
      const currentRect = modalEl.getBoundingClientRect();

      let targetTransform = 'translate3d(0, 18px, 0) scale(0.92, 0.92)';
      let targetOpacity = 0;

      if (liveOriginRect && currentRect.width > 0 && currentRect.height > 0) {
        const originCx = liveOriginRect.left + liveOriginRect.width / 2;
        const originCy = liveOriginRect.top + liveOriginRect.height / 2;
        const modalCx = currentRect.left + currentRect.width / 2;
        const modalCy = currentRect.top + currentRect.height / 2;

        const dx = originCx - modalCx;
        const dy = originCy - modalCy;
        const sx = Math.max(0.18, Math.min(1, liveOriginRect.width / currentRect.width));
        const sy = Math.max(0.18, Math.min(1, liveOriginRect.height / currentRect.height));

        targetTransform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        targetOpacity = 0.12;
      }

      if (contentEl) {
        contentEl.animate(
          [
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
          ],
          { duration: 180, easing: 'ease-out', fill: 'forwards' }
        );
      }

      if (backdropEl) {
        backdropEl.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 420,
          easing: LUXURY_EASE,
          fill: 'forwards',
        });
      }

      // Gently restore underlying card slot mid-shrink
      const revealTimer = window.setTimeout(() => {
        onRevealOriginCard?.();
      }, 280);

      const shrinkAnim = modalEl.animate(
        [
          { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
          { transform: targetTransform, opacity: targetOpacity },
        ],
        {
          duration: 480,
          easing: LUXURY_EASE,
          fill: 'forwards',
        }
      );

      activeAnimRef.current = shrinkAnim;

      shrinkAnim.finished
        .catch(() => {})
        .finally(() => {
          window.clearTimeout(revealTimer);
          onRevealOriginCard?.();
          onClose();
          afterClose?.();
        });
    },
    [getLiveOriginRect, onClose, onRevealOriginCard, originRect]
  );

  // Lock page scroll while modal is active & restore cleanly
  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRequestClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      onRevealOriginCard?.();
    };
  }, [product, handleRequestClose, onRevealOriginCard]);

  // Execute FLIP Expansion on Mount before First Paint
  useLayoutEffect(() => {
    if (!product) return;
    closingRef.current = false;

    const modalEl = modalRef.current;
    const backdropEl = backdropRef.current;
    if (!modalEl) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      if (backdropEl) backdropEl.style.opacity = '1';
      return;
    }

    if (backdropEl) {
      backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 500,
        easing: LUXURY_EASE,
        fill: 'both',
      });
    }

    const targetRect = modalEl.getBoundingClientRect();
    let initialTransform = 'translate3d(0, 24px, 0) scale(0.92, 0.92)';
    let initialOpacity = 0;

    if (originRect && targetRect.width > 0 && targetRect.height > 0) {
      const originCx = originRect.left + originRect.width / 2;
      const originCy = originRect.top + originRect.height / 2;
      const modalCx = targetRect.left + targetRect.width / 2;
      const modalCy = targetRect.top + targetRect.height / 2;

      const dx = originCx - modalCx;
      const dy = originCy - modalCy;
      const sx = Math.max(0.18, Math.min(1, originRect.width / targetRect.width));
      const sy = Math.max(0.18, Math.min(1, originRect.height / targetRect.height));

      initialTransform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      initialOpacity = 0.78;
    }

    const expandAnim = modalEl.animate(
      [
        { transform: initialTransform, opacity: initialOpacity },
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1 },
      ],
      {
        duration: 520,
        easing: LUXURY_EASE,
        fill: 'both',
      }
    );

    activeAnimRef.current = expandAnim;
    return () => {
      expandAnim.cancel();
    };
  }, [product, originRect]);

  if (!product) return null;

  const finalPrice = getEffectiveUnitPrice(product);
  const imgSrc = getStoreProductFallbackImage(product);
  const title = lang === 'ar' ? product.modelAr : product.modelEn;
  const storeName = store
    ? lang === 'ar'
      ? store.nameAr
      : store.nameEn
    : lang === 'ar'
    ? product.supplierNameAr
    : product.supplierNameEn;

  const description =
    (lang === 'ar' ? product.descriptionAr : product.descriptionEn) ||
    (lang === 'ar'
      ? 'مكون طاقة شمسية مفحوص ومطابق لمعايير صن سيل الهندسية.'
      : 'Tested commercial solar hardware compliant with SunCell engineering standards.');

  const specRows: { label: string; value: string }[] = [
    {
      label: lang === 'ar' ? 'الماركة' : 'Brand',
      value: product.brand,
    },
    {
      label: lang === 'ar' ? 'الحالة' : 'Condition',
      value:
        product.condition === 'used'
          ? lang === 'ar'
            ? 'مستعمل مفحوص'
            : 'Certified Used'
          : lang === 'ar'
          ? 'جديد أصلي'
          : 'Brand New',
    },
    {
      label: lang === 'ar' ? 'الضمان' : 'Warranty',
      value: `${product.warrantyYears} ${t.marketplace.warranty}`,
    },
    {
      label: lang === 'ar' ? 'التقييم' : 'Rating',
      value: `${product.rating.toFixed(1)} / 5.0`,
    },
  ];

  if (product.powerWatts) {
    specRows.push({
      label: lang === 'ar' ? 'الاستطاعة الاسمية' : 'Rated Power',
      value: `${product.powerWatts.toLocaleString()} W`,
    });
  }
  if (product.efficiencyPct) {
    specRows.push({
      label: lang === 'ar' ? 'الكفاءة' : 'Efficiency',
      value: `${product.efficiencyPct}%`,
    });
  }
  if (product.voltage) {
    specRows.push({
      label: lang === 'ar' ? 'الجهد' : 'System Voltage',
      value: `${product.voltage} V`,
    });
  }
  if (product.capacityAh) {
    specRows.push({
      label: lang === 'ar' ? 'السعة' : 'Capacity',
      value: `${product.capacityAh} Ah`,
    });
  }
  if (product.chemistry) {
    specRows.push({
      label: lang === 'ar' ? 'الكيمياء' : 'Chemistry',
      value: product.chemistry === 'lithium' ? 'LiFePO4' : 'Deep-Cycle Gel',
    });
  }
  if (product.dod) {
    specRows.push({
      label: lang === 'ar' ? 'عمق التفريغ الآمن' : 'Safe DoD',
      value: `${Math.round(product.dod * 100)}%`,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* SunCell Deep Navy Frosted Backdrop Overlay */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => handleRequestClose()}
        style={{
          backgroundColor: 'rgba(10, 25, 47, 0.45)',
          backdropFilter: 'blur(12px) saturate(120%) brightness(0.75)',
          WebkitBackdropFilter: 'blur(12px) saturate(120%) brightness(0.75)',
          willChange: 'opacity',
        }}
        className="fixed inset-0"
      />

      {/* Centered Expanding FLIP Product Card Modal */}
      <div
        ref={modalRef}
        style={{
          contain: 'layout paint',
          willChange: 'transform, opacity',
          transformOrigin: 'center center',
        }}
        className="relative z-10 bg-[#FFFDF7] dark:bg-[#081326] border border-[#E6DEC8] dark:border-white/15 rounded-[28px] max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-[0_32px_80px_-16px_rgba(10,25,47,0.45)] grid grid-cols-1 md:grid-cols-12"
      >
        {/* Left: Product Image Column */}
        <div className="md:col-span-5 relative min-h-[240px] md:min-h-[380px] bg-[#0A192F]/8 overflow-hidden">
          <img
            src={imgSrc}
            alt={title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center modal-image-expand"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081326]/25 via-transparent to-transparent"
          />
          {product.promoPercent > 0 && (
            <span
              style={{ animationDelay: '180ms' }}
              className="modal-badge-pop absolute top-4 start-4 rounded-full bg-[#FF224C] text-white px-3 py-1 text-xs font-mono-num font-bold shadow-md"
            >
              -{product.promoPercent}%
            </span>
          )}
        </div>

        {/* Right: Staggered Engineering & Purchase Details Pane */}
        <div
          ref={contentPaneRef}
          className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5 overflow-y-auto cad-scrollbar"
        >
          <div className="space-y-4">
            {/* Cascade 1: Header, Brand, Title & Interactive Action Buttons */}
            <div
              style={{ animationDelay: '150ms' }}
              className="modal-stagger-item flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#FF9A00]">
                  {product.brand} · {product.category.toUpperCase()}
                </p>
                <h2 className="text-xl font-bold text-[#0A192F] dark:text-white leading-snug mt-1">
                  {title}
                </h2>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {onToggleFavorite && (
                  <FavoriteHeartButton
                    isFavorite={isFavorite}
                    variant="modal"
                    animationDelay="195ms"
                    addLabel={lang === 'ar' ? t.dock.addToFavorites : 'Add to favorites'}
                    removeLabel={t.dock.removeFromFavorites}
                    onToggle={() => onToggleFavorite(product.id)}
                  />
                )}
                <button
                  type="button"
                  style={{ animationDelay: '215ms' }}
                  onClick={() => handleRequestClose()}
                  aria-label={t.storefront.closeModal}
                  className="modal-badge-pop group/close suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
                >
                  <X className="h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.35,1)] group-hover/close:rotate-45" />
                </button>
              </div>
            </div>

            {/* Cascade 2: Store Attribution Bar */}
            <div
              style={{ animationDelay: '185ms' }}
              className="modal-stagger-item flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF7F0] dark:bg-white/8 px-3.5 py-2.5 border border-[#E6DEC8] dark:border-white/10"
            >
              <button
                type="button"
                onClick={() =>
                  handleRequestClose(() => onVisitStore(product.supplierId))
                }
                className="flex items-center gap-2 text-xs font-bold text-[#0A192F] dark:text-[#D4F128] hover:underline"
              >
                <Store className="h-4 w-4 text-[#FF9A00]" />
                <span>{storeName}</span>
                {store?.verified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                )}
              </button>
              <span className="text-xs text-[#0A192F]/65 dark:text-slate-300 inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#FF9A00]" />
                {product.city}
              </span>
            </div>

            {/* Cascade 3: Product Narrative */}
            <p
              style={{ animationDelay: '220ms' }}
              className="modal-stagger-item text-xs sm:text-sm text-[#0A192F]/80 dark:text-slate-300 leading-relaxed"
            >
              {description}
            </p>

            {/* Cascade 4: Technical Specs Grid */}
            <div
              style={{ animationDelay: '255ms' }}
              className="modal-stagger-item space-y-2"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A192F]/60 dark:text-slate-400">
                {t.storefront.specsTitle}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {specRows.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl bg-[#0A192F]/5 dark:bg-white/5 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-[#0A192F]/65 dark:text-slate-300">
                      {spec.label}
                    </span>
                    <span className="font-mono-num font-bold text-[#0A192F] dark:text-white">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Cascade 5: Pricing + Quantity + Add to Order CTA */}
          <div
            style={{ animationDelay: '290ms' }}
            className="modal-stagger-item pt-4 border-t border-[#E6DEC8] dark:border-white/10 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="font-mono-num">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-[#0A192F] dark:text-[#D4F128]">
                  ${(finalPrice * qty).toLocaleString()}
                </span>
                {product.promoPercent > 0 && (
                  <span className="text-xs line-through text-[#0A192F]/45 dark:text-slate-400">
                    ${(product.priceUsd * qty).toLocaleString()}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#0A192F]/65 dark:text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                <span>
                  {product.stock} {t.marketplace.inStock} ·{' '}
                  <Star className="inline h-3 w-3 fill-[#FFB000] text-[#FFB000]" />{' '}
                  {product.rating.toFixed(1)}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <QuantityPill
                value={qty}
                min={1}
                max={Math.max(1, product.stock)}
                onChange={setQty}
                size="sm"
                decreaseLabel="Decrease quantity"
                increaseLabel="Increase quantity"
              />

              <button
                type="button"
                disabled={product.stock <= 0}
                style={{ animationDelay: '320ms' }}
                onClick={(e) => {
                  const modalImg = modalRef.current?.querySelector('img') as HTMLElement | null;
                  onAddToCart(product.id, qty, modalImg ?? e.currentTarget);
                  handleRequestClose();
                }}
                className="modal-badge-pop rounded-full bg-[#FF224C] hover:bg-[#e11b47] active:scale-[0.97] disabled:opacity-40 px-5 py-2.5 text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 transition-all shadow-md shadow-[#FF224C]/25"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>{t.marketplace.addToCart}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
