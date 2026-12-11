'use client';

import React, { useState } from 'react';
import { BookOpen, Bot, Loader2, Send, X } from 'lucide-react';
import {
  ChatMessage,
  Language,
  MckpSolution,
  SystemSizingResult,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface RagAssistantDrawerProps {
  lang: Language;
  t: Translations;
  sizing: SystemSizingResult;
  mckp: MckpSolution;
  roofAreaM2: number;
}

export default function RagAssistantDrawer({
  lang,
  t,
  sizing,
  mckp,
  roofAreaM2,
}: RagAssistantDrawerProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const msgCounterRef = React.useRef(1);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: t.assistant.welcomeMessage,
      timestamp: 'Now',
    },
  ]);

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

  return (
    <>
      {/* Floating Capsule Launcher */}
      <div className="fixed bottom-3 sm:bottom-4 end-3 sm:end-5 z-40">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="rounded-full bg-[#071E3D] text-[#D4F128] hover:bg-[#0b2a54] shadow-xl shadow-[#071E3D]/30 border border-[#FF9A00]/40 p-3 sm:px-4 sm:py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold transition-transform hover:scale-[1.03]"
          aria-label={t.global.askAssistant}
        >
          <Bot className="h-5 w-5 text-[#FF9A00]" />
          <span className="hidden sm:inline whitespace-nowrap">
            {t.global.askAssistant}
          </span>
        </button>
      </div>

      {/* Liquid Glass Drawer */}
      {open && (
        <div className="fixed bottom-20 end-4 sm:end-6 z-50 w-[calc(100vw-2rem)] sm:w-[430px] max-h-[75vh] flex flex-col liquid-glass bg-white/95 dark:bg-[#071E3D]/95 rounded-[2rem] shadow-2xl overflow-hidden">
          <div className="bg-[#071E3D] text-white px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-9 w-9 rounded-full bg-[#FF9A00] text-[#071E3D] flex items-center justify-center shrink-0">
                <Bot className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold truncate">{t.assistant.title}</h2>
                <p className="text-[11px] text-slate-300 truncate">
                  {t.assistant.subtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 hover:bg-white/10"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-3xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#FE2553] text-white'
                      : 'bg-white/85 dark:bg-white/10 text-[#071E3D] dark:text-slate-100 border border-[#071E3D]/10 dark:border-white/10'
                  }`}
                >
                  {msg.id === 'welcome' ? t.assistant.welcomeMessage : msg.text}
                </div>
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1 px-1">
                    {msg.citations.map((cit) => (
                      <span
                        key={cit}
                        className="inline-flex items-center gap-1 text-[10px] text-[#071E3D]/70 dark:text-[#D4F128]"
                      >
                        <BookOpen className="h-3 w-3 text-[#FF9A00]" />
                        {cit}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#071E3D]/70 dark:text-slate-300 px-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#FF9A00]" />
                <span>{lang === 'ar' ? 'جاري البحث في الكتالوجات...' : 'Searching technical catalogs...'}</span>
              </div>
            )}
          </div>

          {/* Quick Suggested Prompts */}
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
            {[t.assistant.quickQ1, t.assistant.quickQ2, t.assistant.quickQ3].map(
              (q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuery(q)}
                  className="rounded-full bg-[#071E3D]/8 dark:bg-white/10 hover:bg-[#FF9A00]/20 px-3 py-1 text-[11px] font-medium text-[#071E3D] dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  {q}
                </button>
              )
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="p-3 border-t border-[#071E3D]/10 dark:border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.assistant.placeholder}
              className="flex-1 rounded-full bg-white/85 dark:bg-white/10 border border-[#071E3D]/15 px-4 py-2 text-xs sm:text-sm text-[#071E3D] dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#071E3D] text-[#D4F128] dark:bg-[#FF9A00] dark:text-[#071E3D] p-2.5 disabled:opacity-40 shrink-0"
              aria-label={t.assistant.send}
            >
              <Send className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
