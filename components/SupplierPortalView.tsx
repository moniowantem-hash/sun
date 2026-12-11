'use client';

import React, { useState } from 'react';
import { Check, PackagePlus, Store, Tag, Wrench } from 'lucide-react';
import {
  ComponentCategory,
  ItemCondition,
  Language,
  PurchaseOrder,
  ServiceRequest,
  SolarComponent,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';

interface SupplierPortalViewProps {
  lang: Language;
  t: Translations;
  inventory: SolarComponent[];
  orders: PurchaseOrder[];
  serviceRequests: ServiceRequest[];
  onAddInventoryItem: (item: SolarComponent) => void;
  onTogglePromo: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: PurchaseOrder['status']) => void;
  onUpdateServiceStatus: (id: string, status: ServiceRequest['status']) => void;
}

export default function SupplierPortalView({
  lang,
  t,
  inventory,
  orders,
  serviceRequests,
  onAddInventoryItem,
  onTogglePromo,
  onUpdateOrderStatus,
  onUpdateServiceStatus,
}: SupplierPortalViewProps) {
  const [brand, setBrand] = useState('Trina Solar');
  const [modelEn, setModelEn] = useState('Vertex S+ 560W N-Type');
  const [modelAr, setModelAr] = useState('ترينا فيرتكس 560 واط');
  const [category, setCategory] = useState<ComponentCategory>('panel');
  const [condition, setCondition] = useState<ItemCondition>('new');
  const [priceUsd, setPriceUsd] = useState(142);
  const [promoPercent, setPromoPercent] = useState(5);
  const [warrantyYears, setWarrantyYears] = useState(15);
  const [specRating, setSpecRating] = useState(560);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: SolarComponent = {
      id: `custom-${Date.now()}`,
      category,
      brand: brand.trim() || 'SunCell Partner',
      modelEn: modelEn.trim() || 'Solar Component',
      modelAr: modelAr.trim() || modelEn.trim() || 'قطعة طاقة شمسية',
      condition,
      priceUsd: Math.max(20, priceUsd),
      promoPercent: Math.max(0, Math.min(50, promoPercent)),
      warrantyYears: Math.max(1, warrantyYears),
      supplierId: 'sup-partner',
      supplierNameEn: 'Cordoba Partner Store',
      supplierNameAr: 'متجر شركاء قرطبة',
      city: 'Damascus',
      stock: 12,
      rating: 4.8,
      powerWatts: category !== 'battery' ? specRating : undefined,
      capacityAh: category === 'battery' ? specRating : undefined,
      voltage: category === 'panel' ? undefined : 48,
      chemistry: category === 'battery' ? 'lithium' : undefined,
      dod: category === 'battery' ? 0.85 : undefined,
      efficiencyScore: condition === 'new' ? 92 : 75,
    };
    onAddInventoryItem(newItem);
  };

  return (
    <div className="space-y-8">
      <div>
        <InteractiveHeading
          as="h1"
          text={t.supplier.title}
          className="text-2xl sm:text-3xl font-bold text-[#071E3D] dark:text-white"
        />
        <p className="text-sm sm:text-base text-[#071E3D]/75 dark:text-slate-300 mt-1 max-w-2xl">
          {t.supplier.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Publish New / Used Component Form */}
        <form
          onSubmit={handlePublish}
          className="lg:col-span-5 liquid-glass rounded-[2rem] p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <PackagePlus className="h-5 w-5 text-[#FF9A00]" />
            <span>{t.supplier.addProductTitle}</span>
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.brandLabel}</span>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3.5 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.categoryLabel}</span>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ComponentCategory)
                }
                className="w-full rounded-full bg-white/80 dark:bg-[#071E3D] border border-[#071E3D]/15 px-3.5 py-2"
              >
                <option value="panel">Panel</option>
                <option value="inverter">Inverter</option>
                <option value="battery">Battery</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-semibold">{t.supplier.modelEnLabel}</span>
            <input
              type="text"
              value={modelEn}
              onChange={(e) => setModelEn(e.target.value)}
              className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3.5 py-2"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-semibold">{t.supplier.modelArLabel}</span>
            <input
              type="text"
              value={modelAr}
              onChange={(e) => setModelAr(e.target.value)}
              className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3.5 py-2"
            />
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.conditionLabel}</span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="w-full rounded-full bg-white/80 dark:bg-[#071E3D] border border-[#071E3D]/15 px-3 py-2"
              >
                <option value="new">New</option>
                <option value="used">Used</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.priceLabel}</span>
              <input
                type="number"
                value={priceUsd}
                onChange={(e) => setPriceUsd(Number(e.target.value))}
                className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3 py-2 font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.promoLabel}</span>
              <input
                type="number"
                value={promoPercent}
                onChange={(e) => setPromoPercent(Number(e.target.value))}
                className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3 py-2 font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="font-semibold">{t.supplier.specPowerLabel}</span>
              <input
                type="number"
                value={specRating}
                onChange={(e) => setSpecRating(Number(e.target.value))}
                className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3 py-2 font-mono-num"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] py-3 text-sm font-bold text-white transition-colors"
          >
            {t.supplier.addProductBtn}
          </button>
        </form>

        {/* Live Catalog & Promo Controls */}
        <section className="lg:col-span-7 liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <Store className="h-5 w-5 text-[#FF9A00]" />
            <span>{t.supplier.inventoryTitle}</span>
          </h2>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pe-1">
            {inventory.map((item) => (
              <div
                key={item.id}
                className="rounded-full bg-white/75 dark:bg-white/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#071E3D] dark:text-white truncate">
                    {item.brand} {lang === 'ar' ? item.modelAr : item.modelEn}
                  </p>
                  <p className="text-[11px] font-mono-num text-[#071E3D]/65 dark:text-slate-300">
                    ${item.priceUsd} · {item.condition} ·{' '}
                    {item.promoPercent > 0
                      ? `-${item.promoPercent}% promo`
                      : 'standard'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onTogglePromo(item.id)}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap ${
                    item.promoPercent > 0
                      ? 'bg-[#FE2553] text-white'
                      : 'bg-[#071E3D] text-[#D4F128]'
                  }`}
                >
                  <Tag className="h-3 w-3" />
                  <span>{t.supplier.togglePromo}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Incoming Orders & Field Service Dispatch */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white">
            {t.supplier.incomingOrders}
          </h2>
          {orders.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#071E3D]/65 dark:text-slate-300">
              {t.monitor.noOrders}
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-mono-num font-bold">
                      {ord.id} · ${ord.totalUsd.toLocaleString()}
                    </p>
                    <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                      {ord.items.length} items · {ord.status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateOrderStatus(
                        ord.id,
                        ord.status === 'matched' ? 'dispatched' : 'delivered'
                      )
                    }
                    className="rounded-full bg-[#071E3D] text-[#D4F128] px-3.5 py-1.5 text-xs font-bold flex items-center gap-1"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>
                      {ord.status === 'matched' ? 'Dispatch' : 'Deliver'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="liquid-glass rounded-[2rem] p-6 space-y-4">
          <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#FF9A00]" />
            <span>{t.supplier.serviceQueue}</span>
          </h2>
          {serviceRequests.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#071E3D]/65 dark:text-slate-300">
              {t.monitor.noRequests}
            </p>
          ) : (
            <div className="space-y-3">
              {serviceRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-3xl bg-white/75 dark:bg-white/10 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold">
                      {lang === 'ar'
                        ? req.technicianNameAr
                        : req.technicianNameEn}{' '}
                      · {req.type}
                    </p>
                    <p className="text-xs text-[#071E3D]/70 dark:text-slate-300">
                      {req.notes}
                    </p>
                  </div>
                  {req.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateServiceStatus(
                          req.id,
                          req.status === 'pending' ? 'accepted' : 'completed'
                        )
                      }
                      className="rounded-full bg-[#FE2553] text-white px-3.5 py-1.5 text-xs font-bold whitespace-nowrap"
                    >
                      {req.status === 'pending'
                        ? t.supplier.acceptJob
                        : t.supplier.markCompleted}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
