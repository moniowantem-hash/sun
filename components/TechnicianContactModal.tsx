'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Phone, ShieldCheck, Wrench, X } from 'lucide-react';
import { Language, ServiceRequest, TechnicianProfile } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import { STUDIO_EASE_OUT } from '@/lib/studio-motion';
import { TechnicianPortraitImage } from './VerifiedTechniciansSection';

interface TechnicianContactModalProps {
  technician: TechnicianProfile;
  defaultServiceType?: ServiceRequest['type'];
  lang: Language;
  t: Translations;
  onClose: () => void;
  onSubmit: (
    tech: TechnicianProfile,
    type: ServiceRequest['type'],
    notes: string
  ) => void;
}

export default function TechnicianContactModal({
  technician,
  defaultServiceType = 'installation',
  lang,
  t,
  onClose,
  onSubmit,
}: TechnicianContactModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [serviceType, setServiceType] =
    useState<ServiceRequest['type']>(defaultServiceType);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const fullName = lang === 'ar' ? technician.nameAr : technician.nameEn;
  const title = lang === 'ar' ? technician.titleAr : technician.titleEn;
  const cityLabel = lang === 'ar' ? technician.cityAr : technician.city;
  const countryLabel =
    lang === 'ar' ? technician.countryAr : technician.countryEn;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    onSubmit(technician, serviceType, notes.trim());
    setNotes('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#07162E]/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.form
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.96, y: 12 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: STUDIO_EASE_OUT }}
        onSubmit={handleSubmit}
        className="rounded-[2rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/15 max-w-md w-full p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-14 w-14 rounded-2xl overflow-hidden border border-[#E6DEC8] dark:border-white/15 shrink-0 bg-[#07162E]/10">
              <TechnicianPortraitImage
                src={technician.portraitUrl}
                alt={fullName}
                name={fullName}
                sizes="56px"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-base sm:text-lg font-bold text-[#07162E] dark:text-white truncate">
                  {fullName}
                </h3>
                {technician.verified && (
                  <ShieldCheck className="h-4 w-4 text-[#07162E] dark:text-[#D7FF00] shrink-0" />
                )}
              </div>
              <p className="text-xs font-medium text-[#4B5A73] dark:text-slate-300 truncate">
                {title}
              </p>
              <p className="text-[11px] text-[#4B5A73] dark:text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-[#FFB000] shrink-0" />
                <span>
                  {cityLabel}, {countryLabel}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.storefront.closeModal}
            className="suncell-close-btn rounded-full min-w-[36px] min-h-[36px] p-2 flex items-center justify-center shrink-0"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {technician.publicContactConsent && technician.phone && (
          <div className="rounded-2xl bg-white/85 dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#4B5A73] dark:text-slate-400">
                {t.technicians.phoneLabel}
              </p>
              <p
                className="text-sm font-mono-num tabular-nums font-bold text-[#07162E] dark:text-[#D7FF00]"
                dir="ltr"
              >
                {technician.phone}
              </p>
            </div>
            <a
              href={`tel:${technician.phone.replace(/\s+/g, '')}`}
              className="rounded-full bg-[#07162E] text-[#D7FF00] dark:bg-[#D7FF00] dark:text-[#07162E] px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{t.technicians.profileCallNow}</span>
            </a>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['installation', t.marketplace.serviceTypeInstall],
              ['maintenance', t.marketplace.serviceTypeMaint],
              ['emergency', t.marketplace.serviceTypeEmergency],
            ] as [ServiceRequest['type'], string][]
          ).map(([typeKey, label]) => (
            <button
              key={typeKey}
              type="button"
              onClick={() => setServiceType(typeKey)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                serviceType === typeKey
                  ? 'bg-[#FE2553] text-white'
                  : 'bg-[#07162E]/8 dark:bg-white/10 text-[#07162E] dark:text-slate-200 hover:bg-[#07162E]/14'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <textarea
          rows={3}
          required
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t.marketplace.serviceNotesPlaceholder}
          className="w-full rounded-3xl bg-white/90 dark:bg-white/10 border border-[#E6DEC8] dark:border-white/15 p-3.5 text-sm text-[#07162E] dark:text-white placeholder:text-[#4B5A73]/70 dark:placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F128]"
        />

        <button
          type="submit"
          className="w-full rounded-full bg-[#FE2553] hover:bg-[#e11b47] py-3 text-sm font-bold text-white inline-flex items-center justify-center gap-2 shadow-md shadow-[#FE2553]/25 transition-colors"
        >
          <Wrench className="h-4 w-4" />
          <span>{t.marketplace.submitServiceRequest}</span>
        </button>
      </motion.form>
    </div>
  );
}
