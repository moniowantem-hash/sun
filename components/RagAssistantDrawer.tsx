'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Bot,
  Loader2,
  Minimize2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ChatMessage,
  Language,
  MckpSolution,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';

export interface FlyOriginDelta {
  x: number;
  y: number;
  scale: number;
}

interface RagAssistantDrawerProps {
  open: boolean;
  originDelta: FlyOriginDelta;
  onRequestClose: () => void;
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  mckp: MckpSolution;
  roofAreaM2: number;
}

const MODAL_TARGET_WIDTH = 560;

export function computeFlyDeltaFromElement(
  el: HTMLElement | null
): FlyOriginDelta {
  if (typeof window === 'undefined' || !el) {
    return { x: 0, y: 240, scale: 0.1 };
  }
  const rect = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const btnCenterX = rect.left + rect.width / 2;
  const btnCenterY = rect.top + rect.height / 2;
  const targetWidth = Math.min(MODAL_TARGET_WIDTH, vw - 24);
  return {
    x: btnCenterX - vw / 2,
    y: btnCenterY - vh / 2,
    scale: Math.max(0.08, Math.min(0.22, rect.width / targetWidth)),
  };
}

export default function RagAssistantDrawer({
  open,
  originDelta,
  onRequestClose,
  lang,
  t,
  sizing,
  mckp,
  roofAreaM2,
}: RagAssistantDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const msgCounterRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: t.assistant.welcomeMessage,
      timestamp: 'Now',
    },
  ]);

  // Keep conversation scrolled to latest message and focus input when opened
  useEffect(() => {
    if (!open) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 220);
    return () => clearTimeout(timer);
  }, [open, messages.length, loading]);

  // Escape key dismissal triggers animated fly-back close
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onRequestClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onRequestClose]);

  // Preserve exact existing RAG context builder
  const buildSystemContext = () => {
    const mckpLine = mckp.feasible
      ? `MCKP Selection: ${mckp.panelCount}x ${mckp.panel?.brand} ${mckp.panel?.modelEn}, 1x ${mckp.inverter?.brand} ${mckp.inverter?.modelEn}, ${mckp.batteryCount}x ${mckp.battery?.brand} ${mckp.battery?.modelEn} ($${mckp.effectiveCostAfterPromoUsd}).`
      : 'No MCKP stack selected yet.';
    return `Daily Energy: ${(sizing.eTotalWh / 1000).toFixed(2)} kWh/day (Day ${(
      sizing.eDayWh / 1000
    ).toFixed(2)} kWh, Night ${(sizing.eNightWh / 1000).toFixed(
      2
    )} kWh). Peak: ${sizing.pPeakW}W. Roof Area: ${roofAreaM2} m2 (Max ${
      sizing.maxPanelsByRoof
    } panels). Recommended 550W panels: ${
      sizing.recommendedPanels550W
    }. Required Battery: ${sizing.requiredBatteryAh} Ah @ 48V. ${mckpLine}`;
  };

  // Preserve exact existing RAG query pipeline & /api/assistant backend connection
  const sendQuery = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const nextUserId = `u-${msgCounterRef.current++}`;
    const userMsg: ChatMessage = {
      id: nextUserId,
      role: 'user',
      text: trimmed,
      timestamp: '',
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          systemContext: buildSystemContext(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Assistant request failed');
      }
      const nextBotId = `a-${msgCounterRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: nextBotId,
          role: 'assistant',
          text: data.reply || 'No response received.',
          citations: Array.isArray(data.citations) ? data.citations : [],
          timestamp: '',
        },
      ]);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : 'Unable to reach assistant.';
      const nextErrId = `err-${msgCounterRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: nextErrId,
          role: 'assistant',
          text: errMsg,
          timestamp: 'Error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const isRtl = lang === 'ar';

  const modalVariants = {
    hidden: (delta: FlyOriginDelta) =>
      prefersReducedMotion
        ? { opacity: 0, scale: 0.98 }
        : {
            x: delta.x,
            y: delta.y,
            scale: delta.scale,
            opacity: 0.15,
            borderRadius: '9999px',
          },
    visible: prefersReducedMotion
      ? { opacity: 1, scale: 1 }
      : {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          borderRadius: '2rem',
        },
    exit: (delta: FlyOriginDelta) =>
      prefersReducedMotion
        ? { opacity: 0, scale: 0.98 }
        : {
            x: delta.x,
            y: delta.y,
            scale: delta.scale,
            opacity: 0,
            borderRadius: '9999px',
          },
  };

  return (
    <AnimatePresence custom={originDelta}>
      {open && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          aria-label={t.assistant.title}
        >
          {/* Subtle Blurred Backdrop */}
          <motion.div
            key="rag-backdrop"
            aria-hidden="true"
            onClick={onRequestClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 bg-[#081326]/50 backdrop-blur-md"
          />

          {/* Centered Floating AI Chat Window with FLIP Fly-to-Center & Reverse Fly-Back */}
          <motion.div
            key="rag-modal-panel"
            custom={originDelta}
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            transition={
              prefersReducedMotion
                ? { duration: 0.14 }
                : {
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
            style={{ transformOrigin: 'center center' }}
            className="relative z-10 w-full max-w-[560px] h-[min(78vh,640px)] flex flex-col bg-[#FFFDF7]/98 dark:bg-[#081326]/96 backdrop-blur-xl border border-[#E6DEC8] dark:border-[#FFB000]/30 shadow-[0_32px_90px_-18px_rgba(8,19,38,0.55)] overflow-hidden"
          >
            {/* Premium SunCell AI Header */}
            <div className="bg-[#081326] text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-[#FFB000]/25 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFB000] to-[#FF9A00] text-[#081326] flex items-center justify-center shrink-0 shadow-md shadow-[#FFB000]/25">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-bold truncate text-white">
                      {t.assistant.title}
                    </h2>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate flex items-center gap-1.5">
                    <Bot className="h-3 w-3 text-[#D4F128] shrink-0" />
                    <span className="truncate">{t.assistant.subtitle}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={onRequestClose}
                  className="rounded-full p-2 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label={t.assistant.minimizeLabel}
                  title={t.assistant.minimizeLabel}
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onRequestClose}
                  className="suncell-close-btn rounded-full min-w-[34px] min-h-[34px] p-2 flex items-center justify-center hover:!bg-[#FF224C]/18 hover:!text-[#FF4D6D]"
                  aria-label={t.assistant.closeLabel}
                  title={t.assistant.closeLabel}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Message History (Proper RTL & LTR alignment) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 cad-scrollbar bg-[#FAF7F0]/60 dark:bg-[#050E1D]/55">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      dir={isRtl ? 'rtl' : 'ltr'}
                      className={`max-w-[88%] rounded-3xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-start shadow-sm ${
                        isUser
                          ? 'bg-[#FE2553] text-white'
                          : 'bg-white dark:bg-[#0D2240] text-[#071E3D] dark:text-slate-100 border border-[#E6DEC8] dark:border-white/10'
                      }`}
                    >
                      {msg.id === 'welcome' ? t.assistant.welcomeMessage : msg.text}
                    </div>
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5 px-1">
                        {msg.citations.map((cit) => (
                          <span
                            key={cit}
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[#071E3D]/75 dark:text-[#D4F128]"
                          >
                            <BookOpen className="h-3 w-3 text-[#FFB000] shrink-0" />
                            <span>{cit}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#071E3D]/75 dark:text-slate-300 px-2 py-1">
                  <Loader2 className="h-4 w-4 animate-spin text-[#FFB000]" />
                  <span>
                    {lang === 'ar'
                      ? 'جاري البحث في الكتالوجات...'
                      : 'Searching technical catalogs...'}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggested Prompts */}
            <div className="px-4 py-2.5 bg-[#FFFDF7] dark:bg-[#081326] border-t border-[#E6DEC8]/70 dark:border-white/10 flex gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden shrink-0">
              {[t.assistant.quickQ1, t.assistant.quickQ2, t.assistant.quickQ3].map(
                (q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuery(q)}
                    className="rounded-full bg-[#0A192F]/6 dark:bg-white/10 hover:bg-[#FFB000]/22 px-3 py-1.5 text-[11px] font-semibold text-[#071E3D] dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors border border-transparent hover:border-[#FFB000]/40"
                  >
                    {q}
                  </button>
                )
              )}
            </div>

            {/* Input Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery(input);
              }}
              className="p-3.5 bg-[#FFFDF7] dark:bg-[#081326] border-t border-[#E6DEC8] dark:border-white/10 flex items-center gap-2.5 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.assistant.placeholder}
                className="flex-1 rounded-full bg-[#FAF7F0] dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-xs sm:text-sm text-[#071E3D] dark:text-white placeholder:text-[#071E3D]/45 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#FFB000]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-full bg-[#081326] text-[#D4F128] hover:bg-[#0f2547] dark:bg-[#FFB000] dark:text-[#081326] h-10 w-10 flex items-center justify-center disabled:opacity-40 shrink-0 transition-transform active:scale-95"
                aria-label={t.assistant.send}
              >
                <Send className="h-4 w-4 rtl:rotate-180" />
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
