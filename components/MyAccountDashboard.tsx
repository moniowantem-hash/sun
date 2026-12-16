'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FolderKanban,
  History,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Settings,
  ShieldCheck,
  Store,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import {
  AccountActivityItem,
  AdvancedSolarParams,
  AppView,
  Language,
  MaintenanceRecord,
  MaintenanceTask,
  PurchaseOrder,
  RoomNode,
  SellerSession,
  ServiceRequest,
  SolarStore,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import { getInitials } from './AccountCapsule';
import SolarHomeOverview from './SolarHomeOverview';
import MaintenanceTimeline from './MaintenanceTimeline';

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Hama', 'Tartus'];

type DashboardTab = 'overview' | 'maintenance' | 'orders' | 'store' | 'profile';

interface MyAccountDashboardProps {
  lang: Language;
  t: Translations;
  session: SellerSession;
  stores: SolarStore[];
  orders: PurchaseOrder[];
  serviceRequests: ServiceRequest[];
  maintenanceTasks: MaintenanceTask[];
  maintenanceRecords: MaintenanceRecord[];
  activityItems: AccountActivityItem[];
  favoritesCount: number;
  followedCount: number;
  rooms: RoomNode[];
  projectName: string;
  sizing: SystemSizingResult;
  params: AdvancedSolarParams;
  masterPower: boolean;
  onClose: () => void;
  onSignOut: () => void;
  onUpdateProfile: (patch: {
    name: string;
    phone?: string;
    city: string;
    homeName?: string;
  }) => { ok: boolean; error?: string };
  onLogCleaningToday: () => void;
  onNavigate: (view: AppView) => void;
  onNavigateTechnicians: () => void;
  onVisitStore: (storeId: string) => void;
  onOpenAccountSettings: () => void;
}

export default function MyAccountDashboard({
  lang,
  t,
  session,
  stores,
  orders,
  serviceRequests,
  maintenanceTasks,
  maintenanceRecords,
  activityItems,
  favoritesCount,
  followedCount,
  rooms,
  projectName,
  sizing,
  params,
  masterPower,
  onClose,
  onSignOut,
  onUpdateProfile,
  onLogCleaningToday,
  onNavigate,
  onNavigateTechnicians,
  onVisitStore,
  onOpenAccountSettings,
}: MyAccountDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [editingProfile, setEditingProfile] = useState(false);

  const [editName, setEditName] = useState(session.ownerName);
  const [editPhone, setEditPhone] = useState(session.phone ?? '');
  const [editCity, setEditCity] = useState(session.city || 'Damascus');
  const [editHomeName, setEditHomeName] = useState(
    session.homeName || projectName
  );
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const initials = getInitials(session.ownerName || 'SunCell');
  const linkedStore = session.storeId
    ? stores.find((s) => s.id === session.storeId) ?? null
    : null;

  const displayHomeName = session.homeName || projectName;

  const recentActivity = useMemo(() => {
    const orderEvents: AccountActivityItem[] = orders.slice(0, 5).map((ord) => ({
      id: `act-ord-${ord.id}`,
      type: 'order',
      titleEn: `Purchase Order #${ord.id}`,
      titleAr: `طلب شراء #${ord.id}`,
      detailEn: `${ord.items.length} item(s) · $${ord.totalUsd.toLocaleString()} · ${ord.status}`,
      detailAr: `${ord.items.length} قطعة · $${ord.totalUsd.toLocaleString()} · ${ord.status}`,
      timestamp: ord.createdAt,
    }));

    const merged = [...activityItems];
    for (const oe of orderEvents) {
      if (!merged.some((m) => m.id === oe.id)) {
        merged.push(oe);
      }
    }
    return merged
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, 8);
  }, [activityItems, orders]);

  const openEditProfile = () => {
    setEditName(session.ownerName);
    setEditPhone(session.phone ?? '');
    setEditCity(session.city || 'Damascus');
    setEditHomeName(session.homeName || projectName);
    setProfileNotice(null);
    setEditingProfile(true);
    setActiveTab('profile');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    const res = onUpdateProfile({
      name: editName.trim(),
      phone: editPhone.trim() || undefined,
      city: editCity,
      homeName: editHomeName.trim() || undefined,
    });
    if (res.ok) {
      setEditingProfile(false);
      setProfileNotice(t.dock.profileUpdatedMsg);
    }
  };

  const tabs: { id: DashboardTab; label: string }[] = [
    { id: 'overview', label: t.dock.overviewTabLabel },
    { id: 'maintenance', label: t.dock.maintenanceTabLabel },
    { id: 'orders', label: `${t.dock.myOrdersTab} (${orders.length})` },
    ...(session.role === 'seller'
      ? [{ id: 'store' as const, label: t.dock.myStoreTab }]
      : []),
    { id: 'profile', label: t.dock.profileTabLabel },
  ];

  return (
    <div className="flex flex-col h-full max-h-[88vh]">
      {/* A. Account Header */}
      <div className="px-5 sm:px-7 py-5 border-b border-[#E6DEC8] dark:border-white/12 bg-gradient-to-br from-[#FFFDF7] via-[#FFF9EB] to-[#FAF3DF] dark:from-[#081326] dark:via-[#0B1B34] dark:to-[#081326] shrink-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative h-13 w-13 sm:h-14 sm:w-14 rounded-full bg-gradient-to-br from-[#081326] to-[#13294B] text-[#C6FF1A] dark:from-[#D4F128] dark:to-[#C6FF1A] dark:text-[#081326] font-bold text-base sm:text-lg flex items-center justify-center shrink-0 shadow-md">
              <span>{initials}</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 end-0 h-3.5 w-3.5 rounded-full bg-[#C6FF1A] ring-2 ring-[#FFFDF7] dark:ring-[#081326]"
              />
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-xl font-bold text-[#081326] dark:text-white truncate">
                  {t.dock.welcomeUserPrefix} {session.ownerName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#081326]/70 dark:text-slate-300">
                <span className="truncate">{session.ownerEmail}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-[#C6FF1A] px-2.5 py-0.5 text-[11px] font-bold">
                  <UserCheck className="h-3 w-3" />
                  {t.dock.accountStatusActive}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#081326]/8 dark:bg-white/10 text-[#081326] dark:text-[#FFB000] px-2.5 py-0.5 text-[11px] font-bold">
                  <ShieldCheck className="h-3 w-3" />
                  {session.role === 'seller'
                    ? t.dock.sellerRoleBadge
                    : t.dock.customerRoleBadge}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openEditProfile}
              className="rounded-full bg-white dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 hover:border-[#FFB000] px-3 py-1.5 text-xs font-bold text-[#081326] dark:text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <Edit3 className="h-3.5 w-3.5 text-[#FFB000]" />
              <span className="hidden sm:inline">{t.dock.editProfileBtn}</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="rounded-full bg-[#FF224C]/10 hover:bg-[#FF224C]/18 border border-[#FF224C]/25 px-3 py-1.5 text-xs font-bold text-[#FF224C] inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.dock.signOutBtn}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.storefront.closeModal}
              className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Sub-navigation bar */}
        <div
          role="tablist"
          aria-label={t.dock.myAccountTab}
          className="mt-4 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#081326] text-[#C6FF1A] dark:bg-[#FFB000] dark:text-[#081326] shadow-sm'
                    : 'bg-white/75 dark:bg-white/8 text-[#081326]/75 dark:text-slate-200 hover:bg-white dark:hover:bg-white/14'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6 cad-scrollbar">
        {profileNotice && (
          <div
            role="status"
            className="rounded-2xl bg-emerald-500/12 border border-emerald-500/35 px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#D4F128]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{profileNotice}</span>
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            {/* B. Solar Home Overview */}
            <SolarHomeOverview
              lang={lang}
              t={t}
              homeName={displayHomeName}
              sizing={sizing}
              params={params}
              masterPower={masterPower}
            />

            {/* Saved Stats Strip */}
            <div className="grid grid-cols-3 gap-2.5 font-mono-num">
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/5 border border-[#E6DEC8] dark:border-white/10 p-3 text-center">
                <p className="text-lg font-bold text-[#081326] dark:text-white">
                  {favoritesCount}
                </p>
                <p className="text-[11px] font-sans text-[#081326]/65 dark:text-slate-300">
                  {t.dock.savedCountLabel}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/5 border border-[#E6DEC8] dark:border-white/10 p-3 text-center">
                <p className="text-lg font-bold text-[#081326] dark:text-white">
                  {followedCount}
                </p>
                <p className="text-[11px] font-sans text-[#081326]/65 dark:text-slate-300">
                  {t.dock.followedCountLabel}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/5 border border-[#E6DEC8] dark:border-white/10 p-3 text-center">
                <p className="text-lg font-bold text-[#081326] dark:text-[#C6FF1A]">
                  {orders.length}
                </p>
                <p className="text-[11px] font-sans text-[#081326]/65 dark:text-slate-300">
                  {t.dock.ordersCountLabel}
                </p>
              </div>
            </div>

            {/* D. Recent Activity */}
            <section
              className="space-y-3"
              aria-label={t.dock.recentActivityTitle}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#081326]/75 dark:text-slate-300 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#FFB000]" />
                  <span>{t.dock.recentActivityTitle}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('maintenance')}
                  className="text-xs font-bold text-[#081326] dark:text-[#FFB000] hover:underline"
                >
                  {t.dock.qaMaintenanceHistory}
                </button>
              </div>

              {recentActivity.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF7F0] dark:bg-white/4 border border-[#E6DEC8] dark:border-white/10 px-4 py-6 text-center text-xs text-[#081326]/65 dark:text-slate-300">
                  {t.dock.noRecentActivity}
                </div>
              ) : (
                <div className="space-y-2">
                  {recentActivity.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 px-4 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#081326] dark:text-white truncate">
                          {lang === 'ar' ? item.titleAr : item.titleEn}
                        </p>
                        <p className="text-[11px] text-[#081326]/65 dark:text-slate-300 truncate mt-0.5">
                          {lang === 'ar' ? item.detailAr : item.detailEn}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono-num text-[#081326]/60 dark:text-slate-400 shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* F. Quick Actions */}
            <section
              className="space-y-3"
              aria-label={t.dock.quickActionsTitle}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#081326]/75 dark:text-slate-300">
                {t.dock.quickActionsTitle}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('studio');
                  }}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <FolderKanban className="h-4 w-4 text-[#FFB000] shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaMyProjects}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('maintenance')}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <History className="h-4 w-4 text-emerald-600 dark:text-[#D4F128] shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaMaintenanceHistory}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateTechnicians();
                  }}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <Wrench className="h-4 w-4 text-[#FF224C] shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaContactTech}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <Package className="h-4 w-4 text-[#081326] dark:text-[#FFB000] shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaMarketplaceOrders}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={openEditProfile}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <Edit3 className="h-4 w-4 text-[#FFB000] shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaEditProfile}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenAccountSettings}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 hover:border-[#FFB000] p-3 text-start flex items-center gap-2.5 transition-colors"
                >
                  <Settings className="h-4 w-4 text-[#081326] dark:text-slate-200 shrink-0" />
                  <span className="text-xs font-bold text-[#081326] dark:text-white truncate">
                    {t.dock.qaAccountSettings}
                  </span>
                </button>
              </div>
            </section>
          </>
        )}

        {activeTab === 'maintenance' && (
          <MaintenanceTimeline
            lang={lang}
            t={t}
            maintenanceRecords={maintenanceRecords}
            serviceRequests={serviceRequests}
            maintenanceTasks={maintenanceTasks}
            onLogCleaningToday={onLogCleaningToday}
            onScheduleMaintenance={() => {
              onClose();
              onNavigateTechnicians();
            }}
            onOpenMonitor={() => {
              onClose();
              onNavigate('monitor');
            }}
          />
        )}

        {activeTab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="rounded-3xl bg-[#FAF7F0] dark:bg-white/4 border border-[#E6DEC8] dark:border-white/10 py-10 px-4 text-center space-y-3">
                <Package className="h-8 w-8 mx-auto text-[#FFB000]" />
                <p className="text-xs sm:text-sm text-[#081326]/75 dark:text-slate-300 max-w-md mx-auto">
                  {t.dock.noOrdersYet}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('marketplace');
                  }}
                  className="rounded-full bg-[#081326] text-[#C6FF1A] dark:bg-[#FFB000] dark:text-[#081326] px-5 py-2 text-xs font-bold"
                >
                  {t.dock.browseMarketplace}
                </button>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono-num">
                    <span className="font-bold text-[#081326] dark:text-white">
                      #{ord.id} · {ord.createdAt}
                    </span>
                    <span className="font-bold text-[#FF224C] uppercase">
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#081326]/75 dark:text-slate-300">
                    {ord.items
                      .map(
                        (i) =>
                          `${i.quantity}× ${lang === 'ar' ? i.labelAr : i.labelEn}`
                      )
                      .join(' · ')}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono-num text-sm font-bold text-[#081326] dark:text-[#D4F128]">
                      ${ord.totalUsd.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('monitor');
                      }}
                      className="text-xs font-bold text-[#FFB000] hover:underline"
                    >
                      {t.dock.viewOrdersInMonitor}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'store' && session.role === 'seller' && (
          <div className="space-y-4">
            {linkedStore ? (
              <div className="rounded-3xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 overflow-hidden">
                <img
                  src={linkedStore.coverImage}
                  alt={
                    lang === 'ar' ? linkedStore.nameAr : linkedStore.nameEn
                  }
                  referrerPolicy="no-referrer"
                  className="h-36 w-full object-cover"
                />
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-[#081326] dark:text-white">
                      {lang === 'ar' ? linkedStore.nameAr : linkedStore.nameEn}
                    </h3>
                    <p className="text-xs text-[#081326]/65 dark:text-slate-300 mt-0.5">
                      {lang === 'ar'
                        ? linkedStore.taglineAr
                        : linkedStore.taglineEn}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onVisitStore(linkedStore.id);
                      }}
                      className="rounded-full bg-[#081326] text-[#C6FF1A] dark:bg-[#FFB000] dark:text-[#081326] py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{t.dock.visitMyStoreBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('supplier');
                      }}
                      className="rounded-full bg-[#FF224C] text-white py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Store className="h-3.5 w-3.5" />
                      <span>{t.dock.openSupplierHubBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('supplier');
                }}
                className="w-full rounded-full bg-[#081326] text-[#C6FF1A] py-3 text-sm font-bold"
              >
                {t.dock.openSupplierHubBtn}
              </button>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <section className="space-y-4" aria-label={t.dock.accountInfoTitle}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#081326]/75 dark:text-slate-300">
                {t.dock.accountInfoTitle}
              </h3>
              {!editingProfile && (
                <button
                  type="button"
                  onClick={openEditProfile}
                  className="text-xs font-bold text-[#081326] dark:text-[#FFB000] hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{t.dock.editProfileBtn}</span>
                </button>
              )}
            </div>

            {editingProfile ? (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl bg-[#FAF7F0] dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-4 space-y-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <span className="font-bold text-[#081326] dark:text-slate-200">
                      {t.dock.fullNameLabel}
                    </span>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-2xl bg-white dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-bold text-[#081326] dark:text-slate-200">
                      {t.dock.phoneLabel}
                    </span>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+963 9XX XXX XXX"
                      className="w-full rounded-2xl bg-white dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-bold text-[#081326] dark:text-slate-200">
                      {t.dock.cityLabel}
                    </span>
                    <select
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full rounded-2xl bg-white dark:bg-[#0D2240] border border-[#E6DEC8] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="font-bold text-[#081326] dark:text-slate-200">
                      {t.dock.homeNameLabel}
                    </span>
                    <input
                      type="text"
                      value={editHomeName}
                      onChange={(e) => setEditHomeName(e.target.value)}
                      className="w-full rounded-2xl bg-white dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 px-3.5 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditingProfile(false)}
                    className="rounded-full px-4 py-2 text-xs font-bold text-[#081326]/75 dark:text-slate-300 hover:bg-[#081326]/6 dark:hover:bg-white/10"
                  >
                    {t.dock.cancelEditBtn}
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-[#081326] text-[#C6FF1A] dark:bg-[#FFB000] dark:text-[#081326] px-5 py-2 text-xs font-bold"
                  >
                    {t.dock.saveProfileBtn}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 space-y-1">
                  <span className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#FFB000]" />
                    {t.dock.emailLabel}
                  </span>
                  <p className="text-sm font-bold text-[#081326] dark:text-white truncate">
                    {session.ownerEmail}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 space-y-1">
                  <span className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400 flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#FFB000]" />
                    {t.dock.phoneLabel}
                  </span>
                  <p className="text-sm font-bold text-[#081326] dark:text-white font-mono-num">
                    {session.phone || '—'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 space-y-1">
                  <span className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#FFB000]" />
                    {t.dock.cityLabel}
                  </span>
                  <p className="text-sm font-bold text-[#081326] dark:text-white">
                    {session.city || 'Damascus'}
                  </p>
                </div>

                <div className="rounded-2xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/12 p-3.5 space-y-1">
                  <span className="text-[11px] font-semibold text-[#081326]/60 dark:text-slate-400 flex items-center gap-1.5">
                    <FolderKanban className="h-3.5 w-3.5 text-[#FFB000]" />
                    {t.dock.savedProjectsLabel}
                  </span>
                  <p className="text-sm font-bold text-[#081326] dark:text-white truncate">
                    {displayHomeName} ·{' '}
                    <span className="font-mono-num">
                      {rooms.length} {lang === 'ar' ? 'غرف' : 'rooms'}
                    </span>
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="w-full rounded-full bg-[#FF224C]/10 hover:bg-[#FF224C]/18 text-[#FF224C] py-3 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.dock.signOutBtn}</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
