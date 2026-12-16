'use client';

import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Heart,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
} from 'lucide-react';
import {
  CartItem,
  ComponentCategory,
  ItemCondition,
  Language,
  SolarComponent,
  SolarStore,
  StoreReview,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';
import InteractiveHeading from './InteractiveHeading';
import FavoriteHeartButton from './FavoriteHeartButton';
import BackToMarketplaceButton from './BackToMarketplaceButton';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'rating';

interface StorefrontViewProps {
  store: SolarStore;
  storeProducts: SolarComponent[];
  reviews: StoreReview[];
  isFollowing: boolean;
  favoriteProductIds: string[];
  cart: CartItem[];
  lang: Language;
  t: Translations;
  onBackToMarketplace: () => void;
  onToggleFollow: (storeId: string) => void;
  onToggleFavoriteProduct: (componentId: string) => void;
  onAddToCart: (
    componentId: string,
    qty?: number,
    sourceEl?: HTMLElement | null
  ) => void;
  onInspectProduct: (
    product: SolarComponent,
    sourceEl?: HTMLElement | null
  ) => void;
  onOpenCart: () => void;
  onAddReview: (
    storeId: string,
    authorName: string,
    rating: number,
    comment: string
  ) => void;
  onPlaceOrder?: () => void;
}

const PAGE_SIZE = 6;

export default function StorefrontView({
  store,
  storeProducts,
  reviews,
  isFollowing,
  favoriteProductIds,
  cart,
  lang,
  t,
  onBackToMarketplace,
  onToggleFollow,
  onToggleFavoriteProduct,
  onAddToCart,
  onInspectProduct,
  onOpenCart,
  onAddReview,
}: StorefrontViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | ComponentCategory>('all');
  const [condFilter, setCondFilter] = useState<'all' | ItemCondition>('all');
  const [promoOnly, setPromoOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Customer review composer
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewNotice, setReviewNotice] = useState(false);

  const storeName = lang === 'ar' ? store.nameAr : store.nameEn;
  const tagline = lang === 'ar' ? store.taglineAr : store.taglineEn;
  const description = lang === 'ar' ? store.descriptionAr : store.descriptionEn;
  const story = lang === 'ar' ? store.storyAr : store.storyEn;
  const address = lang === 'ar' ? store.addressAr : store.addressEn;
  const hours = lang === 'ar' ? store.hoursAr : store.hoursEn;

  const initials = store.nameEn
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return store.rating;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Number(((store.rating + sum / reviews.length) / 2).toFixed(2));
  }, [reviews, store.rating]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = storeProducts.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (condFilter !== 'all' && item.condition !== condFilter) return false;
      if (promoOnly && item.promoPercent <= 0) return false;
      if (q) {
        const hay = `${item.brand} ${item.modelEn} ${item.modelAr} ${item.powerWatts ?? ''} ${item.capacityAh ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return getEffectiveUnitPrice(a) - getEffectiveUnitPrice(b);
      }
      if (sortBy === 'price_desc') {
        return getEffectiveUnitPrice(b) - getEffectiveUnitPrice(a);
      }
      if (sortBy === 'rating') {
        return b.rating - a.rating;
      }
      // Featured / popularity
      const scoreA = (a.isFeatured ? 100 : 0) + (a.soldCount ?? 0) * 0.1 + a.rating * 5;
      const scoreB = (b.isFeatured ? 100 : 0) + (b.soldCount ?? 0) * 0.1 + b.rating * 5;
      return scoreB - scoreA;
    });
  }, [storeProducts, catFilter, condFilter, promoOnly, searchQuery, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const totalCartItems = cart.reduce((sum, ci) => sum + ci.quantity, 0);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewText.trim()) return;
    onAddReview(store.id, reviewAuthor.trim(), reviewRating, reviewText.trim());
    setReviewAuthor('');
    setReviewText('');
    setReviewRating(5);
    setReviewNotice(true);
    setTimeout(() => setReviewNotice(false), 3500);
  };

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb + Cart Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <BackToMarketplaceButton
            label={t.storefront.backToMarketplace}
            onClick={onBackToMarketplace}
          />

          <span className="text-xs text-[#071E3D]/55 dark:text-slate-400 hidden sm:inline">
            / {storeName}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenCart}
          className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span className="font-mono-num">{totalCartItems}</span>
        </button>
      </div>

      {/* Editorial Storefront Hero Banner */}
      <section className="liquid-glass rounded-[2.25rem] overflow-hidden shadow-xl">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <img
            src={store.coverImage}
            alt={storeName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081326] via-[#081326]/55 to-[#081326]/15"
          />

          {/* Top Bar Badges inside Hero */}
          <div className="absolute top-4 sm:top-6 inset-x-4 sm:inset-x-8 flex flex-wrap items-center justify-between gap-2">
            {store.verified && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#081326]/80 backdrop-blur-md text-white px-3.5 py-1.5 text-xs font-bold border border-white/15">
                <ShieldCheck className="h-4 w-4 text-[#D4F128]" />
                <span>{t.storefront.verifiedBadgeLabel}</span>
              </span>
            )}

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#081326]/80 backdrop-blur-md text-white px-3.5 py-1.5 text-xs font-mono-num font-bold border border-white/15">
                <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
                <span>{avgRating.toFixed(1)}</span>
                <span className="text-slate-300 font-normal">
                  ({store.reviewCount + reviews.length})
                </span>
              </span>

              <button
                type="button"
                onClick={() => onToggleFollow(store.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 transition-colors border ${
                  isFollowing
                    ? 'bg-[#D4F128] text-[#081326] border-[#D4F128]'
                    : 'bg-white/15 backdrop-blur-md text-white border-white/30 hover:bg-white/25'
                }`}
              >
                {isFollowing ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Heart className="h-3.5 w-3.5" />
                )}
                <span>
                  {isFollowing
                    ? t.storefront.followingStore
                    : t.storefront.followStore}
                </span>
                <span className="font-mono-num opacity-80">
                  · {store.followerCount + (isFollowing ? 1 : 0)}
                </span>
              </button>
            </div>
          </div>

          {/* Store Logo & Title Overlay */}
          <div className="absolute bottom-5 sm:bottom-7 inset-x-4 sm:inset-x-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              {store.logoImage ? (
                <img
                  src={store.logoImage}
                  alt={storeName}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover ring-2 ring-white/80 bg-white shrink-0 shadow-lg"
                />
              ) : (
                <div
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-extrabold ring-2 ring-white/35 shrink-0 shadow-lg"
                  style={{
                    backgroundColor: store.logoBg,
                    color: store.logoAccent,
                  }}
                >
                  {initials}
                </div>
              )}

              <div className="space-y-1">
                <InteractiveHeading
                  as="h1"
                  text={storeName}
                  className="text-2xl sm:text-4xl font-bold text-white leading-tight"
                />
                <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
                  {tagline}
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-200 font-mono-num flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#FFB000]" />
                {store.city}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#D4F128]" />
                {t.storefront.establishedLabel} {store.establishedYear}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {storeProducts.length} {t.marketplace.itemsCountLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Store About + Contact & Showroom Information Bar */}
        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white/60 dark:bg-[#081326]/65">
          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#FF9A00]">
              {t.storefront.aboutStoreTitle}
            </h2>
            <p className="text-sm text-[#071E3D]/85 dark:text-slate-200 leading-relaxed">
              {description}
            </p>
            <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 leading-relaxed">
              {story}
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#FAF7F0]/90 dark:bg-white/8 border border-[#071E3D]/10 dark:border-white/10 p-4 space-y-2.5 text-xs">
            <h2 className="font-bold uppercase tracking-wider text-[#071E3D]/70 dark:text-slate-300">
              {t.storefront.contactTitle}
            </h2>
            <div className="space-y-1.5 text-[#071E3D]/85 dark:text-slate-200">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#FF9A00] shrink-0" />
                <span>{address}</span>
              </p>
              <p className="flex items-center gap-2 font-mono-num">
                <Phone className="h-3.5 w-3.5 text-[#FF9A00] shrink-0" />
                <span dir="ltr">{store.phone}</span>
              </p>
              <p className="flex items-center gap-2 font-mono-num">
                <Mail className="h-3.5 w-3.5 text-[#FF9A00] shrink-0" />
                <span>{store.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-[#FF9A00] shrink-0" />
                <span>
                  {t.storefront.hoursLabel}: {hours}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* In-Store Catalog Section: Category Tabs, Search, Sort & Product Grid */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <InteractiveHeading
            as="h2"
            text={t.storefront.storeCatalogTitle}
            className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white"
          />

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="h-4 w-4 text-[#071E3D]/50 dark:text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={t.storefront.searchInStore}
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 dark:border-white/15 ps-9 pe-4 py-2 text-xs sm:text-sm text-[#071E3D] dark:text-white"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort store products"
              className="rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-[#071E3D] dark:text-white"
            >
              <option value="featured">{t.storefront.sortFeatured}</option>
              <option value="price_asc">{t.storefront.sortPriceAsc}</option>
              <option value="price_desc">{t.storefront.sortPriceDesc}</option>
              <option value="rating">{t.storefront.sortTopRated}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs + Condition + Promo */}
        <div className="liquid-glass rounded-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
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
                onClick={() => {
                  setCatFilter(key);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  catFilter === key
                    ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326]'
                    : 'text-[#071E3D]/75 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={condFilter}
              onChange={(e) =>
                setCondFilter(e.target.value as 'all' | ItemCondition)
              }
              aria-label="Filter condition"
              className="rounded-full bg-white/80 dark:bg-[#081326] border border-[#071E3D]/15 px-3 py-1.5 text-xs font-semibold"
            >
              <option value="all">{t.marketplace.conditionAll}</option>
              <option value="new">{t.marketplace.conditionNew}</option>
              <option value="used">{t.marketplace.conditionUsed}</option>
            </select>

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

        {/* Store Product Grid */}
        {visibleProducts.length === 0 ? (
          <div className="liquid-glass rounded-[2rem] p-10 text-center text-sm text-[#071E3D]/70 dark:text-slate-300">
            {t.storefront.noMatchingProducts}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleProducts.map((item) => {
              const finalPrice = getEffectiveUnitPrice(item);
              const isFavorite = favoriteProductIds.includes(item.id);
              const imgSrc = getStoreProductFallbackImage(item);
              return (
                <article
                  key={item.id}
                  data-product-card={item.id}
                  data-favorited={isFavorite ? 'true' : 'false'}
                  className="product-card-interactive liquid-glass rounded-[1.85rem] overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden [contain:paint] bg-[#081326]/5">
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
                          className="absolute inset-0 bg-gradient-to-t from-[#081326]/50 via-transparent to-transparent"
                        />
                      </button>

                      <div className="pointer-events-none absolute top-3 inset-x-3 flex items-center justify-between">
                        {item.promoPercent > 0 ? (
                          <span className="rounded-full bg-[#FE2553] text-white px-2.5 py-0.5 text-xs font-mono-num font-bold">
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
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#081326]/75 backdrop-blur-md text-white px-2.5 py-0.5 text-xs font-mono-num font-bold">
                            <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                            {item.rating.toFixed(1)}
                          </span>
                          <FavoriteHeartButton
                            isFavorite={isFavorite}
                            size="md"
                            addLabel={lang === 'ar' ? t.dock.addToFavorites : 'Add to favorites'}
                            removeLabel={t.dock.removeFromFavorites}
                            onToggle={() => onToggleFavoriteProduct(item.id)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#071E3D]/65 dark:text-slate-300">
                        <span className="font-semibold">{item.brand}</span>
                        <span className="font-mono-num">
                          {item.warrantyYears} {t.marketplace.warranty}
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

                      {(item.descriptionEn || item.descriptionAr) && (
                        <p className="text-xs text-[#071E3D]/70 dark:text-slate-300 line-clamp-2">
                          {lang === 'ar' ? item.descriptionAr : item.descriptionEn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#071E3D]/8 dark:border-white/10 flex items-center justify-between gap-2">
                    <div className="font-mono-num">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-bold text-[#071E3D] dark:text-white">
                          ${finalPrice}
                        </span>
                        {item.promoPercent > 0 && (
                          <span className="text-xs line-through text-[#071E3D]/45 dark:text-slate-400">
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
                        className="rounded-full bg-[#081326] text-[#D4F128] hover:bg-[#0f2547] disabled:opacity-40 dark:bg-[#FFB000] dark:text-[#081326] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{t.marketplace.addToCart}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination / Load More */}
        {visibleCount < filteredProducts.length && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="liquid-glass rounded-full px-6 py-2.5 text-sm font-bold text-[#071E3D] dark:text-white hover:bg-[#081326] hover:text-[#D4F128] dark:hover:bg-[#FFB000] dark:hover:text-[#081326] transition-colors"
            >
              {t.storefront.loadMoreProducts} (
              {filteredProducts.length - visibleCount})
            </button>
          </div>
        )}
      </section>

      {/* Customer Reviews & Interactive Review Composer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        <div className="lg:col-span-7 liquid-glass rounded-[2rem] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <InteractiveHeading
              as="h2"
              text={t.storefront.reviewsTitle}
              className="text-lg font-bold text-[#071E3D] dark:text-white"
            />
            <span className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-[#071E3D] dark:text-[#D4F128]">
              <Star className="h-4 w-4 fill-[#FFB000] text-[#FFB000]" />
              {avgRating.toFixed(1)} · {reviews.length}
            </span>
          </div>

          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-3xl bg-white/75 dark:bg-white/8 p-4 space-y-1.5 border border-[#071E3D]/8 dark:border-white/10"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#071E3D] dark:text-white">
                    {rev.authorName}
                  </span>
                  <div className="flex items-center gap-2 text-xs font-mono-num">
                    <span className="inline-flex items-center gap-0.5 text-[#FFB000]">
                      <Star className="h-3.5 w-3.5 fill-[#FFB000]" />
                      {rev.rating}.0
                    </span>
                    <span className="text-[#071E3D]/50 dark:text-slate-400">
                      {rev.createdAt}
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#071E3D]/80 dark:text-slate-300 leading-relaxed">
                  {lang === 'ar' ? rev.commentAr : rev.commentEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 liquid-glass rounded-[2rem] p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-[#FF9A00]" />
            <span>{t.storefront.writeReviewTitle}</span>
          </h3>

          {reviewNotice && (
            <div className="rounded-2xl bg-[#081326] text-[#D4F128] px-4 py-2 text-xs font-bold">
              {lang === 'ar'
                ? 'تم نشر تقييمك بنجاح!'
                : 'Your verified review has been posted!'}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((starVal) => (
              <button
                key={starVal}
                type="button"
                onClick={() => setReviewRating(starVal)}
                aria-label={`${starVal} stars`}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`h-5 w-5 ${
                    starVal <= reviewRating
                      ? 'fill-[#FFB000] text-[#FFB000]'
                      : 'text-slate-400'
                  }`}
                />
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            value={reviewAuthor}
            onChange={(e) => setReviewAuthor(e.target.value)}
            placeholder={t.storefront.yourNamePlaceholder}
            className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-xs sm:text-sm text-[#071E3D] dark:text-white"
          />

          <textarea
            rows={3}
            required
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder={t.storefront.yourReviewPlaceholder}
            className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-xs sm:text-sm text-[#071E3D] dark:text-white"
          />

          <button
            type="submit"
            className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] py-3 text-sm font-bold text-white transition-colors"
          >
            {t.storefront.submitReview}
          </button>
        </form>
      </section>
    </div>
  );
}
