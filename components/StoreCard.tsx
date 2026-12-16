'use client';

import React from 'react';
import { MapPin, ShieldCheck, Star, Store } from 'lucide-react';
import { Language, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface StoreCardProps {
  store: SolarStore;
  productCount: number;
  lang: Language;
  t: Translations;
  onVisitStore: (storeId: string) => void;
  compact?: boolean;
}

export default function StoreCard({
  store,
  productCount,
  lang,
  t,
  onVisitStore,
  compact = false,
}: StoreCardProps) {
  const storeName = lang === 'ar' ? store.nameAr : store.nameEn;
  const tagline = lang === 'ar' ? store.taglineAr : store.taglineEn;
  const description = lang === 'ar' ? store.descriptionAr : store.descriptionEn;
  const initials = store.nameEn
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <article className="group liquid-glass rounded-[1.85rem] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl">
      {/* Cover Visual with Measured Dark Scrim */}
      <button
        type="button"
        onClick={() => onVisitStore(store.id)}
        className={`relative w-full text-start overflow-hidden block ${
          compact ? 'h-44' : 'h-48 sm:h-52'
        }`}
      >
        <img
          src={store.coverImage}
          alt={storeName}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081326]/95 via-[#081326]/45 to-[#081326]/10"
        />

        {/* Top Row: Optional Single Status Tag + Rating Chip */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
          {store.isNew ? (
            <span className="rounded-full bg-[#D4F128] text-[#081326] px-2.5 py-0.5 text-[11px] font-bold tracking-tight">
              {lang === 'ar' ? 'جديد' : 'New'}
            </span>
          ) : store.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#081326]/75 backdrop-blur-md text-white/95 px-2.5 py-0.5 text-[11px] font-semibold border border-white/15">
              <ShieldCheck className="h-3 w-3 text-[#D4F128]" />
              <span>{t.marketplace.verifiedSeller}</span>
            </span>
          ) : (
            <span />
          )}

          <span className="inline-flex items-center gap-1 rounded-full bg-[#081326]/80 backdrop-blur-md text-white px-2.5 py-0.5 text-xs font-mono-num font-bold border border-white/15">
            <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
            <span>{store.rating.toFixed(1)}</span>
          </span>
        </div>

        {/* Bottom Overlay: Logo Emblem + Store Title + Tagline */}
        <div className="absolute bottom-3 inset-x-3.5 flex items-end gap-3">
          {store.logoImage ? (
            <img
              src={store.logoImage}
              alt={`${storeName} logo`}
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-white/80 shrink-0 bg-white"
            />
          ) : (
            <span
              className="h-10 w-10 rounded-full flex items-center justify-center text-xs font-extrabold tracking-tight ring-2 ring-white/40 shrink-0 shadow-md"
              style={{
                backgroundColor: store.logoBg,
                color: store.logoAccent,
              }}
            >
              {initials}
            </span>
          )}

          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-white leading-tight truncate">
              {storeName}
            </h3>
            <p className="text-xs text-slate-200/90 truncate mt-0.5">
              {tagline}
            </p>
          </div>
        </div>
      </button>

      {/* Card Body & Footer CTA */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <p className="text-xs sm:text-sm text-[#071E3D]/78 dark:text-slate-300 leading-relaxed line-clamp-2">
          {description}
        </p>

        <div className="pt-3 border-t border-[#071E3D]/10 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="text-xs text-[#071E3D]/70 dark:text-slate-300 font-mono-num flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <span>
              {productCount} {t.marketplace.itemsCountLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {store.followerCount} {t.marketplace.followersLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5 text-[#071E3D] dark:text-slate-200 font-sans font-semibold">
              <MapPin className="h-3 w-3 text-[#FF9A00]" />
              {store.city}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onVisitStore(store.id)}
            className="rounded-full bg-[#081326] text-[#D4F128] hover:bg-[#0f2547] dark:bg-[#FFB000] dark:text-[#081326] dark:hover:bg-[#ffc033] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors shadow-sm"
          >
            <Store className="h-3.5 w-3.5" />
            <span>{t.marketplace.visitStore}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
