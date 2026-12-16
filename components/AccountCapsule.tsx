'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { Language, SellerSession } from '@/lib/types';
import { Translations } from '@/lib/i18n';

interface AccountCapsuleProps {
  lang: Language;
  t: Translations;
  session: SellerSession;
  capsuleRef?: React.RefObject<HTMLButtonElement | null>;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AccountCapsule({
  lang,
  t,
  session,
  capsuleRef,
  onClick,
}: AccountCapsuleProps) {
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;
  const initials = getInitials(session.ownerName || 'SunCell');

  return (
    <button
      ref={capsuleRef}
      type="button"
      onClick={onClick}
      data-account-capsule="true"
      aria-label={
        session.authenticated
          ? `${session.ownerName} - ${t.dock.capsuleMyAccountSub}`
          : t.dock.capsuleSignInTitle
      }
      className={`group w-full rounded-full px-2.5 py-2 flex items-center justify-between gap-2.5 text-start border transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB000] ${
        session.authenticated
          ? 'bg-[#081326] text-white border-[#081326] hover:bg-[#0E2242] dark:bg-white/10 dark:border-[#D4F128]/35 dark:hover:border-[#D4F128]/70 dark:hover:bg-white/14 shadow-[0_8px_20px_-8px_rgba(8,19,38,0.45)]'
          : 'bg-white/95 text-[#081326] border-[#E6DEC8] hover:border-[#FFB000] hover:bg-[#FFFBF0] dark:bg-white/8 dark:text-white dark:border-white/15 dark:hover:border-[#FFB000]/65 dark:hover:bg-white/14 shadow-[0_6px_16px_-8px_rgba(8,19,38,0.16)]'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {session.authenticated ? (
          <span className="relative h-9 w-9 rounded-full bg-gradient-to-br from-[#D4F128] to-[#C6FF1A] text-[#081326] font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
            <span>{initials}</span>
            <span
              aria-hidden="true"
              title={t.dock.capsuleOnlineStatus}
              className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full bg-[#C6FF1A] ring-2 ring-[#081326]"
            />
          </span>
        ) : (
          <span className="h-9 w-9 rounded-full bg-[#081326] text-[#D4F128] dark:bg-[#FFB000] dark:text-[#081326] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            <User className="h-4 w-4" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-bold truncate leading-tight ${
              session.authenticated
                ? 'text-white'
                : 'text-[#081326] dark:text-white'
            }`}
          >
            {session.authenticated
              ? session.ownerName
              : t.dock.capsuleSignInTitle}
          </p>
          <p
            className={`text-[10.5px] truncate mt-0.5 leading-tight flex items-center gap-1.5 ${
              session.authenticated
                ? 'text-[#D4F128] font-semibold'
                : 'text-[#081326]/65 dark:text-slate-300'
            }`}
          >
            {session.authenticated ? (
              <>
                <span className="truncate">{t.dock.capsuleMyAccountSub}</span>
                <span aria-hidden="true" className="opacity-60">
                  ·
                </span>
                <span className="text-white/75 truncate font-normal">
                  {session.role === 'seller'
                    ? t.dock.sellerRoleBadge
                    : t.dock.customerRoleBadge}
                </span>
              </>
            ) : (
              <span className="truncate">{t.dock.capsuleSignInSub}</span>
            )}
          </p>
        </div>
      </div>

      <span
        className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
          isRtl
            ? 'group-hover:-translate-x-0.5'
            : 'group-hover:translate-x-0.5'
        } ${
          session.authenticated
            ? 'bg-white/12 text-[#D4F128]'
            : 'bg-[#081326]/6 dark:bg-white/10 text-[#081326] dark:text-[#FFB000]'
        }`}
      >
        <ArrowIcon className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
