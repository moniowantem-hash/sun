'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { AppView, Language, ThemeMode } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface AuroraShellProps {
  lang: Language;
  theme: ThemeMode;
  activeView: AppView;
  t: Translations;
  onToggleLang: () => void;
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onNavigate: (view: AppView) => void;
  children: React.ReactNode;
}

const LOGO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_jdaocljdaocljdao_f5e1995e.jpeg';

export default function AuroraShell({
  lang,
  theme,
  activeView,
  t,
  onToggleLang,
  onToggleTheme,
  onNavigate,
  children,
}: AuroraShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: t.nav.overview },
    { id: 'studio', label: t.nav.studio },
    { id: 'optimizer', label: t.nav.optimizer },
    { id: 'marketplace', label: t.nav.marketplace },
    { id: 'monitor', label: t.nav.monitor },
    { id: 'supplier', label: t.nav.supplier },
  ];

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isStudio = activeView === 'studio';

  return (
    <div
      className={`relative flex flex-col selection:bg-[#FF9A00]/30 ${
        isStudio ? 'h-[100dvh] overflow-hidden bg-[#0F1318]' : 'min-h-screen'
      }`}
    >
      {/* Aurora UI Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="aurora-blob-a absolute -top-32 -start-24 h-[32rem] w-[32rem] rounded-full bg-[#FFB000]/16 dark:bg-[#FFB000]/14 blur-[110px]" />
        <div className="aurora-blob-b absolute top-1/4 -end-28 h-[34rem] w-[34rem] rounded-full bg-[#08142B]/8 dark:bg-[#0B356D]/40 blur-[120px]" />
        <div className="aurora-blob-a absolute bottom-0 start-1/3 h-[24rem] w-[24rem] rounded-full bg-[#FF2A55]/8 dark:bg-[#FF2A55]/10 blur-[120px]" />
      </div>

      {/* Capsule Liquid Glass Top Bar — Clean, Short Nav + Only 2 Persistent Global Controls */}
      <header
        className={`${
          isStudio ? 'relative shrink-0 pt-2.5 pb-2' : 'sticky top-3'
        } z-40 mx-auto w-full max-w-[1440px] px-4 sm:px-6`}
      >
        <div className="liquid-glass rounded-full px-3 sm:px-5 py-2 flex items-center justify-between gap-4">
          {/* Brand Logo linking back to Overview/Home */}
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-2.5 rounded-full pe-2 transition-transform hover:scale-[1.01] focus-visible:outline-none shrink-0"
            aria-label={t.brandName}
          >
            <span className="relative h-10 w-28 sm:w-32 overflow-hidden rounded-full bg-white ring-1 ring-[#08142B]/10 shrink-0">
              <Image
                src={LOGO_SRC}
                alt="SunCell — Solar Energy & Supplies"
                fill
                sizes="128px"
                className="object-cover object-center scale-[1.28]"
                referrerPolicy="no-referrer"
                priority
              />
            </span>
          </button>

          {/* Concise Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-active-nav={isActive ? 'true' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                    isActive
                      ? 'bg-[#08142B] text-[var(--suncell-lime)] shadow-sm dark:bg-[#FFB000] dark:text-[#08142B]'
                      : 'text-[#08142B]/80 hover:text-[#08142B] hover:bg-[#08142B]/6 dark:text-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Exactly Two Persistent Global Controls: Language Toggle & Light/Dark Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleLang}
              className="liquid-glass rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#08142B] dark:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:scale-[1.02] transition-transform"
              aria-label="Toggle Language"
            >
              <Globe className="h-4 w-4 text-[#FFB000]" />
              <span lang={lang === 'en' ? 'ar' : 'en'}>{t.global.langToggle}</span>
            </button>

            <button
              type="button"
              onClick={(e) => onToggleTheme(e)}
              className="liquid-glass rounded-full px-3 py-2 text-xs sm:text-sm font-semibold text-[#08142B] dark:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:scale-[1.02] transition-transform"
              aria-label="Toggle Color Theme"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-4 w-4 text-[#08142B]" />
                  <span className="hidden sm:inline">{t.global.darkMode}</span>
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-[#FFB000]" />
                  <span className="hidden sm:inline">{t.global.lightMode}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden liquid-glass rounded-full p-2.5 text-[#08142B] dark:text-white shrink-0"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Capsule Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 liquid-glass rounded-3xl p-3 flex flex-wrap gap-2">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#08142B] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#08142B]'
                      : 'bg-white/60 dark:bg-white/5 text-[#08142B] dark:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      {isStudio ? (
        <main className="flex-1 min-h-0 w-full relative overflow-hidden">
          {children}
        </main>
      ) : (
        <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 sm:px-6 pt-6 pb-24">
          {children}
        </main>
      )}

      {/* Clean Liquid Glass Footer with SunCell Logo (hidden in full-viewport CAD Studio) */}
      {!isStudio && (
        <footer className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 pb-8">
        <div className="liquid-glass rounded-[2rem] px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="relative h-12 w-36 overflow-hidden rounded-full bg-white ring-1 ring-[#08142B]/10 shrink-0"
              aria-label={t.brandName}
            >
              <Image
                src={LOGO_SRC}
                alt="SunCell Logo"
                fill
                sizes="144px"
                className="object-cover object-center scale-[1.28]"
                referrerPolicy="no-referrer"
              />
            </button>
            <div className="text-xs sm:text-sm text-[#08142B]/80 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-[#08142B] dark:text-white">
                {t.footer.rights}
              </p>
              <p>{t.footer.universityNote}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 text-xs text-[#08142B]/70 dark:text-slate-400">
            <span>{t.footer.credits}</span>
          </div>
        </div>
        </footer>
      )}
    </div>
  );
}
