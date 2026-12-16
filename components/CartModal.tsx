'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, Language, MckpSolution, SolarComponent } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getEffectiveUnitPrice,
  getStoreProductFallbackImage,
} from '@/lib/store-service';
import QuantityPill from './QuantityPill';

interface CartModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  cart: CartItem[];
  inventory: SolarComponent[];
  mckp: MckpSolution;
  onClose: () => void;
  onUpdateCartQty: (componentId: string, qty: number) => void;
  onLoadMckpBundle: () => void;
  onPlaceOrder: () => void;
  onNavigateToMonitor?: () => void;
  onBrowseMarketplace: () => void;
}

const DELETE_SEQUENCE_MS = 510;

const TRASH_PARTICLES = [
  { id: 'p1', dx: -9, dy: -13, size: 3.5, color: '#FF224C', delay: 0.04, scale: 1 },
  { id: 'p2', dx: -1, dy: -16, size: 3, color: '#FFB000', delay: 0.07, scale: 0.9 },
  { id: 'p3', dx: 8, dy: -14, size: 3.5, color: '#FF224C', delay: 0.05, scale: 1 },
  { id: 'p4', dx: -12, dy: -6, size: 2.5, color: '#D4F128', delay: 0.09, scale: 0.85 },
  { id: 'p5', dx: 10, dy: -7, size: 2.5, color: '#FFB000', delay: 0.1, scale: 0.85 },
] as const;

interface CartItemRowProps {
  comp: SolarComponent;
  qty: number;
  unitPrice: number;
  lang: Language;
  isRtl: boolean;
  isDeleting: boolean;
  prefersReducedMotion: boolean | null;
  onUpdateQty: (componentId: string, nextQty: number) => void;
  onTriggerDelete: (componentId: string) => void;
}

function CartItemRow({
  comp,
  qty,
  unitPrice,
  lang,
  isRtl,
  isDeleting,
  prefersReducedMotion,
  onUpdateQty,
  onTriggerDelete,
}: CartItemRowProps) {
  const imgSrc = getStoreProductFallbackImage(comp);
  const model = lang === 'ar' ? comp.modelAr : comp.modelEn;

  return (
    <motion.div
      initial={false}
      animate={
        isDeleting
          ? {
              height: 0,
              marginBottom: 0,
              opacity: 0,
            }
          : {
              height: 'auto',
              marginBottom: 12,
              opacity: 1,
            }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.01 }
          : {
              height: { duration: 0.25, delay: 0.25, ease: [0.4, 0, 0.2, 1] },
              marginBottom: { duration: 0.25, delay: 0.25, ease: [0.4, 0, 0.2, 1] },
              opacity: { duration: 0.14, delay: 0.34, ease: [0.4, 0, 0.2, 1] },
            }
      }
      className={`overflow-hidden ${isDeleting ? 'pointer-events-none' : ''}`}
    >
      <motion.div
        animate={
          isDeleting
            ? {
                scale: 0.95,
                borderColor: 'rgba(255, 34, 76, 0.35)',
                backgroundColor: 'rgba(255, 34, 76, 0.05)',
              }
            : {
                scale: 1,
              }
        }
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl bg-white dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 p-3.5 flex items-center gap-3.5"
      >
        {/* Content Dissolve & Fold Toward Trash Bin */}
        <motion.div
          animate={
            isDeleting
              ? {
                  opacity: 0,
                  scale: 0.88,
                  x: isRtl ? -18 : 18,
                }
              : {
                  opacity: 1,
                  scale: 1,
                  x: 0,
                }
          }
          transition={{
            duration: 0.28,
            delay: 0.04,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex flex-1 min-w-0 items-center gap-3.5"
        >
          <img
            src={imgSrc}
            alt={`${comp.brand} ${model}`}
            referrerPolicy="no-referrer"
            className="h-16 w-16 rounded-2xl object-cover shrink-0 bg-[#081326]/8"
          />

          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-xs font-bold text-[#071E3D] dark:text-white truncate">
              {comp.brand} {model}
            </p>
            <p className="text-xs font-mono-num text-[#FF9A00] font-semibold">
              ${unitPrice.toLocaleString()} × {qty} = $
              {(unitPrice * qty).toLocaleString()}
            </p>
          </div>
        </motion.div>

        {/* Quantity Pill + Articulated Trash Bin Control */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.div
            animate={
              isDeleting
                ? {
                    opacity: 0,
                    scale: 0.84,
                    x: isRtl ? -10 : 10,
                  }
                : {
                    opacity: 1,
                    scale: 1,
                    x: 0,
                  }
            }
            transition={{
              duration: 0.24,
              delay: 0.03,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <QuantityPill
              value={qty}
              min={0}
              disabled={isDeleting}
              onChange={(nextQty) => {
                if (nextQty <= 0) {
                  onTriggerDelete(comp.id);
                } else {
                  onUpdateQty(comp.id, nextQty);
                }
              }}
              size="sm"
              decreaseLabel="Decrease cart quantity"
              increaseLabel="Increase cart quantity"
            />
          </motion.div>

          <motion.button
            type="button"
            disabled={isDeleting}
            aria-busy={isDeleting}
            onClick={() => onTriggerDelete(comp.id)}
            aria-label="Remove item"
            animate={
              isDeleting
                ? {
                    scale: [1, 1.16, 1.04, 0.94],
                    opacity: [1, 1, 1, 0],
                  }
                : { scale: 1, opacity: 1 }
            }
            transition={{
              duration: 0.42,
              times: [0, 0.22, 0.72, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`group/trash relative h-8 w-8 rounded-full flex items-center justify-center ms-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF224C]/60 ${
              isDeleting
                ? 'bg-[#FF224C]/22 text-[#FF224C] ring-2 ring-[#FF224C]/40 shadow-[0_0_12px_rgba(255,34,76,0.28)]'
                : 'bg-[#FF224C]/10 text-[#FF224C] hover:bg-[#FF224C]/20 active:scale-90'
            }`}
          >
            {/* Delicate Sparkle & Dust Burst Particles Near Bin Mouth */}
            {isDeleting && !prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-visible"
              >
                {TRASH_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                    animate={{
                      x: isRtl ? -p.dx : p.dx,
                      y: p.dy,
                      scale: [0.2, p.scale, 0],
                      opacity: [0, 0.95, 0],
                    }}
                    transition={{
                      duration: 0.33,
                      delay: p.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '30%',
                      width: p.size,
                      height: p.size,
                      marginLeft: -(p.size / 2),
                      marginTop: -(p.size / 2),
                      borderRadius: '9999px',
                      backgroundColor: p.color,
                    }}
                  />
                ))}
              </span>
            )}

            {/* Articulated Lucide Trash2 Icon: Fixed Body + Hinged Lid */}
            <span className="relative inline-flex items-center justify-center h-3.5 w-3.5 overflow-visible">
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center"
                style={{ clipPath: 'inset(28% 0% 0% 0%)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </span>
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  clipPath: 'inset(0% -25% 70% -25%)',
                  transformOrigin: isRtl ? '18% 27%' : '82% 27%',
                }}
                animate={
                  isDeleting
                    ? {
                        rotate: isRtl ? [0, 38, 34, 0] : [0, -38, -34, 0],
                        y: [0, -2.5, -2.2, 0],
                        x: isRtl ? [0, -0.8, -0.6, 0] : [0, 0.8, 0.6, 0],
                      }
                    : { rotate: 0, y: 0, x: 0 }
                }
                transition={{
                  duration: 0.42,
                  times: [0, 0.24, 0.72, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </motion.span>
            </span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function CartModal({
  open,
  lang,
  t,
  cart,
  inventory,
  mckp,
  onClose,
  onUpdateCartQty,
  onLoadMckpBundle,
  onPlaceOrder,
  onBrowseMarketplace,
}: CartModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const timersRef = useRef<Record<string, number>>({});
  const onUpdateCartQtyRef = useRef(onUpdateCartQty);
  const isRtl = lang === 'ar';

  useEffect(() => {
    onUpdateCartQtyRef.current = onUpdateCartQty;
  }, [onUpdateCartQty]);

  const flushPendingDeletions = useCallback(() => {
    const pendingIds = Object.keys(timersRef.current);
    if (pendingIds.length === 0) return;
    pendingIds.forEach((id) => {
      window.clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
      onUpdateCartQtyRef.current(id, 0);
    });
    setDeletingIds([]);
  }, []);

  const handleClose = useCallback(() => {
    flushPendingDeletions();
    onClose();
  }, [flushPendingDeletions, onClose]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.keys(timers).forEach((id) => {
        window.clearTimeout(timers[id]);
        delete timers[id];
        onUpdateCartQtyRef.current(id, 0);
      });
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, handleClose]);

  const handleTriggerDelete = useCallback(
    (componentId: string) => {
      if (prefersReducedMotion) {
        onUpdateCartQty(componentId, 0);
        return;
      }
      if (timersRef.current[componentId]) return;

      setDeletingIds((prev) =>
        prev.includes(componentId) ? prev : [...prev, componentId]
      );

      timersRef.current[componentId] = window.setTimeout(() => {
        delete timersRef.current[componentId];
        setDeletingIds((prev) => prev.filter((id) => id !== componentId));
        onUpdateCartQtyRef.current(componentId, 0);
      }, DELETE_SEQUENCE_MS);
    },
    [prefersReducedMotion, onUpdateCartQty]
  );

  const cartDetails = useMemo(() => {
    return cart
      .map((ci) => {
        const comp = inventory.find((i) => i.id === ci.componentId);
        if (!comp) return null;
        const unitPrice = getEffectiveUnitPrice(comp);
        return { comp, qty: ci.quantity, unitPrice };
      })
      .filter(Boolean) as {
      comp: SolarComponent;
      qty: number;
      unitPrice: number;
    }[];
  }, [cart, inventory]);

  // Live totals immediately exclude items mid-dissolve for crisp numeric feedback
  const activeCartDetails = useMemo(
    () => cartDetails.filter((line) => !deletingIds.includes(line.comp.id)),
    [cartDetails, deletingIds]
  );

  const totalItems = activeCartDetails.reduce((sum, line) => sum + line.qty, 0);
  const cartTotal = activeCartDetails.reduce(
    (sum, line) => sum + line.unitPrice * line.qty,
    0
  );

  const handleCheckout = () => {
    flushPendingDeletions();
    onPlaceOrder();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={t.dock.cartDrawerTitle}
        >
          <motion.div
            aria-hidden="true"
            onClick={handleClose}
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
            className="relative z-10 w-full max-w-xl max-h-[84vh] flex flex-col rounded-[2rem] bg-[#FFFDF7]/98 dark:bg-[#081326]/96 backdrop-blur-xl border border-[#E6DEC8] dark:border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E6DEC8] dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="h-10 w-10 rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] flex items-center justify-center shrink-0">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#071E3D] dark:text-white">
                    {t.dock.cartDrawerTitle}
                  </h2>
                  <p className="text-xs text-[#071E3D]/65 dark:text-slate-300 font-mono-num">
                    {totalItems} {t.dock.cartItemsLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={t.storefront.closeModal}
                className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Cart Body */}
            <div
              className={`flex-1 overflow-y-auto px-5 sm:px-6 cad-scrollbar ${
                cartDetails.length === 0 ? 'py-4' : 'pt-4 pb-1'
              }`}
            >
              {cartDetails.length === 0 ? (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="py-10 text-center space-y-4"
                >
                  <div className="mx-auto h-14 w-14 rounded-full bg-[#081326]/8 dark:bg-white/10 text-[#081326] dark:text-[#FFB000] flex items-center justify-center">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="text-sm text-[#071E3D]/75 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    {t.marketplace.cartEmpty}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {mckp.feasible &&
                      mckp.panel &&
                      mckp.inverter &&
                      mckp.battery && (
                        <button
                          type="button"
                          onClick={onLoadMckpBundle}
                          className="rounded-full bg-[#FF224C] hover:bg-[#e11b47] text-white px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 shadow-md"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>{t.dock.loadMckpAction}</span>
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onBrowseMarketplace();
                      }}
                      className="rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] px-5 py-2.5 text-xs font-bold"
                    >
                      {t.dock.browseMarketplace}
                    </button>
                  </div>
                </motion.div>
              ) : (
                cartDetails.map(({ comp, qty, unitPrice }) => (
                  <CartItemRow
                    key={comp.id}
                    comp={comp}
                    qty={qty}
                    unitPrice={unitPrice}
                    lang={lang}
                    isRtl={isRtl}
                    isDeleting={deletingIds.includes(comp.id)}
                    prefersReducedMotion={prefersReducedMotion}
                    onUpdateQty={onUpdateCartQty}
                    onTriggerDelete={handleTriggerDelete}
                  />
                ))
              )}
            </div>

            {/* Footer Total + Checkout */}
            {cartDetails.length > 0 && (
              <div className="px-5 sm:px-6 py-4 bg-[#FAF7F0] dark:bg-[#06101F] border-t border-[#E6DEC8] dark:border-white/10 space-y-3 shrink-0">
                <div className="flex items-center justify-between font-bold">
                  <span className="text-sm text-[#071E3D] dark:text-slate-200">
                    {t.dock.subtotalLabel}
                  </span>
                  <span className="font-mono-num text-2xl text-[#071E3D] dark:text-[#D4F128]">
                    ${cartTotal.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={activeCartDetails.length === 0}
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] disabled:opacity-50 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FE2553]/25 transition-colors"
                >
                  {t.dock.checkoutAction}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
