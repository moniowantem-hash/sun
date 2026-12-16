'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  Store,
} from 'lucide-react';
import { Language, SellerSession, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Hama', 'Tartus'];

interface SignInFormProps {
  lang: Language;
  t: Translations;
  stores: SolarStore[];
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
  onPartnerStoreSignIn: (session: SellerSession) => void;
  onSwitchToCreate: () => void;
}

export default function SignInForm({
  lang,
  t,
  stores,
  onSignIn,
  onRecoverPassword,
  onPartnerStoreSignIn,
  onSwitchToCreate,
}: SignInFormProps) {
  const isRtl = lang === 'ar';
  const [subMode, setSubMode] = useState<'signin' | 'recovery' | 'partner'>(
    'signin'
  );

  // Sign-in state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Recovery state
  const [recEmail, setRecEmail] = useState('');
  const [recCity, setRecCity] = useState('Damascus');
  const [recPassword, setRecPassword] = useState('');
  const [showRecPassword, setShowRecPassword] = useState(false);

  // Partner quick sign-in
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerStoreId, setPartnerStoreId] = useState<string>(
    stores[0]?.id ?? 'sup-alsham'
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmitSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await onSignIn({ email, password, rememberMe });
      if (!res.ok) {
        setErrorMsg(res.error || t.dock.invalidCredentialsError);
      } else {
        setPassword('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    if (recPassword.length < 6) {
      setErrorMsg(t.dock.passwordTooShortError);
      return;
    }
    setLoading(true);
    try {
      const res = await onRecoverPassword({
        email: recEmail,
        city: recCity,
        newPassword: recPassword,
      });
      if (!res.ok) {
        setErrorMsg(res.error || t.dock.recoveryNotFoundError);
      } else {
        setSuccessMsg(t.dock.recoverySuccessMsg);
        setEmail(recEmail.trim());
        setRecPassword('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !partnerEmail.trim()) return;
    onPartnerStoreSignIn({
      authenticated: true,
      role: 'seller',
      ownerName: partnerName.trim(),
      ownerEmail: partnerEmail.trim(),
      storeId: partnerStoreId,
      rememberMe: true,
    });
  };

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="space-y-5">
      {/* Compact mode pills between Sign In and Store Partner */}
      {subMode !== 'recovery' && (
        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#0A192F]/6 dark:bg-white/8 p-1">
          <button
            type="button"
            onClick={() => {
              setSubMode('signin');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`rounded-full py-2 px-3 text-xs font-bold transition-all ${
              subMode === 'signin'
                ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] shadow-sm'
                : 'text-[#08142B]/75 dark:text-slate-200 hover:text-[#08142B] dark:hover:text-white'
            }`}
          >
            {t.dock.signInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('partner');
              setErrorMsg(null);
              setSuccessMsg(null);
            }}
            className={`rounded-full py-2 px-3 text-xs font-bold transition-all ${
              subMode === 'partner'
                ? 'bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] shadow-sm'
                : 'text-[#08142B]/75 dark:text-slate-200 hover:text-[#08142B] dark:hover:text-white'
            }`}
          >
            {t.supplier.signInExisting}
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FF224C]/10 border border-[#FF224C]/35 px-4 py-3 flex items-start gap-2.5 text-xs font-semibold text-[#D9163C] dark:text-[#FF4D6D]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#FF224C]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-500/12 border border-emerald-500/35 px-4 py-3 flex items-start gap-2.5 text-xs font-semibold text-emerald-700 dark:text-[#D4F128]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-[#D4F128]" />
          <span>{successMsg}</span>
        </div>
      )}

      {subMode === 'signin' && (
        <form onSubmit={handleSubmitSignIn} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="suncell-login-email"
              className="block text-xs font-bold text-[#081326] dark:text-slate-200"
            >
              {t.dock.emailLabel}
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-[#081326]/45 dark:text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
              <input
                id="suncell-login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 ps-11 pe-4 py-3 text-sm text-[#081326] dark:text-white placeholder:text-[#081326]/40 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#FFB000] focus:ring-2 focus:ring-[#FFB000]/25 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="suncell-login-password"
              className="block text-xs font-bold text-[#081326] dark:text-slate-200"
            >
              {t.dock.passwordLabel}
            </label>
            <div className="relative">
              <KeyRound className="h-4 w-4 text-[#081326]/45 dark:text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
              <input
                id="suncell-login-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={4}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 ps-11 pe-11 py-3 text-sm text-[#081326] dark:text-white placeholder:text-[#081326]/40 dark:placeholder:text-slate-400 focus:outline-none focus:border-[#FFB000] focus:ring-2 focus:ring-[#FFB000]/25 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? t.dock.hidePasswordLabel
                    : t.dock.showPasswordLabel
                }
                className="absolute top-1/2 -translate-y-1/2 end-3 p-1.5 rounded-full text-[#081326]/55 hover:text-[#081326] dark:text-slate-300 dark:hover:text-white hover:bg-[#081326]/6 dark:hover:bg-white/10 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me + Forgot Password Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <label className="inline-flex items-center gap-2 text-xs text-[#081326]/80 dark:text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded accent-[#081326] dark:accent-[#FFB000]"
              />
              <span>{t.dock.rememberMeLabel}</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setRecEmail(email);
                setErrorMsg(null);
                setSuccessMsg(null);
                setSubMode('recovery');
              }}
              className="text-xs font-bold text-[#081326] dark:text-[#FFB000] hover:underline"
            >
              {t.dock.forgotPasswordLink}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#081326] text-[#C6FF1A] hover:bg-[#0E2242] disabled:opacity-70 dark:bg-[#FFB000] dark:text-[#081326] dark:hover:bg-[#ffbe2e] py-3.5 px-6 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_rgba(8,19,38,0.48)] transition-all"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            <span>{t.dock.signInBtn}</span>
          </button>

          <div className="pt-2 text-center border-t border-[#E6DEC8]/80 dark:border-white/10">
            <button
              type="button"
              onClick={onSwitchToCreate}
              className="text-xs font-bold text-[#081326] dark:text-[#D4F128] hover:text-[#FF224C] dark:hover:text-[#FFB000] transition-colors"
            >
              {t.dock.noAccountPrompt}
            </button>
          </div>
        </form>
      )}

      {subMode === 'recovery' && (
        <form onSubmit={handleSubmitRecovery} className="space-y-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setSubMode('signin');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#081326]/75 dark:text-slate-300 hover:text-[#081326] dark:hover:text-white mb-1"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span>{t.dock.backToSignIn}</span>
            </button>
            <h3 className="text-base font-bold text-[#081326] dark:text-white">
              {t.dock.recoveryTitle}
            </h3>
            <p className="text-xs text-[#081326]/70 dark:text-slate-300">
              {t.dock.recoverySubtitle}
            </p>
          </div>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[#081326] dark:text-slate-200">
              {t.dock.emailLabel}
            </span>
            <input
              type="email"
              required
              value={recEmail}
              onChange={(e) => setRecEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-3 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[#081326] dark:text-slate-200 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#FFB000]" />
              {t.dock.recoveryVerifyCityLabel}
            </span>
            <select
              value={recCity}
              onChange={(e) => setRecCity(e.target.value)}
              className="w-full rounded-2xl bg-white dark:bg-[#0D2240] border border-[#E6DEC8] dark:border-white/15 px-4 py-3 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <div className="space-y-1.5">
            <label
              htmlFor="suncell-rec-password"
              className="block text-xs font-bold text-[#081326] dark:text-slate-200"
            >
              {t.dock.recoveryNewPasswordLabel}
            </label>
            <div className="relative">
              <input
                id="suncell-rec-password"
                type={showRecPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={recPassword}
                onChange={(e) => setRecPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 pe-11 py-3 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
              />
              <button
                type="button"
                onClick={() => setShowRecPassword((prev) => !prev)}
                aria-label={
                  showRecPassword
                    ? t.dock.hidePasswordLabel
                    : t.dock.showPasswordLabel
                }
                className="absolute top-1/2 -translate-y-1/2 end-3 p-1.5 rounded-full text-[#081326]/55 dark:text-slate-300 hover:bg-[#081326]/6 dark:hover:bg-white/10"
              >
                {showRecPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#081326] text-[#C6FF1A] hover:bg-[#0E2242] dark:bg-[#FFB000] dark:text-[#081326] py-3.5 px-6 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{t.dock.recoverySubmitBtn}</span>
          </button>
        </form>
      )}

      {subMode === 'partner' && (
        <form onSubmit={handleSubmitPartner} className="space-y-4">
          <p className="text-xs text-[#081326]/75 dark:text-slate-300 leading-relaxed">
            {t.supplier.authGateSub}
          </p>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[#081326] dark:text-slate-200">
              {t.supplier.ownerNameLabel}
            </span>
            <input
              type="text"
              required
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Eng. Tariq Al-Khatib"
              className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-3 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[#081326] dark:text-slate-200">
              {t.supplier.ownerEmailLabel}
            </span>
            <input
              type="email"
              required
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
              placeholder="partner@suncell.sy"
              className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-3 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            />
          </label>

          <label className="block space-y-1.5 text-xs">
            <span className="font-bold text-[#081326] dark:text-slate-200">
              {t.dock.partnerStoreLabel}
            </span>
            <select
              value={partnerStoreId}
              onChange={(e) => setPartnerStoreId(e.target.value)}
              className="w-full rounded-2xl bg-white dark:bg-[#0D2240] border border-[#E6DEC8] dark:border-white/15 px-4 py-3 text-sm font-semibold text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {lang === 'ar' ? s.nameAr : s.nameEn} ({s.city})
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="w-full rounded-full bg-[#081326] text-[#C6FF1A] hover:bg-[#0E2242] dark:bg-[#FFB000] dark:text-[#081326] py-3.5 px-6 text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Store className="h-4 w-4" />
            <span>{t.dock.partnerQuickSignInBtn}</span>
          </button>
        </form>
      )}
    </div>
  );
}
