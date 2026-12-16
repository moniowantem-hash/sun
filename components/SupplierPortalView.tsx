'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  ImagePlus,
  LogIn,
  LogOut,
  PackagePlus,
  Save,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  ComponentCategory,
  ItemCondition,
  Language,
  PurchaseOrder,
  SellerSession,
  ServiceRequest,
  SolarComponent,
  SolarStore,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import { getStoreProductFallbackImage } from '@/lib/store-service';
import InteractiveHeading from './InteractiveHeading';

type PortalTab = 'inventory' | 'branding' | 'orders';

interface SupplierPortalViewProps {
  lang: Language;
  t: Translations;
  stores: SolarStore[];
  inventory: SolarComponent[];
  orders: PurchaseOrder[];
  serviceRequests: ServiceRequest[];
  sellerSession: SellerSession;
  onSignInSeller: (session: SellerSession) => void;
  onSignOutSeller: () => void;
  onCreateStore: (newStore: SolarStore, session: SellerSession) => void;
  onUpdateStore: (storeId: string, patch: Partial<SolarStore>) => void;
  onAddInventoryItem: (item: SolarComponent) => void;
  onUpdateInventoryItem: (id: string, patch: Partial<SolarComponent>) => void;
  onDeleteInventoryItem: (id: string) => void;
  onTogglePromo: (id: string) => void;
  onUpdateOrderStatus: (id: string, status: PurchaseOrder['status']) => void;
  onUpdateServiceStatus: (id: string, status: ServiceRequest['status']) => void;
  onVisitStorefront: (storeId: string) => void;
}

const COVER_PRESETS = [
  {
    labelEn: 'Damascus Solar Showroom',
    labelAr: 'معرض دمشق الرئيسي',
    url: '/assets/stores/store_alsham_showroom.jpg',
  },
  {
    labelEn: 'Engineering Inverter Lab',
    labelAr: 'مختبر العواكس والمستودع',
    url: '/assets/stores/store_cordoba_warehouse.jpg',
  },
  {
    labelEn: 'Sunlit Battery & PV Yard',
    labelAr: 'ساحة الألواح والبطاريات',
    url: '/assets/stores/store_noor_solar_yard.jpg',
  },
  {
    labelEn: 'Coastal Mounting Studio',
    labelAr: 'استوديو الطاقة الساحلية',
    url: '/assets/stores/store_helios_coastal.jpg',
  },
];

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Hama', 'Tartus'];

export default function SupplierPortalView({
  lang,
  t,
  stores,
  inventory,
  orders,
  serviceRequests,
  sellerSession,
  onSignInSeller,
  onSignOutSeller,
  onCreateStore,
  onUpdateStore,
  onAddInventoryItem,
  onUpdateInventoryItem,
  onDeleteInventoryItem,
  onTogglePromo,
  onUpdateOrderStatus,
  onUpdateServiceStatus,
  onVisitStorefront,
}: SupplierPortalViewProps) {
  const [activeTab, setActiveTab] = useState<PortalTab>('inventory');
  const [authMode, setAuthMode] = useState<'signin' | 'create'>('signin');

  // Sign-In Form State
  const [signInStoreId, setSignInStoreId] = useState<string>(
    stores[0]?.id ?? 'sup-alsham'
  );
  const [ownerName, setOwnerName] = useState('Eng. Tariq Al-Khatib');
  const [ownerEmail, setOwnerEmail] = useState('partner@suncell.sy');

  // New Store Creation State
  const [newNameEn, setNewNameEn] = useState('');
  const [newNameAr, setNewNameAr] = useState('');
  const [newTaglineEn, setNewTaglineEn] = useState('');
  const [newTaglineAr, setNewTaglineAr] = useState('');
  const [newDescEn, setNewDescEn] = useState('');
  const [newDescAr, setNewDescAr] = useState('');
  const [newCity, setNewCity] = useState('Damascus');
  const [newPhone, setNewPhone] = useState('+963 944 500 210');
  const [newHours, setNewHours] = useState('Sat–Thu · 09:00 – 18:30');
  const [newCover, setNewCover] = useState(COVER_PRESETS[0].url);
  const [newLogo, setNewLogo] = useState<string | undefined>(undefined);

  // Add Product Form State
  const [brand, setBrand] = useState('Trina Solar');
  const [modelEn, setModelEn] = useState('Vertex S+ 560W N-Type');
  const [modelAr, setModelAr] = useState('ترينا فيرتكس 560 واط');
  const [category, setCategory] = useState<ComponentCategory>('panel');
  const [condition, setCondition] = useState<ItemCondition>('new');
  const [priceUsd, setPriceUsd] = useState(142);
  const [promoPercent, setPromoPercent] = useState(5);
  const [warrantyYears, setWarrantyYears] = useState(15);
  const [specRating, setSpecRating] = useState(560);
  const [stockQty, setStockQty] = useState(18);

  // Inline Edit State for Inventory
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);

  // Branding save banner
  const [savedNotice, setSavedNotice] = useState(false);

  const activeStore = useMemo(
    () => stores.find((s) => s.id === sellerSession.storeId) ?? null,
    [stores, sellerSession.storeId]
  );

  // Store-scoped inventory
  const storeInventory = useMemo(() => {
    if (!activeStore) return [];
    return inventory.filter((item) => item.supplierId === activeStore.id);
  }, [inventory, activeStore]);

  const storeStats = useMemo(() => {
    const storeItemIds = new Set(storeInventory.map((i) => i.id));
    let revenue = 0;
    for (const ord of orders) {
      for (const line of ord.items) {
        if (storeItemIds.has(line.componentId)) {
          revenue += line.unitPriceUsd * line.quantity;
        }
      }
    }
    const lowStock = storeInventory.filter((i) => i.stock <= 10).length;
    const pendingOrders = orders.filter(
      (o) => o.status === 'matched' || o.status === 'processing'
    ).length;
    return {
      revenue,
      productCount: storeInventory.length,
      lowStock,
      pendingOrders,
      rating: activeStore?.rating ?? 4.8,
    };
  }, [storeInventory, orders, activeStore]);

  const handleFileToDataUrl = (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onDone(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignInSeller({
      authenticated: true,
      role: 'seller',
      ownerName: ownerName.trim() || 'Partner Manager',
      ownerEmail: ownerEmail.trim() || 'partner@suncell.sy',
      storeId: signInStoreId,
    });
  };

  const handleCreateStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameEn.trim()) return;
    const id = `sup-${Date.now().toString(36)}`;
    const slug = newNameEn
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const createdStore: SolarStore = {
      id,
      slug: slug || id,
      nameEn: newNameEn.trim(),
      nameAr: newNameAr.trim() || newNameEn.trim(),
      taglineEn:
        newTaglineEn.trim() || 'Certified Solar Panels, Hybrids & Batteries',
      taglineAr:
        newTaglineAr.trim() || 'ألواح شمسية وعواكس هجينة وبطاريات معتمدة',
      descriptionEn:
        newDescEn.trim() ||
        'Independent solar hardware showroom offering verified PV modules, inverters, and storage banks.',
      descriptionAr:
        newDescAr.trim() ||
        'متجر مستقل لتجهيزات الطاقة الشمسية يوفر ألواحاً وعواكس وبطاريات بضمان موثق.',
      storyEn:
        newDescEn.trim() ||
        `Launched in ${newCity} on SunCell Multi-Vendor Marketplace.`,
      storyAr:
        newDescAr.trim() ||
        `انطلق في ${newCity} عبر شبكة متاجر صن سيل للطاقة الشمسية.`,
      city: newCity,
      addressEn: `Main Commercial Hub, ${newCity}`,
      addressAr: `المركز التجاري الرئيسي، ${newCity}`,
      phone: newPhone.trim() || '+963 944 000 100',
      email: ownerEmail.trim() || 'store@suncell.sy',
      hoursEn: newHours.trim() || 'Sat–Thu · 09:00 – 18:30',
      hoursAr: newHours.trim() || 'السبت – الخميس · 09:00 – 18:30',
      coverImage: newCover,
      logoBg: '#081326',
      logoAccent: '#D4F128',
      logoImage: newLogo,
      verified: true,
      rating: 5.0,
      reviewCount: 0,
      followerCount: 1,
      establishedYear: 2026,
      isFeatured: true,
      isNew: true,
      popularityScore: 85,
      categories: ['panel', 'inverter', 'battery', 'accessory'],
      ownerId: `seller-${id}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const nextSession: SellerSession = {
      authenticated: true,
      role: 'seller',
      ownerName: ownerName.trim() || createdStore.nameEn,
      ownerEmail: ownerEmail.trim() || createdStore.email,
      storeId: createdStore.id,
    };

    onCreateStore(createdStore, nextSession);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 4000);
  };

  const handlePublishProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore) return;
    const baseItem: SolarComponent = {
      id: `custom-${Date.now().toString(36)}`,
      category,
      brand: brand.trim() || 'SunCell Partner',
      modelEn: modelEn.trim() || 'Solar Component',
      modelAr: modelAr.trim() || modelEn.trim() || 'قطعة طاقة شمسية',
      condition,
      priceUsd: Math.max(15, priceUsd),
      promoPercent: Math.max(0, Math.min(50, promoPercent)),
      warrantyYears: Math.max(1, warrantyYears),
      supplierId: activeStore.id,
      supplierNameEn: activeStore.nameEn,
      supplierNameAr: activeStore.nameAr,
      city: activeStore.city,
      stock: Math.max(0, stockQty),
      rating: 4.9,
      powerWatts:
        category === 'panel' || category === 'inverter'
          ? specRating
          : undefined,
      capacityAh: category === 'battery' ? specRating : undefined,
      voltage: category === 'panel' || category === 'accessory' ? undefined : 48,
      chemistry: category === 'battery' ? 'lithium' : undefined,
      dod: category === 'battery' ? 0.85 : undefined,
      efficiencyScore: condition === 'new' ? 92 : 76,
      isFeatured: true,
      isNewArrival: true,
      soldCount: 0,
    };

    baseItem.imageUrl = getStoreProductFallbackImage(baseItem);
    onAddInventoryItem(baseItem);
  };

  // If NOT authenticated as Seller, show clean Seller Auth / Create Store Gate
  if (!sellerSession.authenticated || !activeStore) {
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

        <div className="liquid-glass rounded-[2.25rem] p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#071E3D]/10 dark:border-white/10 pb-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FF9A00]">
                <ShieldCheck className="h-4 w-4" />
                <span>SunCell Partner Authentication</span>
              </div>
              <h2 className="text-xl font-bold text-[#071E3D] dark:text-white">
                {t.supplier.authGateTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#071E3D]/75 dark:text-slate-300 max-w-xl">
                {t.supplier.authGateSub}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  authMode === 'signin'
                    ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326]'
                    : 'bg-white/70 dark:bg-white/10 text-[#071E3D] dark:text-white'
                }`}
              >
                {t.supplier.signInExisting}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('create')}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  authMode === 'create'
                    ? 'bg-[#FE2553] text-white'
                    : 'bg-white/70 dark:bg-white/10 text-[#071E3D] dark:text-white'
                }`}
              >
                {t.supplier.launchNewStore}
              </button>
            </div>
          </div>

          {authMode === 'signin' ? (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <label className="space-y-1.5">
                  <span className="font-bold text-[#071E3D] dark:text-slate-200">
                    {t.supplier.ownerNameLabel}
                  </span>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold text-[#071E3D] dark:text-slate-200">
                    {t.supplier.ownerEmailLabel}
                  </span>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold text-[#071E3D] dark:text-slate-200">
                    {t.storefront.partnerSwitchLabel}
                  </span>
                  <select
                    value={signInStoreId}
                    onChange={(e) => setSignInStoreId(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 px-4 py-2.5 text-sm font-semibold"
                  >
                    {stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {lang === 'ar' ? s.nameAr : s.nameEn} ({s.city})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="submit"
                className="rounded-full bg-[#081326] text-[#D4F128] hover:bg-[#0f2547] dark:bg-[#FFB000] dark:text-[#081326] px-7 py-3 text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                <LogIn className="h-4 w-4" />
                <span>{t.supplier.signInExisting}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreateStoreSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.storeNameEnLabel} *</span>
                  <input
                    type="text"
                    required
                    value={newNameEn}
                    onChange={(e) => setNewNameEn(e.target.value)}
                    placeholder="e.g., Palmyra Solar Engineering"
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.storeNameArLabel}</span>
                  <input
                    type="text"
                    value={newNameAr}
                    onChange={(e) => setNewNameAr(e.target.value)}
                    placeholder="مثال: تدمر للهندسة الشمسية"
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.taglineEnLabel}</span>
                  <input
                    type="text"
                    value={newTaglineEn}
                    onChange={(e) => setNewTaglineEn(e.target.value)}
                    placeholder="Bifacial Arrays & Smart Hybrid Storage"
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.taglineArLabel}</span>
                  <input
                    type="text"
                    value={newTaglineAr}
                    onChange={(e) => setNewTaglineAr(e.target.value)}
                    placeholder="ألواح ثنائية الوجه وتخزين ليثيوم ذكي"
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.cityLabel}</span>
                  <select
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 px-4 py-2.5 text-sm"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.phoneLabel}</span>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm font-mono-num"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.descriptionEnLabel}</span>
                  <textarea
                    rows={2}
                    value={newDescEn}
                    onChange={(e) => setNewDescEn(e.target.value)}
                    className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-sm"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">{t.supplier.descriptionArLabel}</span>
                  <textarea
                    rows={2}
                    value={newDescAr}
                    onChange={(e) => setNewDescAr(e.target.value)}
                    className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-sm"
                  />
                </label>
              </div>

              {/* Cover Banner & Logo Upload / Presets */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <span className="font-bold block">
                    {t.supplier.coverPresetLabel}
                  </span>
                  <select
                    value={newCover}
                    onChange={(e) => setNewCover(e.target.value)}
                    className="w-full rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 px-4 py-2.5 text-xs font-semibold"
                  >
                    {COVER_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {lang === 'ar' ? p.labelAr : p.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-end gap-3">
                  <label className="cursor-pointer rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 font-semibold inline-flex items-center gap-1.5 hover:bg-white">
                    <ImagePlus className="h-4 w-4 text-[#FF9A00]" />
                    <span>{t.supplier.uploadCoverLabel}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileToDataUrl(e.target.files?.[0], (url) =>
                          setNewCover(url)
                        )
                      }
                    />
                  </label>

                  <label className="cursor-pointer rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 font-semibold inline-flex items-center gap-1.5 hover:bg-white">
                    <ImagePlus className="h-4 w-4 text-[#FE2553]" />
                    <span>{t.supplier.uploadLogoLabel}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileToDataUrl(e.target.files?.[0], (url) =>
                          setNewLogo(url)
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="rounded-full bg-[#FE2553] hover:bg-[#e11b47] text-white px-7 py-3 text-sm font-bold inline-flex items-center gap-2 shadow-md shadow-[#FE2553]/25 transition-colors"
              >
                <Store className="h-4 w-4" />
                <span>{t.supplier.launchNewStore}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Authenticated Seller Studio
  const activeStoreName =
    lang === 'ar' ? activeStore.nameAr : activeStore.nameEn;

  return (
    <div className="space-y-8">
      {/* Top Partner Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#FF9A00] mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {activeStoreName} · {activeStore.city}
            </span>
          </div>
          <InteractiveHeading
            as="h1"
            text={t.supplier.title}
            className="text-2xl sm:text-3xl font-bold text-[#071E3D] dark:text-white"
          />
          <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 mt-1 max-w-2xl">
            {t.supplier.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onVisitStorefront(activeStore.id)}
            className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{t.supplier.previewStorefront}</span>
          </button>

          <button
            type="button"
            onClick={onSignOutSeller}
            className="liquid-glass rounded-full px-4 py-2 text-xs font-semibold text-[#071E3D] dark:text-slate-200 inline-flex items-center gap-1.5 hover:text-[#FE2553] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.supplier.signOutSeller}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-full bg-[#081326] text-[#D4F128] px-5 py-3 flex items-center gap-2 text-xs sm:text-sm font-bold shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t.supplier.storeSavedNotice}</span>
        </div>
      )}

      {/* Store Analytics KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="liquid-glass rounded-3xl p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#071E3D]/65 dark:text-slate-300 flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5 text-[#10B981]" />
            {t.supplier.kpiRevenue}
          </span>
          <p className="text-xl font-bold font-mono-num text-[#071E3D] dark:text-white">
            ${storeStats.revenue.toLocaleString()}
          </p>
        </div>

        <div className="liquid-glass rounded-3xl p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#071E3D]/65 dark:text-slate-300">
            {t.supplier.kpiProducts}
          </span>
          <p className="text-xl font-bold font-mono-num text-[#071E3D] dark:text-white">
            {storeStats.productCount}
          </p>
        </div>

        <div className="liquid-glass rounded-3xl p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#071E3D]/65 dark:text-slate-300 flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5 text-[#FF9A00]" />
            {t.supplier.kpiLowStock}
          </span>
          <p className="text-xl font-bold font-mono-num text-[#FE2553]">
            {storeStats.lowStock}
          </p>
        </div>

        <div className="liquid-glass rounded-3xl p-4 space-y-1">
          <span className="text-[11px] font-semibold text-[#071E3D]/65 dark:text-slate-300">
            {t.supplier.kpiPendingOrders}
          </span>
          <p className="text-xl font-bold font-mono-num text-[#071E3D] dark:text-white">
            {storeStats.pendingOrders}
          </p>
        </div>

        <div className="rounded-3xl bg-[#081326] text-white p-4 space-y-1">
          <span className="text-[11px] text-slate-300 flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
            {t.supplier.kpiRating}
          </span>
          <p className="text-xl font-bold font-mono-num text-[#D4F128]">
            {storeStats.rating.toFixed(1)} / 5.0
          </p>
        </div>
      </div>

      {/* Studio Section Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['inventory', t.supplier.inventoryTitle],
            ['branding', t.supplier.storeProfileTitle],
            ['orders', t.supplier.incomingOrders],
          ] as [PortalTab, string][]
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => setActiveTab(tabKey)}
            className={`rounded-full px-5 py-2 text-xs sm:text-sm font-bold transition-colors ${
              activeTab === tabKey
                ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326]'
                : 'liquid-glass text-[#071E3D] dark:text-white hover:bg-white/70 dark:hover:bg-white/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Publish New / Used Component Form */}
          <form
            onSubmit={handlePublishProduct}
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
                  <option value="panel">{t.marketplace.filterPanels}</option>
                  <option value="inverter">
                    {t.marketplace.filterInverters}
                  </option>
                  <option value="battery">
                    {t.marketplace.filterBatteries}
                  </option>
                  <option value="accessory">
                    {t.marketplace.filterAccessories}
                  </option>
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

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">
                  {t.supplier.conditionLabel}
                </span>
                <select
                  value={condition}
                  onChange={(e) =>
                    setCondition(e.target.value as ItemCondition)
                  }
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
                <span className="font-semibold">
                  {t.supplier.specPowerLabel}
                </span>
                <input
                  type="number"
                  value={specRating}
                  onChange={(e) => setSpecRating(Number(e.target.value))}
                  className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3 py-2 font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">{t.supplier.stockLabel}</span>
                <input
                  type="number"
                  value={stockQty}
                  onChange={(e) => setStockQty(Number(e.target.value))}
                  className="w-full rounded-full bg-white/80 dark:bg-white/10 border border-[#071E3D]/15 px-3 py-2 font-mono-num"
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">
                  {t.supplier.warrantyLabel}
                </span>
                <input
                  type="number"
                  value={warrantyYears}
                  onChange={(e) => setWarrantyYears(Number(e.target.value))}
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

          {/* Store Product Catalog & Inline Stock/Price Editor */}
          <section className="lg:col-span-7 liquid-glass rounded-[2rem] p-6 space-y-4">
            <h2 className="text-base font-bold text-[#071E3D] dark:text-white flex items-center gap-2">
              <Store className="h-5 w-5 text-[#FF9A00]" />
              <span>
                {t.supplier.inventoryTitle} ({storeInventory.length})
              </span>
            </h2>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pe-1">
              {storeInventory.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-white/75 dark:bg-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-[#071E3D] dark:text-white truncate">
                        {item.brand}{' '}
                        {lang === 'ar' ? item.modelAr : item.modelEn}
                      </p>
                      <p className="text-[11px] font-mono-num text-[#071E3D]/65 dark:text-slate-300">
                        ${item.priceUsd} · {item.stock} {t.marketplace.inStock} ·{' '}
                        {item.condition} ·{' '}
                        {item.promoPercent > 0
                          ? `-${item.promoPercent}% promo`
                          : 'standard'}
                      </p>
                    </div>

                    {isEditing ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(Number(e.target.value))}
                          aria-label="Edit price"
                          className="w-20 rounded-full bg-white dark:bg-[#081326] border border-[#071E3D]/20 px-2.5 py-1 font-mono-num"
                        />
                        <input
                          type="number"
                          value={editStock}
                          onChange={(e) => setEditStock(Number(e.target.value))}
                          aria-label="Edit stock"
                          className="w-16 rounded-full bg-white dark:bg-[#081326] border border-[#071E3D]/20 px-2.5 py-1 font-mono-num"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateInventoryItem(item.id, {
                              priceUsd: Math.max(10, editPrice),
                              stock: Math.max(0, editStock),
                            });
                            setEditingId(null);
                          }}
                          className="rounded-full bg-[#10B981] text-white px-3 py-1 font-bold"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditPrice(item.priceUsd);
                            setEditStock(item.stock);
                          }}
                          className="rounded-full bg-white/80 dark:bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#071E3D] dark:text-white"
                        >
                          {t.supplier.updateStockPrice}
                        </button>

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

                        <button
                          type="button"
                          onClick={() => onDeleteInventoryItem(item.id)}
                          aria-label={t.supplier.deleteItem}
                          className="rounded-full p-1.5 text-[#FE2553] hover:bg-[#FE2553]/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'branding' && (
        <section className="liquid-glass rounded-[2rem] p-6 sm:p-8 space-y-6">
          <div className="relative h-44 rounded-3xl overflow-hidden">
            <img
              src={activeStore.coverImage}
              alt={activeStoreName}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081326]/90 via-[#081326]/40 to-transparent" />
            <div className="absolute bottom-4 inset-x-5 flex items-center gap-3">
              {activeStore.logoImage ? (
                <img
                  src={activeStore.logoImage}
                  alt="Store logo"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-xl object-cover ring-2 ring-white bg-white"
                />
              ) : (
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center font-bold ring-2 ring-white/40"
                  style={{
                    backgroundColor: activeStore.logoBg,
                    color: activeStore.logoAccent,
                  }}
                >
                  {activeStore.nameEn.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-white">
                  {activeStoreName}
                </h2>
                <p className="text-xs text-slate-200">
                  {lang === 'ar' ? activeStore.taglineAr : activeStore.taglineEn}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.storeNameEnLabel}</span>
              <input
                type="text"
                value={activeStore.nameEn}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { nameEn: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.storeNameArLabel}</span>
              <input
                type="text"
                value={activeStore.nameAr}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { nameAr: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.taglineEnLabel}</span>
              <input
                type="text"
                value={activeStore.taglineEn}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { taglineEn: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.taglineArLabel}</span>
              <input
                type="text"
                value={activeStore.taglineAr}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { taglineAr: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.cityLabel}</span>
              <select
                value={activeStore.city}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { city: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.phoneLabel}</span>
              <input
                type="text"
                value={activeStore.phone}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { phone: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm font-mono-num"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.emailLabel}</span>
              <input
                type="email"
                value={activeStore.email}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { email: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.hoursEnLabel}</span>
              <input
                type="text"
                value={activeStore.hoursEn}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { hoursEn: e.target.value })
                }
                className="w-full rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.descriptionEnLabel}</span>
              <textarea
                rows={2}
                value={activeStore.descriptionEn}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, {
                    descriptionEn: e.target.value,
                  })
                }
                className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">{t.supplier.descriptionArLabel}</span>
              <textarea
                rows={2}
                value={activeStore.descriptionAr}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, {
                    descriptionAr: e.target.value,
                  })
                }
                className="w-full rounded-3xl bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 p-3.5 text-sm"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#071E3D]/10 dark:border-white/10 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={activeStore.coverImage}
                onChange={(e) =>
                  onUpdateStore(activeStore.id, { coverImage: e.target.value })
                }
                aria-label={t.supplier.coverPresetLabel}
                className="rounded-full bg-white/85 dark:bg-[#081326] border border-[#071E3D]/15 px-4 py-2 font-semibold"
              >
                {COVER_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {lang === 'ar' ? p.labelAr : p.labelEn}
                  </option>
                ))}
              </select>

              <label className="cursor-pointer rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2 font-semibold inline-flex items-center gap-1.5">
                <ImagePlus className="h-4 w-4 text-[#FF9A00]" />
                <span>{t.supplier.uploadCoverLabel}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileToDataUrl(e.target.files?.[0], (url) =>
                      onUpdateStore(activeStore.id, { coverImage: url })
                    )
                  }
                />
              </label>

              <label className="cursor-pointer rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2 font-semibold inline-flex items-center gap-1.5">
                <ImagePlus className="h-4 w-4 text-[#FE2553]" />
                <span>{t.supplier.uploadLogoLabel}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileToDataUrl(e.target.files?.[0], (url) =>
                      onUpdateStore(activeStore.id, { logoImage: url })
                    )
                  }
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => {
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 3500);
              }}
              className="rounded-full bg-[#FE2553] hover:bg-[#e11b47] text-white px-6 py-2.5 text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <Save className="h-4 w-4" />
              <span>{t.supplier.saveStoreBtn}</span>
            </button>
          </div>
        </section>
      )}

      {activeTab === 'orders' && (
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
      )}
    </div>
  );
}
