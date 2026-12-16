'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Compass, PackageCheck, X, Zap } from 'lucide-react';
import { Language, PurchaseOrder } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface PurchaseConfirmationModalProps {
  order: PurchaseOrder | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onViewOrder: (order: PurchaseOrder) => void;
  onContinueExploring: () => void;
}

const CARD_DEAL_EASE = [0.16, 1, 0.3, 1] as const;

export default function PurchaseConfirmationModal({
  order,
  lang,
  t,
  onClose,
  onViewOrder,
  onContinueExploring,
}: PurchaseConfirmationModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [bgImgFailed, setBgImgFailed] = useState(false);
  const isRtl = lang === 'ar';

  useEffect(() => {
    if (!order) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  const totalQuantity = order
    ? order.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const firstItemLabel = order?.items[0]
    ? lang === 'ar'
      ? order.items[0].labelAr
      : order.items[0].labelEn
    : '';

  const fullProductListTitle = order
    ? order.items
        .map(
          (item) =>
            `${item.quantity}× ${lang === 'ar' ? item.labelAr : item.labelEn}`
        )
        .join(', ')
    : '';

  const productDisplayText =
    order && order.items.length > 1
      ? `${firstItemLabel} (+${order.items.length - 1} ${t.orderConfirmation.moreItemsSuffix})`
      : firstItemLabel;

  const statusLabel = order
    ? order.status === 'delivered'
      ? t.orderConfirmation.statusCompleted
      : order.status === 'dispatched'
        ? t.orderConfirmation.statusDispatched
        : t.orderConfirmation.statusConfirmed
    : '';

  return (
    <AnimatePresence mode="wait">
      {order && (
        <div
          key={order.id}
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="suncell-purchase-confirmation-title"
        >
          {/* Layer 1: Atmospheric Blurred Dark Navy Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.42,
              ease: CARD_DEAL_EASE,
            }}
            className="fixed inset-0 bg-[#050E1D]/78 backdrop-blur-md"
          />

          {/* Layer 2: Centered Card-Deal Confirmation Experience */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.88, y: 24 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9, y: 18 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.16 : 0.56,
              ease: CARD_DEAL_EASE,
            }}
            className="relative z-10 w-full max-w-[720px] max-h-[90vh] overflow-y-auto cad-scrollbar rounded-[2rem] border border-[#FFB000]/35 bg-[#081326] text-[#FFFDF7] shadow-[0_32px_90px_-16px_rgba(3,10,24,0.9),0_0_0_1px_rgba(255,253,247,0.08)_inset]"
          >
            {/* Layer 3: Golden-Hour Solar Panel Photographic Backdrop + Deep Navy Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
            >
              {!bgImgFailed ? (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0.9 }
                      : { opacity: 0, scale: 1.07 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1.01 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.04 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.14 : 0.72,
                    delay: prefersReducedMotion ? 0 : 0.08,
                    ease: CARD_DEAL_EASE,
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src="/assets/suncell_confirmation_solar.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 720px"
                    referrerPolicy="no-referrer"
                    onError={() => setBgImgFailed(true)}
                    className="object-cover object-center brightness-[0.82] saturate-[1.08]"
                  />
                </motion.div>
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#0A192F] via-[#0E2444] to-[#061020]" />
              )}

              {/* Subtle backdrop blur veil + deep navy editorial contrast overlay */}
              <div className="absolute inset-0 backdrop-blur-[2px] bg-gradient-to-b from-[#061020]/74 via-[#07152B]/84 to-[#050E1D]/95" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,176,0,0.18),transparent_56%),radial-gradient(ellipse_at_bottom_center,rgba(212,241,40,0.09),transparent_60%)]" />
              <div className="absolute inset-[1px] rounded-[1.95rem] border border-white/10" />
            </div>

            {/* Foreground Content */}
            <div className="relative z-10 px-5 py-5 sm:px-9 sm:py-8 space-y-6">
              {/* Top Header Row: Subtle Gold Eyebrow & Close Action */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.1 : 0.42,
                  delay: prefersReducedMotion ? 0 : 0.14,
                  ease: CARD_DEAL_EASE,
                }}
                className="flex items-center justify-between gap-4"
              >
                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.18em] uppercase text-[#FFB000]">
                  <span className="h-2 w-2 rounded-full bg-[#D4F128] shadow-[0_0_10px_rgba(212,241,40,0.8)]" />
                  <span>{t.orderConfirmation.eyebrow}</span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.orderConfirmation.closeAriaLabel}
                  className="min-h-[40px] min-w-[40px] rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[#FFFDF7] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F128]"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </motion.div>

              {/* Editorial Main Headline & Supporting Message */}
              <div className="text-center space-y-3 pt-1">
                <motion.h2
                  id="suncell-purchase-confirmation-title"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.48,
                    delay: prefersReducedMotion ? 0 : 0.18,
                    ease: CARD_DEAL_EASE,
                  }}
                  style={{ textWrap: 'balance' }}
                  className="font-editorial-serif text-2xl sm:text-4xl font-bold tracking-tight text-[#FFFDF7] leading-[1.18]"
                >
                  {t.orderConfirmation.headline}
                </motion.h2>

                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.46,
                    delay: prefersReducedMotion ? 0 : 0.28,
                    ease: CARD_DEAL_EASE,
                  }}
                  className="text-sm sm:text-base text-[#FAF7F0]/86 max-w-xl mx-auto leading-relaxed"
                >
                  {t.orderConfirmation.message}
                </motion.p>

                {/* Signature Illuminated Electric Lightning Visual Beneath Main Message */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, scale: 0.78, y: 10 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.52,
                    delay: prefersReducedMotion ? 0 : 0.42,
                    ease: CARD_DEAL_EASE,
                  }}
                  className="pt-3 pb-1 flex items-center justify-center gap-4 sm:gap-6"
                >
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent via-[#FFB000]/45 to-[#D4F128]/50 rtl:bg-gradient-to-l"
                  />

                  <div className="relative inline-flex items-center justify-center">
                    {/* Soft radial ambient energy halo */}
                    <motion.span
                      aria-hidden="true"
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              opacity: [0.42, 0.78, 0.42],
                              scale: [0.95, 1.08, 0.95],
                            }
                      }
                      transition={{
                        duration: 3.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute -inset-3 rounded-full bg-[#D4F128]/18 blur-xl pointer-events-none"
                    />

                    {/* Outer delicate gold-lime halo ring */}
                    <span
                      aria-hidden="true"
                      className="absolute -inset-1.5 rounded-full border border-[#D4F128]/25 pointer-events-none"
                    />

                    {/* Signature Illuminated Lightning Emblem */}
                    <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-[#081326]/92 border border-[#D4F128]/50 shadow-[0_0_26px_rgba(212,241,40,0.28)] flex items-center justify-center overflow-hidden">
                      {/* Brief refined horizontal light-sweep sheen */}
                      {!prefersReducedMotion && (
                        <motion.span
                          aria-hidden="true"
                          initial={{ x: '-140%', opacity: 0 }}
                          animate={{
                            x: ['-140%', '150%'],
                            opacity: [0, 0.75, 0],
                          }}
                          transition={{
                            duration: 1.1,
                            delay: 0.58,
                            repeat: Infinity,
                            repeatDelay: 5.5,
                            ease: 'easeInOut',
                          }}
                          className="absolute inset-y-0 w-7 -skew-x-12 bg-gradient-to-r from-transparent via-[#D4F128]/40 to-transparent pointer-events-none"
                        />
                      )}

                      <Zap
                        className="relative z-10 h-7 w-7 sm:h-8 sm:w-8 text-[#D4F128] drop-shadow-[0_0_12px_rgba(212,241,40,0.65)]"
                        strokeWidth={2.1}
                        fill="rgba(212, 241, 40, 0.2)"
                      />
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent via-[#FFB000]/45 to-[#D4F128]/50 rtl:bg-gradient-to-r"
                  />
                </motion.div>
              </div>

              {/* Actual Completed Order Summary */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.12 : 0.45,
                  delay: prefersReducedMotion ? 0 : 0.34,
                  ease: CARD_DEAL_EASE,
                }}
                className="rounded-2xl bg-[#050E1D]/72 backdrop-blur-md border border-white/12 px-4 py-4 sm:px-6 sm:py-5"
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-4">
                  {/* Order Number */}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#FAF7F0]/60">
                      {t.orderConfirmation.orderNumberLabel}
                    </p>
                    <p className="mt-1 font-mono-num text-sm font-bold text-[#FFFDF7] truncate">
                      {order.id}
                    </p>
                  </div>

                  {/* Purchased Product */}
                  <div className="min-w-0 col-span-2 sm:col-span-2">
                    <p className="text-[11px] font-medium text-[#FAF7F0]/60">
                      {t.orderConfirmation.productLabel}
                    </p>
                    <p
                      title={fullProductListTitle}
                      className="mt-1 text-sm font-semibold text-[#FFFDF7] truncate"
                    >
                      {productDisplayText}
                    </p>
                  </div>

                  {/* Quantity */}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#FAF7F0]/60">
                      {t.orderConfirmation.quantityLabel}
                    </p>
                    <p className="mt-1 font-mono-num text-sm font-semibold text-[#FFFDF7]">
                      {totalQuantity}{' '}
                      {totalQuantity === 1
                        ? t.orderConfirmation.unitSuffix
                        : t.orderConfirmation.unitsSuffix}
                    </p>
                  </div>

                  {/* Total Amount */}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#FAF7F0]/60">
                      {t.orderConfirmation.totalAmountLabel}
                    </p>
                    <p className="mt-1 font-mono-num text-base font-bold text-[#D4F128]">
                      ${order.totalUsd.toLocaleString()}
                    </p>
                  </div>

                  {/* Purchase Date & Payment Status */}
                  <div className="min-w-0 col-span-2 sm:col-span-1 flex items-start justify-between sm:block gap-4 border-t border-white/10 pt-3 sm:border-t-0 sm:pt-0">
                    <div>
                      <p className="text-[11px] font-medium text-[#FAF7F0]/60">
                        {t.orderConfirmation.purchaseDateLabel}
                      </p>
                      <p className="mt-1 font-mono-num text-xs sm:text-sm font-semibold text-[#FFFDF7]">
                        {order.createdAt}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Hairline Payment Status Strip */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#FAF7F0]/65 font-medium">
                    {t.orderConfirmation.paymentStatusLabel}
                  </span>
                  <span className="inline-flex items-center gap-2 font-semibold text-[#D4F128]">
                    <span className="h-2 w-2 rounded-full bg-[#D4F128] shadow-[0_0_8px_rgba(212,241,40,0.85)]" />
                    <span>{statusLabel}</span>
                  </span>
                </div>
              </motion.div>

              {/* Two SunCell Capsule Action Buttons */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0.12 : 0.44,
                  delay: prefersReducedMotion ? 0 : 0.46,
                  ease: CARD_DEAL_EASE,
                }}
                className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1"
              >
                <button
                  type="button"
                  onClick={onContinueExploring}
                  className="min-h-[46px] rounded-full bg-white/10 hover:bg-white/18 border border-white/25 hover:border-[#FFB000]/65 px-6 py-3 text-sm font-semibold text-[#FFFDF7] transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB000]"
                >
                  <Compass className="h-4 w-4 text-[#FFB000] shrink-0" />
                  <span>{t.orderConfirmation.continueExploringCta}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onViewOrder(order)}
                  className="min-h-[46px] rounded-full bg-[#D4F128] hover:bg-[#e1fb4c] text-[#081326] px-7 py-3 text-sm font-bold shadow-[0_12px_30px_-8px_rgba(212,241,40,0.45)] hover:shadow-[0_16px_36px_-8px_rgba(212,241,40,0.65)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFDF7]"
                >
                  <PackageCheck className="h-4 w-4 shrink-0" />
                  <span>{t.orderConfirmation.viewOrderCta}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
                </button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
