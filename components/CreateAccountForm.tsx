'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
} from 'lucide-react';
import { Language, SolarStore } from '@/lib/types';
import { Translations } from '@/lib/i18n';

const CITIES = ['Damascus', 'Aleppo', 'Homs', 'Latakia', 'Hama', 'Tartus'];

interface CreateAccountFormProps {
  lang: Language;
  t: Translations;
  stores: SolarStore[];
  onCreateAccount: (payload: {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'seller';
    city: string;
    phone?: string;
    storeId: string | null;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSwitchToSignIn: () => void;
}

export default function CreateAccountForm({
  lang,
  t,
  stores,
  onCreateAccount,
  onSwitchToSignIn,
}: CreateAccountFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Damascus');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [role, setRole] = useState<'customer' | 'seller'>('customer');
  const [storeId, setStoreId] = useState<string>(stores[0]?.id ?? 'sup-alsham');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg(null);

    if (password.length < 6) {
      setErrorMsg(t.dock.passwordTooShortError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.dock.passwordMismatchError);
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg(t.dock.acceptTermsError);
      return;
    }

    setLoading(true);
    try {
      const res = await onCreateAccount({
        name,
        email,
        password,
        role,
        city,
        phone: phone.trim() || undefined,
        storeId: role === 'seller' ? storeId : null,
      });
      if (!res.ok) {
        setErrorMsg(res.error || t.dock.emailAlreadyExistsError);
      } else {
        setPassword('');
        setConfirmPassword('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FF224C]/10 border border-[#FF224C]/35 px-4 py-3 flex items-start gap-2.5 text-xs font-semibold text-[#D9163C] dark:text-[#FF4D6D]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#FF224C]" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <label className="space-y-1.5">
          <span className="font-bold text-[#081326] dark:text-slate-200">
            {t.dock.fullNameLabel}
          </span>
          <input
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={lang === 'ar' ? 'الاسم الكامل' : 'Lina Al-Mansour'}
            className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
          />
        </label>

        <label className="space-y-1.5">
          <span className="font-bold text-[#081326] dark:text-slate-200">
            {t.dock.cityLabel}
          </span>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-2xl bg-white dark:bg-[#0D2240] border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <label className="space-y-1.5">
          <span className="font-bold text-[#081326] dark:text-slate-200">
            {t.dock.emailLabel}
          </span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
          />
        </label>

        <label className="space-y-1.5">
          <span className="font-bold text-[#081326] dark:text-slate-200">
            {t.dock.phoneLabel}
          </span>
          <input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+963 9XX XXX XXX"
            className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
        <div className="space-y-1.5">
          <label
            htmlFor="suncell-reg-password"
            className="block font-bold text-[#081326] dark:text-slate-200"
          >
            {t.dock.passwordLabel}
          </label>
          <div className="relative">
            <input
              id="suncell-reg-password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 pe-10 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? t.dock.hidePasswordLabel
                  : t.dock.showPasswordLabel
              }
              className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-full text-[#081326]/55 dark:text-slate-300"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="suncell-reg-confirm"
            className="block font-bold text-[#081326] dark:text-slate-200"
          >
            {t.dock.confirmPasswordLabel}
          </label>
          <div className="relative">
            <input
              id="suncell-reg-confirm"
              type={showConfirm ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl bg-white dark:bg-white/8 border border-[#E6DEC8] dark:border-white/15 px-4 pe-10 py-2.5 text-sm text-[#081326] dark:text-white focus:outline-none focus:border-[#FFB000]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={
                showConfirm
                  ? t.dock.hidePasswordLabel
                  : t.dock.showPasswordLabel
              }
              className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-full text-[#081326]/55 dark:text-slate-300"
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Role Selector */}
      <div className="space-y-1.5 text-xs">
        <span className="font-bold text-[#081326] dark:text-slate-200 block">
          {t.dock.accountTypeLabel}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`rounded-2xl px-3 py-2.5 text-xs font-bold border transition-colors ${
              role === 'customer'
                ? 'bg-[#081326] text-[#D4F128] border-[#081326] dark:bg-[#FFB000] dark:text-[#081326] dark:border-[#FFB000]'
                : 'bg-white dark:bg-white/6 border-[#E6DEC8] dark:border-white/15 text-[#081326] dark:text-slate-200'
            }`}
          >
            {t.dock.customerRoleLabel}
          </button>
          <button
            type="button"
            onClick={() => setRole('seller')}
            className={`rounded-2xl px-3 py-2.5 text-xs font-bold border transition-colors ${
              role === 'seller'
                ? 'bg-[#081326] text-[#D4F128] border-[#081326] dark:bg-[#FFB000] dark:text-[#081326] dark:border-[#FFB000]'
                : 'bg-white dark:bg-white/6 border-[#E6DEC8] dark:border-white/15 text-[#081326] dark:text-slate-200'
            }`}
          >
            {t.dock.sellerRoleLabel}
          </button>
        </div>
      </div>

      {role === 'seller' && (
        <label className="block space-y-1.5 text-xs">
          <span className="font-bold text-[#081326] dark:text-slate-200">
            {t.dock.partnerStoreLabel}
          </span>
          <select
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            className="w-full rounded-2xl bg-white dark:bg-[#0D2240] border border-[#E6DEC8] dark:border-white/15 px-4 py-2.5 text-sm font-semibold text-[#081326] dark:text-white"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'ar' ? s.nameAr : s.nameEn} ({s.city})
              </option>
            ))}
          </select>
        </label>
      )}

      {/* Terms & Conditions */}
      <label className="flex items-start gap-2.5 text-xs text-[#081326]/80 dark:text-slate-200 cursor-pointer select-none pt-0.5">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-[#081326] dark:accent-[#FFB000]"
        />
        <span className="leading-relaxed">{t.dock.acceptTermsLabel}</span>
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-[#081326] text-[#C6FF1A] hover:bg-[#0E2242] disabled:opacity-70 dark:bg-[#FFB000] dark:text-[#081326] dark:hover:bg-[#ffbe2e] py-3.5 px-6 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_rgba(8,19,38,0.48)] transition-all"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" />
        )}
        <span>{t.dock.createAccountBtn}</span>
      </button>

      <div className="pt-2 text-center border-t border-[#E6DEC8]/80 dark:border-white/10">
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="text-xs font-bold text-[#081326] dark:text-[#D4F128] hover:text-[#FF224C] dark:hover:text-[#FFB000] transition-colors"
        >
          {t.dock.haveAccountPrompt}
        </button>
      </div>
    </form>
  );
}
