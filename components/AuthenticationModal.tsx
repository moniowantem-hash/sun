'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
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
import type { AccountModalOrigin } from './AuroraShell';
import SunCellLogo from './SunCellLogo';
import SignInForm from './SignInForm';
import CreateAccountForm from './CreateAccountForm';
import MyAccountDashboard from './MyAccountDashboard';

const FLIP_OPEN_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FLIP_CLOSE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FLIP_OPEN_MS = 720;
const FLIP_CLOSE_MS = 740;

interface AuthenticationModalProps {
  open: boolean;
  originRect: AccountModalOrigin | null;
  getLiveOriginRect: () => AccountModalOrigin | null;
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
  onSignIn: (payload: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  onRecoverPassword: (payload: {
    email: string;
    city: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onCreateAccount: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'seller';
    city: string;
    phone?: string;
    storeId: string | null;
  }) => Promise<{ ok: boolean; error?: string }>;
  onPartnerStoreSignIn: (session: SellerSession) => void;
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

export default function AuthenticationModal({
  open,
  originRect,
  getLiveOriginRect,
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
  onSignIn,
  onRecoverPassword,
  onCreateAccount,
  onPartnerStoreSignIn,
  onSignOut,
  onUpdateProfile,
  onLogCleaningToday,
  onNavigate,
  onNavigateTechnicians,
  onVisitStore,
  onOpenAccountSettings,
}: AuthenticationModalProps) {
  const isRtl = lang === 'ar';
  const [authMode, setAuthMode] = useState<'signin' | 'create'>('signin');

  const backdropRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);
  const closeRafRef = useRef<number | null>(null);
  const hasPlayedOpenFlipRef = useRef(false);

  const handleRequestClose = useCallback(
    (afterClose?: () => void) => {
      if (closingRef.current) return;
      closingRef.current = true;

      const modalEl = modalRef.current;
      const backdropEl = backdropRef.current;
      const contentEl = contentRef.current;

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reducedMotion || !modalEl) {
        hasPlayedOpenFlipRef.current = false;
        onClose();
        afterClose?.();
        return;
      }

      activeAnimRef.current?.cancel();
      if (closeRafRef.current !== null) {
        cancelAnimationFrame(closeRafRef.current);
      }

      // Measure current modal & destination AccountCapsule in one clean animation frame
      closeRafRef.current = requestAnimationFrame(() => {
        closeRafRef.current = null;
        if (!modalEl.isConnected) {
          hasPlayedOpenFlipRef.current = false;
          onClose();
          afterClose?.();
          return;
        }

        const liveTarget = getLiveOriginRect?.() ?? originRect;
        const currentRect = modalEl.getBoundingClientRect();

        let targetTransform = 'translate3d(0, -24px, 0) scale(0.24, 0.14)';
        let hasExactTarget = false;

        if (liveTarget && currentRect.width > 0 && currentRect.height > 0) {
          hasExactTarget = true;
          const originCx = liveTarget.left + liveTarget.width / 2;
          const originCy = liveTarget.top + liveTarget.height / 2;
          const modalCx = currentRect.left + currentRect.width / 2;
          const modalCy = currentRect.top + currentRect.height / 2;

          const dx = originCx - modalCx;
          const dy = originCy - modalCy;
          const sx = Math.max(
            0.12,
            Math.min(1, liveTarget.width / currentRect.width)
          );
          const sy = Math.max(
            0.06,
            Math.min(1, liveTarget.height / currentRect.height)
          );

          targetTransform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        }

        // Fade inner dashboard content smoothly during the first ~40% of the shrink
        if (contentEl) {
          contentEl.animate(
            [
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
            ],
            {
              duration: Math.round(FLIP_CLOSE_MS * 0.42),
              easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
              fill: 'forwards',
            }
          );
        }

        // Fade dimmed/blurred backdrop synchronously over the exact full closing duration
        if (backdropEl) {
          backdropEl.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: FLIP_CLOSE_MS,
            easing: FLIP_CLOSE_EASE,
            fill: 'forwards',
          });
        }

        // Maintain solid visual presence through flight and morph seamlessly into the continuously visible capsule
        const pillRadiusPx = Math.max(
          32,
          Math.round(Math.min(currentRect.width, currentRect.height) / 2)
        );
        const midRadiusPx = Math.round(32 + (pillRadiusPx - 32) * 0.45);

        const shrinkAnim = modalEl.animate(
          [
            {
              transform: 'translate3d(0, 0, 0) scale(1, 1)',
              opacity: 1,
              borderRadius: '32px',
              offset: 0,
            },
            {
              opacity: 1,
              borderRadius: `${midRadiusPx}px`,
              offset: 0.45,
            },
            {
              opacity: 1,
              borderRadius: `${pillRadiusPx}px`,
              offset: 0.72,
            },
            {
              opacity: hasExactTarget ? 0.55 : 0.25,
              borderRadius: `${pillRadiusPx}px`,
              offset: 0.9,
            },
            {
              transform: targetTransform,
              opacity: 0,
              borderRadius: `${pillRadiusPx}px`,
              offset: 1,
            },
          ],
          {
            duration: FLIP_CLOSE_MS,
            easing: FLIP_CLOSE_EASE,
            fill: 'forwards',
          }
        );

        activeAnimRef.current = shrinkAnim;

        shrinkAnim.finished
          .catch(() => {})
          .finally(() => {
            hasPlayedOpenFlipRef.current = false;
            onClose();
            afterClose?.();
          });
      });
    },
    [getLiveOriginRect, onClose, originRect]
  );

  // Scroll lock (with scrollbar-width compensation to prevent capsule shift) & Escape listener while open
  useEffect(() => {
    if (!open) {
      hasPlayedOpenFlipRef.current = false;
      closingRef.current = false;
      return;
    }

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarW =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
    }
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleRequestClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      if (closeRafRef.current !== null) {
        cancelAnimationFrame(closeRafRef.current);
        closeRafRef.current = null;
      }
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, handleRequestClose]);

  // GPU-accelerated FLIP Fly-to-Center on initial open
  useLayoutEffect(() => {
    if (!open || hasPlayedOpenFlipRef.current) return;
    hasPlayedOpenFlipRef.current = true;
    closingRef.current = false;

    const modalEl = modalRef.current;
    const backdropEl = backdropRef.current;
    const contentEl = contentRef.current;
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
        duration: Math.round(FLIP_OPEN_MS * 0.85),
        easing: FLIP_OPEN_EASE,
        fill: 'both',
      });
    }

    const targetRect = modalEl.getBoundingClientRect();
    let initialTransform = 'translate3d(0, -24px, 0) scale(0.86, 0.86)';
    let initialOpacity = 0.25;

    if (originRect && targetRect.width > 0 && targetRect.height > 0) {
      const originCx = originRect.left + originRect.width / 2;
      const originCy = originRect.top + originRect.height / 2;
      const modalCx = targetRect.left + targetRect.width / 2;
      const modalCy = targetRect.top + targetRect.height / 2;

      const dx = originCx - modalCx;
      const dy = originCy - modalCy;
      const sx = Math.max(0.14, Math.min(1, originRect.width / targetRect.width));
      const sy = Math.max(0.08, Math.min(1, originRect.height / targetRect.height));

      initialTransform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      initialOpacity = 0.82;
    }

    const expandAnim = modalEl.animate(
      [
        {
          transform: initialTransform,
          opacity: initialOpacity,
          borderRadius: '9999px',
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          opacity: 1,
          borderRadius: '2rem',
        },
      ],
      {
        duration: FLIP_OPEN_MS,
        easing: FLIP_OPEN_EASE,
        fill: 'both',
      }
    );

    if (contentEl) {
      contentEl.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 12px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration: 340,
          delay: 240,
          easing: FLIP_OPEN_EASE,
          fill: 'both',
        }
      );
    }

    activeAnimRef.current = expandAnim;
  }, [open, originRect]);

  if (!open) return null;

  return (
    <div
      data-suncell-account-overlay="true"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={
        session.authenticated
          ? t.dock.myAccountTab
          : t.dock.accountModalTitle
      }
      className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Dimmed & Blurred Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => handleRequestClose()}
        className="fixed inset-0 bg-[#081326]/55 backdrop-blur-md"
      />

      {/* FLIP Animated Container */}
      <div
        ref={modalRef}
        style={{ willChange: 'transform, opacity' }}
        className={`relative z-10 w-full transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          session.authenticated ? 'max-w-4xl' : 'max-w-lg'
        } max-h-[90vh] flex flex-col rounded-[2rem] bg-[#FFFDF7]/98 dark:bg-[#081326]/97 backdrop-blur-2xl border border-[#E6DEC8] dark:border-white/15 shadow-[0_32px_80px_-16px_rgba(8,19,38,0.52)] overflow-hidden`}
      >
        <div ref={contentRef} className="flex flex-col flex-1 min-h-0">
          {session.authenticated ? (
            <MyAccountDashboard
              lang={lang}
              t={t}
              session={session}
              stores={stores}
              orders={orders}
              serviceRequests={serviceRequests}
              maintenanceTasks={maintenanceTasks}
              maintenanceRecords={maintenanceRecords}
              activityItems={activityItems}
              favoritesCount={favoritesCount}
              followedCount={followedCount}
              rooms={rooms}
              projectName={projectName}
              sizing={sizing}
              params={params}
              masterPower={masterPower}
              onClose={() => handleRequestClose()}
              onSignOut={onSignOut}
              onUpdateProfile={onUpdateProfile}
              onLogCleaningToday={onLogCleaningToday}
              onNavigate={(view) => handleRequestClose(() => onNavigate(view))}
              onNavigateTechnicians={() =>
                handleRequestClose(() => onNavigateTechnicians())
              }
              onVisitStore={(storeId) =>
                handleRequestClose(() => onVisitStore(storeId))
              }
              onOpenAccountSettings={() =>
                handleRequestClose(() => onOpenAccountSettings())
              }
            />
          ) : (
            <div className="flex flex-col flex-1 min-h-0">
              {/* Centered Branded Auth Header */}
              <div className="px-6 pt-5 pb-4 border-b border-[#E6DEC8] dark:border-white/10 flex items-start justify-between gap-3 shrink-0 bg-gradient-to-br from-[#FFFDF7] via-[#FFF9EB] to-[#FAF3DF] dark:from-[#081326] dark:via-[#0D2140] dark:to-[#081326]">
                <div className="space-y-2 min-w-0">
                  <SunCellLogo className="origin-start scale-90" />
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#081326] dark:text-white tracking-tight">
                      {authMode === 'signin'
                        ? t.dock.welcomeBackTitle
                        : t.dock.createAccountTitle}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#081326]/70 dark:text-slate-300 mt-0.5">
                      {authMode === 'signin'
                        ? t.dock.signInSubtitle
                        : t.dock.createAccountSubtitle}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRequestClose()}
                  aria-label={t.storefront.closeModal}
                  className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 cad-scrollbar">
                <AnimatePresence mode="wait">
                  {authMode === 'signin' ? (
                    <motion.div
                      key="suncell-auth-signin"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <SignInForm
                        lang={lang}
                        t={t}
                        stores={stores}
                        onSignIn={onSignIn}
                        onRecoverPassword={onRecoverPassword}
                        onPartnerStoreSignIn={onPartnerStoreSignIn}
                        onSwitchToCreate={() => setAuthMode('create')}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="suncell-auth-create"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <CreateAccountForm
                        lang={lang}
                        t={t}
                        stores={stores}
                        onCreateAccount={onCreateAccount}
                        onSwitchToSignIn={() => setAuthMode('signin')}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
