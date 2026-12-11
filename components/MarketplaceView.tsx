'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  CartItem,
  ComponentCategory,
  ItemCondition,
  Language,
  MckpSolution,
  ServiceRequest,
  SolarComponent,
  TechnicianProfile,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';

interface MarketplaceViewProps {
  lang: Language;
  t: Translations;
  inventory: SolarComponent[];
  technicians: TechnicianProfile[];
  mckp: MckpSolution;
  cart: CartItem[];
  onAddToCart: (componentId: string, qty?: number) => void;
  onUpdateCartQty: (componentId: string, qty: number) => void;
  onLoadMckpBundle: () => void;
  onPlaceOrder: () => void;
  onCreateServiceRequest: (
    tech: TechnicianProfile,
    type: ServiceRequest['type'],
    notes: string
  ) => void;
}

export default function MarketplaceView({
  lang,
  t,
  inventory,
  technicians,
  mckp,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onLoadMckpBundle,
  onPlaceOrder,
  onCreateServiceRequest,
}: MarketplaceViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | ComponentCategory>('all');
  const [condFilter, setCondFilter] = useState<'all' | ItemCondition>('all');
  const [promoOnly, setPromoOnly] = useState(false);
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [bookingTech, setBookingTech] = useState<TechnicianProfile | null>(
    null
  );
  const [serviceType, setServiceType] =
    useState<ServiceRequest['type']>('installation');
  const [serviceNotes, setServiceNotes] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      if (catFilter !== 'all' && item.category !== catFilter) return false;
      if (condFilter !== 'all' && item.condition !== condFilter) return false;
      if (promoOnly && item.promoPercent <= 0) return false;
      return true;
    });
  }, [inventory, catFilter, condFilter, promoOnly]);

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
        const unitPrice = Math.round(
          comp.priceUsd * (1 - comp.promoPercent / 100)
        );
        return { comp, qty: ci.quantity, unitPrice };
      })
      .filter(Boolean) as { comp: SolarComponent; qty: number; unitPrice: number }[];
  }, [cart, inventory]);

  const cartTotal = cartDetails.reduce(
    (sum, line) => sum + line.unitPrice * line.qty,
    0
  );

  const handleCheckout = () => {
    onPlaceOrder();
    setFeedbackBanner(t.marketplace.orderSuccess);
    setTimeout(() => setFeedbackBanner(null), 5000);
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
    <div className="space-y-8">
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

      {/* Main Split: Marketplace Catalog + Purchase Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 space-y-5">
          {/* Filter Bar */}
          <div className="liquid-glass rounded-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['all', t.marketplace.filterAll],
                  ['panel', t.marketplace.filterPanels],
                  ['inverter', t.marketplace.filterInverters],
                  ['battery', t.marketplace.filterBatteries],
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
              <select
                value={condFilter}
                onChange={(e) =>
                  setCondFilter(e.target.value as 'all' | ItemCondition)
                }
                aria-label="Filter condition"
                className="rounded-full bg-white/80 dark:bg-[#071E3D] border border-[#071E3D]/15 px-3 py-1.5 text-xs font-semibold"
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

          {/* Component Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredInventory.map((item) => {
              const finalPrice = Math.round(
                item.priceUsd * (1 - item.promoPercent / 100)
              );
              return (
                <div
                  key={item.id}
                  className="liquid-glass rounded-[2rem] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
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
                      {item.promoPercent > 0 && (
                        <span className="rounded-full bg-[#FE2553] text-white px-2.5 py-0.5 font-mono-num font-bold">
                          -{item.promoPercent}%
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-[#071E3D] dark:text-white leading-snug">
                      {lang === 'ar' ? item.modelAr : item.modelEn}
                    </h3>

                    <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                      {lang === 'ar' ? item.supplierNameAr : item.supplierNameEn}{' '}
                      · {item.city} · {item.warrantyYears} {t.marketplace.warranty}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#071E3D]/8 dark:border-white/10">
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
                        {item.stock} {t.marketplace.inStock}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToCart(item.id, 1)}
                      className="rounded-full bg-[#071E3D] text-[#D4F128] hover:bg-[#0b2a54] dark:bg-[#FF9A00] dark:text-[#071E3D] px-4 py-2 text-xs font-bold whitespace-nowrap transition-colors"
                    >
                      {t.marketplace.addToCart}
                    </button>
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

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(comp.id, qty - 1)}
                      className="h-6 w-6 rounded-full bg-[#071E3D]/10 dark:bg-white/15 flex items-center justify-center"
                      aria-label="Decrease cart quantity"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateCartQty(comp.id, qty + 1)}
                      className="h-6 w-6 rounded-full bg-[#071E3D]/10 dark:bg-white/15 flex items-center justify-center"
                      aria-label="Increase cart quantity"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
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

      {/* Certified Installation & Maintenance Technicians Directory */}
      <section className="space-y-5 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <Wrench className="h-5 w-5 text-[#FF9A00] shrink-0" />
              <InteractiveHeading as="span" text={t.marketplace.techTitle} className="inline" />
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
                className="rounded-full p-1.5 hover:bg-[#071E3D]/10"
              >
                <X className="h-4 w-4" />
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
