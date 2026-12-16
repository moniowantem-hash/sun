'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Heart,
  MapPin,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { Language, SolarComponent, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';

interface FavoritesModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  favoriteProductIds: string[];
  followedStoreIds: string[];
  inventory: SolarComponent[];
  stores: SolarStore[];
  onClose: () => void;
  onToggleFavoriteProduct: (componentId: string) => void;
  onToggleFollowStore: (storeId: string) => void;
  onAddToCart: (
    componentId: string,
    qty?: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onInspectProduct: (product: SolarComponent) => void;
  onVisitStore: (storeId: string) => void;
  onBrowseMarketplace: () => void;
}

export default function FavoritesModal({
  open,
  lang,
  t,
  favoriteProductIds,
  followedStoreIds,
  inventory,
  stores,
  onClose,
  onToggleFavoriteProduct,
  onToggleFollowStore,
  onAddToCart,
  onInspectProduct,
  onVisitStore,
  onBrowseMarketplace,
}: FavoritesModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'products' | 'stores'>('products');
  const isRtl = lang === 'ar';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const savedProducts = inventory.filter((item) =>
    favoriteProductIds.includes(item.id)
  );
  const followedStores = stores.filter((store) =>
    followedStoreIds.includes(store.id)
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.dock.favoritesTitle}
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
            className="fixed inset-0 bg-[#081326]/50 backdrop-blur-sm"
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.96 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[82vh] flex flex-col rounded-[2rem] bg-[#FFFDF7]/98 dark:bg-[#081326]/96 backdrop-blur-xl border border-[#E6DEC8] dark:border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E6DEC8] dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#FF224C]/12 text-[#FF224C] flex items-center justify-center shrink-0">
                  <Heart className="h-5 w-5 fill-[#FF224C]" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#071E3D] dark:text-white">
                    {t.dock.favoritesTitle}
                  </h2>
                  <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
                    {savedProducts.length} {t.dock.savedProductsTab} ·{' '}
                    {followedStores.length} {t.dock.followedStoresTab}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t.storefront.closeModal}
                className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Segmented Tab Switch */}
            <div className="px-5 sm:px-6 pt-3.5 pb-2 shrink-0">
              <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#0A192F]/6 dark:bg-white/8 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className={`rounded-full py-2 px-3 text-xs font-bold transition-colors ${
                    activeTab === 'products'
                      ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] shadow-sm'
                      : 'text-[#071E3D]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  {t.dock.savedProductsTab} ({savedProducts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('stores')}
                  className={`rounded-full py-2 px-3 text-xs font-bold transition-colors ${
                    activeTab === 'stores'
                      ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] shadow-sm'
                      : 'text-[#071E3D]/75 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
                  }`}
                >
                  {t.dock.followedStoresTab} ({followedStores.length})
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-3 cad-scrollbar">
              {activeTab === 'products' ? (
                savedProducts.length === 0 ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="mx-auto h-14 w-14 rounded-full bg-[#FF224C]/10 text-[#FF224C] flex items-center justify-center">
                      <Heart className="h-6 w-6" />
                    </div>
                    <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                      {t.dock.emptyFavoritesProducts}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBrowseMarketplace();
                      }}
                      className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-6 py-2.5 text-xs font-bold hover:opacity-90 transition-opacity"
                    >
                      {t.dock.browseMarketplace}
                    </button>
                  </div>
                ) : (
                  savedProducts.map((item) => {
                    const price = getEffectiveUnitPrice(item);
                    const imgSrc = getStoreProductFallbackImage(item);
                    const title = lang === 'ar' ? item.modelAr : item.modelEn;
                    const seller =
                      lang === 'ar' ? item.supplierNameAr : item.supplierNameEn;

                    return (
                      <div
                        key={item.id}
                        data-fav-product-row={item.id}
                        className="rounded-3xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 p-3.5 flex items-center gap-3.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onInspectProduct(item);
                          }}
                          className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden bg-[#081326]/8 shrink-0"
                        >
                          <img
                            src={imgSrc}
                            alt={title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-[#FF9A00]">
                              {item.brand}
                            </span>
                            <span className="font-mono-num text-sm font-bold text-[#071E3D] dark:text-[#D4F128]">
                              ${price.toLocaleString()}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspectProduct(item);
                            }}
                            className="text-start block w-full"
                          >
                            <h3 className="text-sm font-bold text-[#071E3D] dark:text-white truncate hover:text-[#FF224C] transition-colors">
                              {title}
                            </h3>
                          </button>
                          <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 truncate">
                            {seller} · {item.city}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={item.stock <= 0}
                            onClick={(e) => {
                              const row = e.currentTarget.closest('[data-fav-product-row]');
                              const thumb = row?.querySelector('img') as HTMLElement | null;
                              onAddToCart(item.id, 1, thumb ?? e.currentTarget);
                            }}
                            className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] disabled:opacity-40 px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                              {t.marketplace.addToCart}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleFavoriteProduct(item.id)}
                            aria-label={t.dock.removeFavorite}
                            title={t.dock.removeFavorite}
                            className="h-8 w-8 rounded-full bg-[#FF224C]/10 text-[#FF224C] hover:bg-[#FF224C]/20 flex items-center justify-center transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )
              ) : followedStores.length === 0 ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto h-14 w-14 rounded-full bg-[#081326]/8 dark:bg-white/10 text-[#081326] dark:text-[#D4F128] flex items-center justify-center">
                    <Store className="h-6 w-6" />
                  </div>
                  <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    {t.dock.emptyFollowedStores}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onBrowseMarketplace();
                    }}
                    className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-6 py-2.5 text-xs font-bold hover:opacity-90 transition-opacity"
                  >
                    {t.dock.browseMarketplace}
                  </button>
                </div>
              ) : (
                followedStores.map((store) => {
                  const storeName = lang === 'ar' ? store.nameAr : store.nameEn;
                  return (
                    <div
                      key={store.id}
                      className="rounded-3xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 p-3.5 flex items-center gap-3.5"
                    >
                      <img
                        src={store.coverImage}
                        alt={storeName}
                        referrerPolicy="no-referrer"
                        className="h-16 w-20 rounded-2xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="text-sm font-bold text-[#071E3D] dark:text-white truncate">
                          {storeName}
                        </h3>
                        <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 flex items-center gap-2 font-mono-num">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-[#FF9A00]" />
                            {store.city}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                            {store.rating.toFixed(1)}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onVisitStore(store.id);
                          }}
                          className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
                        >
                          {t.marketplace.visitStore}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleFollowStore(store.id)}
                          aria-label={t.dock.unfollowStore}
                          title={t.dock.unfollowStore}
                          className="h-8 w-8 rounded-full bg-[#FF224C]/10 text-[#FF224C] hover:bg-[#FF224C]/20 flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
