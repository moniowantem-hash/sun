'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Package, RotateCcw, Trash2, X } from 'lucide-react';
import { Language, PurchaseOrder } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface OrderTrashBinModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  trashedOrders: PurchaseOrder[];
  onClose: () => void;
  onRestoreOrder: (orderId: string) => void;
  onRestoreAll: () => void;
}

export default function OrderTrashBinModal({
  open,
  lang,
  t,
  trashedOrders,
  onClose,
  onRestoreOrder,
  onRestoreAll,
}: OrderTrashBinModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const isRtl = lang === 'ar';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[88] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.monitor.trashBinTitle}
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.22 }}
            className="fixed inset-0 bg-[#081326]/55 backdrop-blur-sm"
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
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl max-h-[84vh] flex flex-col rounded-[2rem] bg-[#FFFDF7]/98 dark:bg-[#081326]/96 backdrop-blur-xl border border-[#E6DEC8] dark:border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E6DEC8] dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-10 w-10 rounded-full bg-[#FF224C]/12 dark:bg-[#FF224C]/20 text-[#FF224C] border border-[#FF224C]/25 flex items-center justify-center shrink-0">
                  <Trash2 className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-bold text-[#071E3D] dark:text-white truncate">
                    {t.monitor.trashBinTitle}
                  </h2>
                  <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
                    {trashedOrders.length} {t.monitor.trashBinCountSuffix}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {trashedOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={onRestoreAll}
                    className="rounded-full bg-[#0A192F] text-[#C6FF1A] hover:bg-[#112747] dark:bg-[#C6FF1A] dark:text-[#0A192F] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.monitor.trashBinRestoreAll}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.storefront.closeModal}
                  className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 cad-scrollbar space-y-3">
              <p className="text-xs text-[#071E3D]/70 dark:text-slate-300 leading-relaxed">
                {t.monitor.trashBinSubtitle}
              </p>

              {trashedOrders.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <div className="mx-auto h-14 w-14 rounded-full bg-[#FF224C]/10 text-[#FF224C] flex items-center justify-center">
                    <Package className="h-6 w-6" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#071E3D]/70 dark:text-slate-300 max-w-sm mx-auto leading-relaxed">
                    {t.monitor.trashBinEmpty}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {trashedOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-3xl bg-[#FAF6F0] dark:bg-white/8 border border-[#E6DEC8]/90 dark:border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-num font-bold text-[#071E3D] dark:text-white">
                          <span>{ord.id}</span>
                          <span className="text-[#071E3D]/45 dark:text-slate-400">
                            ·
                          </span>
                          <span>{ord.createdAt}</span>
                          <span className="text-[11px] font-semibold uppercase text-[#071E3D]/70 dark:text-[#C6FF1A]">
                            ({ord.status})
                          </span>
                        </div>
                        <p className="text-xs text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
                          {ord.items
                            .map(
                              (i) =>
                                `${i.quantity}× ${lang === 'ar' ? i.labelAr : i.labelEn}`
                            )
                            .join(', ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E6DEC8]/70 dark:border-white/10">
                        <span className="font-mono-num text-sm font-bold text-[#FF9A00]">
                          ${ord.totalUsd.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRestoreOrder(ord.id)}
                          className="rounded-full bg-[#0A192F]/8 hover:bg-[#0A192F] text-[#0A192F] hover:text-[#C6FF1A] dark:bg-white/10 dark:hover:bg-[#C6FF1A] dark:text-white dark:hover:text-[#0A192F] px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{t.monitor.trashBinRestoreOrder}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
