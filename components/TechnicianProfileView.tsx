'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  Award,
  BatteryCharging,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  GraduationCap,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Sun,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Language,
  ServiceRequest,
  TechnicianProfile,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getCardDealAnimate,
  getCardDealInitial,
  STUDIO_EASE_OUT,
} from '@/lib/studio-motion';
import InteractiveHeading from './InteractiveHeading';
import { TechnicianPortraitImage } from './VerifiedTechniciansSection';
import BackToMarketplaceButton from './BackToMarketplaceButton';

interface TechnicianProfileViewProps {
  lang: Language;
  t: Translations;
  technician: TechnicianProfile;
  returnLabel: string;
  onBack: () => void;
  onContactTechnician: (
    tech: TechnicianProfile,
    defaultServiceType?: ServiceRequest['type']
  ) => void;
}

function ProjectSitePhoto({
  src,
  alt,
  title,
}: {
  src: string;
  alt: string;
  title: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#07162E] via-[#0d2240] to-[#132f57] text-[#D7FF00] p-4 text-center">
        <Sun className="h-7 w-7 mb-1.5 opacity-80" />
        <span className="text-xs font-semibold text-white/90 line-clamp-2">
          {title}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, 50vw"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
    />
  );
}

export default function TechnicianProfileView({
  lang,
  t,
  technician,
  returnLabel,
  onBack,
  onContactTechnician,
}: TechnicianProfileViewProps) {
  const prefersReducedMotion = useReducedMotion();

  const fullName = lang === 'ar' ? technician.nameAr : technician.nameEn;
  const title = lang === 'ar' ? technician.titleAr : technician.titleEn;
  const verifiedStatus =
    lang === 'ar' ? technician.verifiedStatusAr : technician.verifiedStatusEn;
  const cityLabel = lang === 'ar' ? technician.cityAr : technician.city;
  const countryLabel =
    lang === 'ar' ? technician.countryAr : technician.countryEn;
  const coverage =
    lang === 'ar'
      ? technician.serviceCoverageAr
      : technician.serviceCoverageEn;
  const specialization =
    lang === 'ar' ? technician.specializationAr : technician.specializationEn;
  const university =
    lang === 'ar' ? technician.universityAr : technician.universityEn;
  const degree = lang === 'ar' ? technician.degreeAr : technician.degreeEn;
  const fieldOfStudy =
    lang === 'ar' ? technician.fieldOfStudyAr : technician.fieldOfStudyEn;
  const certifications =
    lang === 'ar' ? technician.certificationsAr : technician.certificationsEn;
  const bio = lang === 'ar' ? technician.bioAr : technician.bioEn;

  const totalBreakdownVotes = Math.max(
    1,
    technician.ratingBreakdown.reduce((sum, item) => sum + item.count, 0)
  );

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: STUDIO_EASE_OUT }}
      className="space-y-8"
    >
      {/* Back Navigation */}
      <div>
        <BackToMarketplaceButton label={returnLabel} onClick={onBack} />
      </div>

      {/* Hero Split Portfolio Identity */}
      <motion.section
        initial={getCardDealInitial(prefersReducedMotion)}
        animate={getCardDealAnimate(0, prefersReducedMotion, 0.03, 0.06)}
        className="rounded-[2.25rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 shadow-[0_22px_50px_-22px_rgba(7,22,46,0.18)] dark:shadow-[0_24px_54px_-20px_rgba(0,0,0,0.72)] overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Large Portrait Column */}
          <div className="lg:col-span-4 relative min-h-[340px] sm:min-h-[420px] lg:min-h-full bg-[#07162E]/10">
            <TechnicianPortraitImage
              src={technician.portraitUrl}
              alt={`${fullName} — ${title}`}
              name={fullName}
              sizes="(max-width: 1024px) 100vw, 33vw"
              priority
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#07162E]/85 via-transparent to-transparent lg:bg-gradient-to-t lg:from-[#07162E]/70 lg:via-transparent lg:to-transparent"
            />
            {technician.verified && (
              <div className="absolute bottom-4 start-4 end-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#07162E]/88 backdrop-blur-md text-[#D7FF00] px-3 py-1 text-xs font-bold border border-[#D7FF00]/35">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{verifiedStatus}</span>
                </span>
              </div>
            )}
          </div>

          {/* Identity & Primary Portfolio Summary */}
          <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5A73] dark:text-slate-300">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#07162E] dark:text-white">
                    <MapPin className="h-3.5 w-3.5 text-[#FFB000]" />
                    {cityLabel}, {countryLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num tabular-nums">
                    {technician.yearsExperience}{' '}
                    {t.technicians.experienceSuffix}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-num tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#FFB000]" />
                    {t.technicians.profileResponseLabel}:{' '}
                    {technician.responseTimeHours}h
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#07162E] dark:bg-white/10 text-white px-3.5 py-1 text-xs font-mono-num font-bold">
                  <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
                  <span className="tabular-nums">
                    {technician.rating.toFixed(2)} / 5
                  </span>
                  <span className="text-slate-300 font-sans font-normal">
                    ({technician.reviewCount})
                  </span>
                </span>
              </div>

              <div className="space-y-1.5">
                <InteractiveHeading
                  as="h1"
                  text={fullName}
                  className="text-2xl sm:text-4xl font-bold text-[#07162E] dark:text-white leading-tight [text-wrap:balance]"
                />
                <p className="text-base sm:text-lg font-semibold text-[#07162E]/80 dark:text-[#D7FF00]">
                  {title}
                </p>
                <p className="text-sm font-medium text-[#4B5A73] dark:text-slate-300">
                  {specialization}
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#E6DEC8]/80 dark:border-white/10">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.profileBioTitle}
                </h2>
                <p className="text-sm sm:text-[15px] text-[#07162E]/85 dark:text-slate-200 leading-relaxed max-w-3xl">
                  {bio}
                </p>
              </div>
            </div>

            {/* Direct Contact & Booking Bar */}
            <div className="pt-4 border-t border-[#E6DEC8]/80 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                {technician.publicContactConsent && technician.phone && (
                  <p className="text-sm font-mono-num tabular-nums font-bold text-[#07162E] dark:text-[#D7FF00] flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#FFB000] shrink-0" />
                    <span dir="ltr">{technician.phone}</span>
                  </p>
                )}
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.privateContactNote}
                </p>
                {technician.isSampleDemo && (
                  <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                    {t.technicians.demoNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {technician.publicContactConsent && technician.phone && (
                  <a
                    href={`tel:${technician.phone.replace(/\s+/g, '')}`}
                    className="rounded-full border border-[#E6DEC8] dark:border-white/20 bg-white/85 dark:bg-white/8 hover:border-[#07162E] dark:hover:border-[#D7FF00]/60 text-[#07162E] dark:text-white px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#FFB000]" />
                    <span>{t.technicians.profileCallNow}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => onContactTechnician(technician, 'installation')}
                  className="rounded-full bg-[#07162E] text-[#D7FF00] hover:bg-[#0d2750] dark:bg-[#FFB000] dark:text-[#07162E] dark:hover:bg-[#ffc033] px-6 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors shadow-md"
                >
                  <Wrench className="h-4 w-4" />
                  <span>{t.technicians.profileBookService}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4-Column Project Statistics KPI Row */}
      <motion.section
        initial={getCardDealInitial(prefersReducedMotion)}
        animate={getCardDealAnimate(1, prefersReducedMotion, 0.04, 0.06)}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-[1.5rem] bg-[#07162E] text-white p-5 border border-[#D7FF00]/20">
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
            <span>{t.technicians.ratingLabel}</span>
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono-num tabular-nums text-[#D7FF00] mt-1">
            {technician.rating.toFixed(2)}
            <span className="text-sm text-slate-300 ms-1">/5</span>
          </p>
        </div>

        <div className="rounded-[1.5rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-5">
          <p className="text-xs text-[#4B5A73] dark:text-slate-300 flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-[#FFB000]" />
            <span>{t.technicians.projectsLabel}</span>
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white mt-1">
            {technician.completedJobs}
          </p>
        </div>

        <div className="rounded-[1.5rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-5">
          <p className="text-xs text-[#4B5A73] dark:text-slate-300 flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#FFB000]" />
            <span>{t.technicians.customersLabel}</span>
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white mt-1">
            {technician.satisfiedCustomers}
          </p>
        </div>

        <div className="rounded-[1.5rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-5">
          <p className="text-xs text-[#4B5A73] dark:text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#07162E] dark:text-[#D7FF00]" />
            <span>{t.technicians.profileWarrantyLabel}</span>
          </p>
          <p className="text-2xl sm:text-3xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-[#D7FF00] mt-1">
            {technician.warrantyYears}{' '}
            <span className="text-sm font-sans font-semibold text-[#4B5A73] dark:text-slate-300">
              {t.optimizer.yearsUnit}
            </span>
          </p>
        </div>
      </motion.section>

      {/* Academic Background, Qualifications, Specializations & Service Coverage */}
      <motion.section
        initial={getCardDealInitial(prefersReducedMotion)}
        animate={getCardDealAnimate(2, prefersReducedMotion, 0.05, 0.06)}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-7 rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-6 space-y-5">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#07162E] dark:text-white flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-[#FFB000]" />
              <span>{t.technicians.profileEducationTitle}</span>
            </h2>
            <div className="space-y-1">
              <p className="text-base font-bold text-[#07162E] dark:text-white">
                {university}
              </p>
              <p className="text-sm font-semibold text-[#07162E]/85 dark:text-[#D7FF00]">
                {degree}
              </p>
              <p className="text-sm text-[#4B5A73] dark:text-slate-300">
                {fieldOfStudy}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6DEC8]/80 dark:border-white/10 space-y-3">
            <h3 className="text-base font-bold text-[#07162E] dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-[#07162E] dark:text-[#D7FF00]" />
              <span>{t.technicians.profileCertificationsTitle}</span>
            </h3>
            <ul className="space-y-2">
              {certifications.map((cert) => (
                <li
                  key={cert}
                  className="flex items-start gap-2 text-sm text-[#07162E]/85 dark:text-slate-200"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#07162E] dark:text-[#D7FF00] shrink-0 mt-0.5" />
                  <span>{cert}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#E6DEC8]/80 dark:border-white/10 space-y-2">
            <h3 className="text-sm font-bold text-[#07162E] dark:text-white flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#FFB000]" />
              <span>{t.technicians.technologiesLabel}</span>
            </h3>
            <p className="text-sm text-[#4B5A73] dark:text-slate-300">
              {technician.technologies.join(' · ')}
            </p>
          </div>
        </div>

        {/* Specializations + Location Coverage + Available Services */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#07162E] dark:text-white">
              {t.technicians.profileSpecialtiesTitle}
            </h2>
            <p className="text-sm text-[#07162E]/85 dark:text-slate-200 leading-relaxed">
              {technician.specialties
                .map((key) => t.technicians.specialtyLabels[key])
                .join(' · ')}
            </p>

            <div className="pt-3 border-t border-[#E6DEC8]/80 dark:border-white/10 space-y-1.5">
              <h3 className="text-sm font-bold text-[#07162E] dark:text-white flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#FFB000]" />
                <span>{t.technicians.profileCoverageTitle}</span>
              </h3>
              <p className="text-sm text-[#4B5A73] dark:text-slate-300">
                {cityLabel}, {countryLabel} · {coverage.join(' · ')}
              </p>
            </div>
          </div>

          <div className="rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#07162E] dark:text-white">
              {t.technicians.profileServicesTitle}
            </h2>
            <div className="space-y-3">
              {technician.services.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl bg-white/80 dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[#07162E] dark:text-white">
                      {lang === 'ar' ? srv.titleAr : srv.titleEn}
                    </h3>
                    <p className="text-xs text-[#4B5A73] dark:text-slate-300 leading-relaxed">
                      {lang === 'ar' ? srv.detailAr : srv.detailEn}
                    </p>
                    <p className="text-[11px] font-mono-num font-semibold text-[#07162E]/75 dark:text-[#D7FF00]">
                      {lang === 'ar' ? srv.turnaroundAr : srv.turnaroundEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onContactTechnician(technician, srv.requestType)
                    }
                    className="rounded-full bg-[#07162E] text-[#D7FF00] dark:bg-[#FFB000] dark:text-[#07162E] px-3.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
                  >
                    {t.technicians.contactCta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Previous Solar Installation Projects Portfolio */}
      <motion.section
        initial={getCardDealInitial(prefersReducedMotion)}
        animate={getCardDealAnimate(3, prefersReducedMotion, 0.06, 0.06)}
        className="space-y-4"
      >
        <InteractiveHeading
          as="h2"
          text={t.technicians.profileProjectsTitle}
          className="text-xl sm:text-2xl font-bold text-[#07162E] dark:text-white"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {technician.projects.map((proj) => {
            const projTitle = lang === 'ar' ? proj.titleAr : proj.titleEn;
            const projLoc = lang === 'ar' ? proj.locationAr : proj.locationEn;
            const projSummary = lang === 'ar' ? proj.summaryAr : proj.summaryEn;

            return (
              <article
                key={proj.id}
                className="group rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 overflow-hidden shadow-[0_14px_34px_-18px_rgba(7,22,46,0.12)] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] flex flex-col"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#07162E]/10">
                  <ProjectSitePhoto
                    src={proj.imageUrl}
                    alt={projTitle}
                    title={projTitle}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#07162E]/88 via-[#07162E]/25 to-transparent"
                  />
                  <div className="absolute bottom-3.5 inset-x-4 flex items-end justify-between gap-2 text-white">
                    <div>
                      <p className="text-[11px] font-semibold text-[#D7FF00] flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#FFB000]" />
                        <span>{projLoc}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num tabular-nums">
                          {proj.year}
                        </span>
                      </p>
                      <h3 className="text-base sm:text-lg font-bold leading-snug">
                        {projTitle}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-sm text-[#4B5A73] dark:text-slate-300 leading-relaxed">
                    {projSummary}
                  </p>

                  <div className="pt-3 border-t border-[#E6DEC8]/80 dark:border-white/10 flex flex-wrap items-center gap-4 text-xs font-mono-num tabular-nums font-bold text-[#07162E] dark:text-white">
                    <span className="inline-flex items-center gap-1.5">
                      <Sun className="h-4 w-4 text-[#FFB000]" />
                      {proj.capacityKw.toFixed(1)}{' '}
                      {t.technicians.profileCapacityUnit}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#07162E] dark:text-[#D7FF00]">
                      <BatteryCharging className="h-4 w-4 text-[#FFB000]" />
                      {proj.storageKwh.toFixed(1)}{' '}
                      {t.technicians.profileStorageUnit}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </motion.section>

      {/* Customer Reviews & Rating Breakdown */}
      <motion.section
        initial={getCardDealInitial(prefersReducedMotion)}
        animate={getCardDealAnimate(4, prefersReducedMotion, 0.07, 0.06)}
        className="rounded-[2rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Rating Breakdown Column */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xl font-bold text-[#07162E] dark:text-white">
              {t.technicians.profileBreakdownTitle}
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-[#D7FF00]">
                {technician.rating.toFixed(2)}
              </span>
              <span className="text-sm text-[#4B5A73] dark:text-slate-300">
                / 5 · {technician.reviewCount} {t.technicians.reviewsLabel}
              </span>
            </div>

            <div className="space-y-2 pt-2">
              {technician.ratingBreakdown.map((row) => {
                const pct = Math.round((row.count / totalBreakdownVotes) * 100);
                return (
                  <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-mono-num tabular-nums font-bold text-[#07162E] dark:text-white flex items-center gap-0.5">
                      {row.stars}
                      <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#E6DEC8]/70 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#07162E] dark:bg-[#D7FF00]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-end font-mono-num tabular-nums text-[#4B5A73] dark:text-slate-300">
                      {row.count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Individual Verified Customer Reviews */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-lg font-bold text-[#07162E] dark:text-white">
              {t.technicians.profileReviewsTitle}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {technician.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-white/85 dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#07162E] dark:text-white">
                      {rev.authorName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-[#07162E] dark:text-[#D7FF00]">
                      <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                    {lang === 'ar' ? rev.projectTypeAr : rev.projectTypeEn} ·{' '}
                    <span className="font-mono-num tabular-nums">{rev.date}</span>
                    {rev.verifiedCustomer && (
                      <>
                        {' · '}
                        <span className="font-semibold text-[#07162E] dark:text-[#D7FF00]">
                          {t.technicians.verifiedCustomerLabel}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="text-xs sm:text-sm text-[#07162E]/85 dark:text-slate-200 leading-relaxed">
                    {lang === 'ar' ? rev.commentAr : rev.commentEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
}
