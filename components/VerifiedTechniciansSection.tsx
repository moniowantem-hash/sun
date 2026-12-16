'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  GraduationCap,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { Language, TechnicianProfile } from '@/lib/types';
import { Translations } from '@/lib/i18n';
import InteractiveHeading from './InteractiveHeading';

interface VerifiedTechniciansSectionProps {
  lang: Language;
  t: Translations;
  technicians: TechnicianProfile[];
  onExploreAll: () => void;
  onViewProfile: (technicianId: string) => void;
  onContactTechnician: (tech: TechnicianProfile) => void;
}

export function TechnicianPortraitImage({
  src,
  alt,
  name,
  sizes,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  name: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .replace(/^(Eng\.|م\.)\s*/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (failed || !src) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#07162E] via-[#0d2240] to-[#132f57] text-[#D4F128] ${className}`}
      >
        <UserCheck className="h-7 w-7 opacity-80 mb-1.5" />
        <span className="text-lg font-bold tracking-tight">{initials || 'SC'}</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}

interface ScrollTechnicianCardRowProps {
  tech: TechnicianProfile;
  index: number;
  lang: Language;
  t: Translations;
  enableScrollShift: boolean;
  prefersReducedMotion: boolean | null;
  onViewProfile: (technicianId: string) => void;
  onContactTechnician: (tech: TechnicianProfile) => void;
}

function ScrollTechnicianCardRow({
  tech,
  index,
  lang,
  t,
  enableScrollShift,
  prefersReducedMotion,
  onViewProfile,
  onContactTechnician,
}: ScrollTechnicianCardRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  // Alternating 2D scroll-linked horizontal shift:
  // Card 1 (index 0) moves left -> right as user scrolls down
  // Card 2 (index 1) moves right -> left as user scrolls down
  // Card 3 (index 2) moves left -> right, etc.
  const movesRight = index % 2 === 0;
  const travelPx = 42;
  const rawX = useTransform(
    smoothProgress,
    [0, 0.5, 1],
    movesRight ? [-travelPx, 0, travelPx] : [travelPx, 0, -travelPx]
  );
  const rawY = useTransform(
    smoothProgress,
    [0, 0.32, 0.68, 1],
    [16 + Math.min(index, 3) * 4, 0, 0, -6]
  );
  const rawOpacity = useTransform(
    smoothProgress,
    [0, 0.2, 0.82, 1],
    [0.32, 1, 1, 0.9]
  );
  const rawScale = useTransform(
    smoothProgress,
    [0, 0.28, 0.72, 1],
    [0.984, 1, 1, 0.992]
  );

  const fullName = lang === 'ar' ? tech.nameAr : tech.nameEn;
  const title = lang === 'ar' ? tech.titleAr : tech.titleEn;
  const cityLabel = lang === 'ar' ? tech.cityAr : tech.city;
  const countryLabel = lang === 'ar' ? tech.countryAr : tech.countryEn;
  const university = lang === 'ar' ? tech.universityAr : tech.universityEn;
  const degree = lang === 'ar' ? tech.degreeAr : tech.degreeEn;
  const fieldOfStudy = lang === 'ar' ? tech.fieldOfStudyAr : tech.fieldOfStudyEn;
  const specialization =
    lang === 'ar' ? tech.specializationAr : tech.specializationEn;
  const certifications =
    lang === 'ar' ? tech.certificationsAr : tech.certificationsEn;

  const animatedStyle =
    prefersReducedMotion || !enableScrollShift
      ? undefined
      : {
          x: rawX,
          y: rawY,
          opacity: rawOpacity,
          scale: rawScale,
        };

  return (
    <div ref={rowRef} className="relative py-1">
      <motion.article
        style={animatedStyle}
        className="tech-showcase-card group relative rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 shadow-[0_14px_34px_-18px_rgba(7,22,46,0.14)] dark:shadow-[0_20px_44px_-18px_rgba(0,0,0,0.65)] p-5 sm:p-6 will-change-transform"
      >
        <div className="flex flex-col md:flex-row md:items-stretch gap-5 lg:gap-6">
          {/* Column 1: Portrait & Verified Identity */}
          <div className="flex sm:flex-row md:flex-col items-center sm:items-stretch md:w-44 lg:w-48 shrink-0 gap-4 md:gap-3">
            <button
              type="button"
              onClick={() => onViewProfile(tech.id)}
              aria-label={fullName}
              className="relative h-36 w-32 sm:h-44 sm:w-36 md:h-52 md:w-full rounded-[1.25rem] overflow-hidden border border-[#E6DEC8] dark:border-white/15 bg-[#07162E]/10 shrink-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F128]"
            >
              <TechnicianPortraitImage
                src={tech.portraitUrl}
                alt={`${fullName} — ${title}`}
                name={fullName}
                sizes="(max-width: 768px) 160px, 210px"
                className="tech-showcase-portrait transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#07162E]/65 via-transparent to-transparent"
              />
              {tech.verified && (
                <span className="absolute bottom-2.5 start-2.5 inline-flex items-center gap-1 rounded-full bg-[#07162E]/88 backdrop-blur-md text-[#D7FF00] px-2.5 py-0.5 text-[11px] font-bold border border-[#D7FF00]/30">
                  <ShieldCheck className="h-3 w-3 shrink-0" />
                  <span>{t.technicians.verifiedBadge}</span>
                </span>
              )}
            </button>

            <div className="flex-1 md:hidden space-y-1.5 min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#4B5A73] dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                <span className="truncate">
                  {cityLabel}, {countryLabel}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#07162E] dark:text-white leading-snug">
                {fullName}
              </h3>
              <p className="text-xs font-semibold text-[#07162E]/75 dark:text-[#D7FF00]/90 leading-snug">
                {title}
              </p>
              <p className="text-xs font-mono-num text-[#4B5A73] dark:text-slate-300">
                {tech.yearsExperience} {t.technicians.experienceSuffix}
              </p>
            </div>
          </div>

          {/* Column 2: Engineering Identity & Academic Credentials */}
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {/* Top Identity Row (Desktop) */}
              <div className="hidden md:flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewProfile(tech.id)}
                      className="text-start focus-visible:outline-none focus-visible:underline"
                    >
                      <h3 className="text-xl font-bold text-[#07162E] dark:text-white group-hover:text-[#0b2a54] dark:group-hover:text-[#D7FF00] transition-colors leading-tight">
                        {fullName}
                      </h3>
                    </button>
                    <span className="text-xs font-semibold text-[#4B5A73] dark:text-slate-300">
                      · {title}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4B5A73] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 font-medium text-[#07162E] dark:text-slate-200">
                      <MapPin className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                      {cityLabel}, {countryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-num tabular-nums">
                      <Briefcase className="h-3.5 w-3.5 text-[#07162E]/60 dark:text-[#D7FF00]/80 shrink-0" />
                      {tech.yearsExperience} {t.technicians.experienceSuffix}
                    </span>
                  </div>
                </div>

                {/* Rating Summary */}
                <div className="flex items-center gap-1.5 rounded-full bg-[#07162E] dark:bg-white/10 text-white px-3 py-1.5 text-xs font-mono-num font-bold shrink-0">
                  <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
                  <span className="tabular-nums">{tech.rating.toFixed(2)}</span>
                  <span className="text-white/60">/5</span>
                  <span className="text-[11px] font-sans font-medium text-slate-300 ms-1">
                    ({tech.reviewCount})
                  </span>
                </div>
              </div>

              {/* Main Engineering Specialization */}
              <p className="text-sm font-semibold text-[#07162E]/90 dark:text-slate-100 leading-relaxed">
                {specialization}
              </p>

              {/* Academic Background & University */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#E6DEC8]/80 dark:border-white/10">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-semibold text-[#4B5A73] dark:text-slate-400 flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                    <span>{t.technicians.universityLabel}</span>
                  </p>
                  <p className="text-xs font-bold text-[#07162E] dark:text-white leading-snug">
                    {university}
                  </p>
                  <p className="text-xs text-[#4B5A73] dark:text-slate-300 leading-snug">
                    {degree}
                  </p>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <p className="text-[11px] font-semibold text-[#4B5A73] dark:text-slate-400 flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-[#07162E] dark:text-[#D7FF00] shrink-0" />
                    <span>{t.technicians.qualificationLabel}</span>
                  </p>
                  <p className="text-xs font-medium text-[#07162E]/85 dark:text-slate-200 leading-snug">
                    {fieldOfStudy}
                  </p>
                  <p className="text-[11px] text-[#4B5A73] dark:text-slate-300 leading-snug">
                    {certifications[0]}
                  </p>
                </div>
              </div>

              {/* Hover-Revealed Extended Credentials & Solar Technologies */}
              <div className="tech-hover-reveal">
                <div className="tech-hover-reveal-inner">
                  <div className="pt-2.5 mt-1 border-t border-dashed border-[#E6DEC8] dark:border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-start gap-1.5 text-[#07162E]/85 dark:text-slate-200 min-w-0">
                      <Cpu className="h-3.5 w-3.5 text-[#FFB000] shrink-0 mt-0.5" />
                      <span className="leading-snug">
                        <strong className="font-semibold text-[#07162E] dark:text-[#D7FF00]">
                          {t.technicians.technologiesLabel}:
                        </strong>{' '}
                        {tech.technologies.join(' · ')}
                      </span>
                    </div>
                    {certifications[1] && (
                      <div className="flex items-center gap-1 text-[11px] text-[#4B5A73] dark:text-slate-300 shrink-0">
                        <CheckCircle2 className="h-3 w-3 text-[#07162E] dark:text-[#D7FF00] shrink-0" />
                        <span className="truncate max-w-[260px]">{certifications[1]}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Reputation & Performance Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#E6DEC8]/80 dark:border-white/10">
              <div>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.projectsLabel}
                </p>
                <p className="text-sm sm:text-base font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white">
                  {tech.completedJobs}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.customersLabel}
                </p>
                <p className="text-sm sm:text-base font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-[#FFB000]" />
                  {tech.satisfiedCustomers}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.reviewsLabel}
                </p>
                <p className="text-sm sm:text-base font-bold font-mono-num tabular-nums text-[#07162E] dark:text-[#D7FF00]">
                  {tech.reviewCount}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
                  {t.technicians.ratingLabel}
                </p>
                <p className="text-sm sm:text-base font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-[#FFB000] text-[#FFB000]" />
                  {tech.rating.toFixed(1)}/5
                </p>
              </div>
            </div>
          </div>

          {/* Column 3: Consented Contact & Action Controls */}
          <div className="md:w-56 lg:w-60 shrink-0 pt-3 md:pt-0 md:ps-5 border-t md:border-t-0 md:border-s border-[#E6DEC8]/85 dark:border-white/12 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              {tech.publicContactConsent && tech.phone && (
                <div className="space-y-0.5">
                  <p className="text-[11px] font-semibold text-[#4B5A73] dark:text-slate-400">
                    {t.technicians.phoneLabel}
                  </p>
                  <a
                    href={`tel:${tech.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono-num tabular-nums font-bold text-[#07162E] dark:text-[#D7FF00] hover:underline"
                    dir="ltr"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                    <span>{tech.phone}</span>
                  </a>
                </div>
              )}

              <p className="text-[11px] text-[#4B5A73] dark:text-slate-400 leading-snug">
                {tech.technologies.slice(0, 3).join(' · ')}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onViewProfile(tech.id)}
                className="tech-cta-primary w-full rounded-full bg-[#07162E] text-[#D7FF00] hover:bg-[#0d2750] dark:bg-[#D7FF00] dark:text-[#07162E] dark:hover:bg-[#e5ff57] px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300 shadow-sm"
              >
                <span>{t.technicians.viewProfileCta}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onContactTechnician(tech)}
                className="tech-cta-secondary w-full rounded-full border border-[#E6DEC8] dark:border-white/20 bg-white/80 dark:bg-white/8 hover:border-[#07162E] dark:hover:border-[#D7FF00]/60 text-[#07162E] dark:text-white px-4 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300"
              >
                <Phone className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                <span>{t.technicians.contactCta}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function VerifiedTechniciansSection({
  lang,
  t,
  technicians,
  onExploreAll,
  onViewProfile,
  onContactTechnician,
}: VerifiedTechniciansSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [enableScrollShift, setEnableScrollShift] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setEnableScrollShift(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const showcaseTechs = technicians.slice(0, 4);

  return (
    <section
      id="verified-solar-technicians"
      className="relative overflow-x-clip space-y-5 py-2"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <InteractiveHeading
            as="h2"
            text={t.technicians.sectionTitle}
            className="text-xl sm:text-2xl font-bold text-[#07162E] dark:text-white [text-wrap:balance]"
          />
          <p className="text-xs sm:text-sm text-[#071E3D]/75 dark:text-slate-300 leading-relaxed">
            {t.technicians.sectionSubtitle}
          </p>
          <p className="text-[11px] text-[#4B5A73] dark:text-slate-400">
            {t.technicians.demoNote}
          </p>
        </div>

        <button
          type="button"
          onClick={onExploreAll}
          className="group rounded-full bg-[#07162E] text-[#D7FF00] hover:bg-[#0d2750] dark:bg-[#FFB000] dark:text-[#07162E] dark:hover:bg-[#ffc033] px-5 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto transition-all duration-300 shadow-md shadow-[#07162E]/15 dark:shadow-[#FFB000]/20"
        >
          <span>{t.technicians.exploreAllCta}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </button>
      </div>

      {/* Alternating Scroll-Driven Horizontal 2D Profile Cards */}
      <div className="space-y-5 px-0 md:px-6">
        {showcaseTechs.map((tech, idx) => (
          <ScrollTechnicianCardRow
            key={tech.id}
            tech={tech}
            index={idx}
            lang={lang}
            t={t}
            enableScrollShift={enableScrollShift}
            prefersReducedMotion={prefersReducedMotion}
            onViewProfile={onViewProfile}
            onContactTechnician={onContactTechnician}
          />
        ))}
      </div>
    </section>
  );
}
