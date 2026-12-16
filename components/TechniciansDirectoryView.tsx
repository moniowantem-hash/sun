'use client';

import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  Globe,
  GraduationCap,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  Language,
  TechnicianProfile,
  TechnicianSpecialtyCategory,
} from '@/lib/types';
import { Translations } from '@/lib/i18n';
import {
  getCardDealAnimate,
  getCardDealInitial,
  STUDIO_EASE_OUT,
} from '@/lib/studio-motion';
import InteractiveHeading from './InteractiveHeading';
import { TechnicianPortraitImage } from './VerifiedTechniciansSection';
import MarketplaceFilterDropdown, {
  MarketplaceDropdownOption,
} from './MarketplaceFilterDropdown';
import BackToMarketplaceButton from './BackToMarketplaceButton';

type SortOption = 'rating' | 'experience' | 'projects' | 'recent';

interface TechniciansDirectoryViewProps {
  lang: Language;
  t: Translations;
  technicians: TechnicianProfile[];
  onBackToMarketplace: () => void;
  onViewProfile: (technicianId: string) => void;
  onContactTechnician: (tech: TechnicianProfile) => void;
}

const SPECIALTY_ORDER: TechnicianSpecialtyCategory[] = [
  'pv_installation',
  'electrical_engineering',
  'system_design',
  'hybrid_inverters',
  'battery_bms',
  'maintenance_troubleshooting',
  'off_grid',
  'commercial_solar',
];

export default function TechniciansDirectoryView({
  lang,
  t,
  technicians,
  onBackToMarketplace,
  onViewProfile,
  onContactTechnician,
}: TechniciansDirectoryViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<
    'all' | TechnicianSpecialtyCategory
  >('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [openDropdown, setOpenDropdown] = useState<'location' | 'sort' | null>(
    null
  );

  const locations = useMemo(() => {
    const map = new Map<string, string>();
    for (const tech of technicians) {
      const key = `${tech.city}|${tech.countryEn}`;
      const label =
        lang === 'ar'
          ? `${tech.cityAr}، ${tech.countryAr}`
          : `${tech.city}, ${tech.countryEn}`;
      map.set(key, label);
    }
    return Array.from(map.entries());
  }, [technicians, lang]);

  const locationOptions = useMemo<MarketplaceDropdownOption<string>[]>(
    () => [
      {
        value: 'all',
        label: t.technicians.allLocations,
        icon: Globe,
      },
      ...locations.map(([key, label]) => ({
        value: key,
        label,
        icon: MapPin,
      })),
    ],
    [locations, t.technicians.allLocations]
  );

  const sortOptions = useMemo<MarketplaceDropdownOption<SortOption>[]>(
    () => [
      {
        value: 'rating',
        label: t.technicians.sortHighestRated,
        icon: Star,
      },
      {
        value: 'experience',
        label: t.technicians.sortMostExperienced,
        icon: Award,
      },
      {
        value: 'projects',
        label: t.technicians.sortMostProjects,
        icon: Briefcase,
      },
      {
        value: 'recent',
        label: t.technicians.sortRecentlyJoined,
        icon: Clock,
      },
    ],
    [
      t.technicians.sortHighestRated,
      t.technicians.sortMostExperienced,
      t.technicians.sortMostProjects,
      t.technicians.sortRecentlyJoined,
    ]
  );

  const filteredTechnicians = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = technicians.filter((tech) => {
      if (
        selectedSpecialty !== 'all' &&
        !tech.specialties.includes(selectedSpecialty)
      ) {
        return false;
      }

      if (
        selectedLocation !== 'all' &&
        `${tech.city}|${tech.countryEn}` !== selectedLocation
      ) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        tech.nameEn,
        tech.nameAr,
        tech.titleEn,
        tech.titleAr,
        tech.city,
        tech.cityAr,
        tech.countryEn,
        tech.countryAr,
        tech.specializationEn,
        tech.specializationAr,
        tech.universityEn,
        tech.universityAr,
        tech.degreeEn,
        tech.degreeAr,
        tech.fieldOfStudyEn,
        tech.fieldOfStudyAr,
        ...tech.technologies,
        ...tech.certificationsEn,
        ...tech.certificationsAr,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'experience':
          return b.yearsExperience - a.yearsExperience || b.rating - a.rating;
        case 'projects':
          return b.completedJobs - a.completedJobs || b.rating - a.rating;
        case 'recent':
          return (
            new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime() ||
            b.rating - a.rating
          );
        case 'rating':
        default:
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
    });
  }, [technicians, searchQuery, selectedSpecialty, selectedLocation, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedSpecialty !== 'all' ||
    selectedLocation !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedSpecialty('all');
    setSelectedLocation('all');
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: STUDIO_EASE_OUT }}
      className="space-y-8"
    >
      {/* Top Directory Header */}
      <div className="space-y-4">
        <BackToMarketplaceButton
          label={t.technicians.backToMarketplace}
          onClick={onBackToMarketplace}
        />

        <div className="rounded-[2rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-6 sm:p-8 shadow-[0_18px_42px_-20px_rgba(7,22,46,0.16)] dark:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.68)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <InteractiveHeading
                as="h1"
                text={t.technicians.directoryTitle}
                className="text-2xl sm:text-4xl font-bold text-[#07162E] dark:text-white leading-tight [text-wrap:balance]"
              />
              <p className="text-sm sm:text-base text-[#4B5A73] dark:text-slate-300 leading-relaxed">
                {t.technicians.directorySubtitle}
              </p>
              <p className="text-xs text-[#4B5A73] dark:text-slate-400">
                {t.technicians.demoNote}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="rounded-2xl bg-white/80 dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-[#D7FF00]">
                  {technicians.length}
                </p>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-300">
                  {t.technicians.verifiedBadge}
                </p>
              </div>
              <div className="rounded-2xl bg-white/80 dark:bg-white/6 border border-[#E6DEC8] dark:border-white/10 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white">
                  {technicians.reduce((sum, item) => sum + item.completedJobs, 0)}
                </p>
                <p className="text-[11px] text-[#4B5A73] dark:text-slate-300">
                  {t.technicians.projectsLabel}
                </p>
              </div>
              <div className="rounded-2xl bg-[#07162E] dark:bg-white/10 text-white border border-[#07162E] dark:border-[#D7FF00]/25 px-4 py-3 text-center">
                <p className="text-xl sm:text-2xl font-bold font-mono-num tabular-nums text-[#D7FF00]">
                  8
                </p>
                <p className="text-[11px] text-slate-300">
                  {t.technicians.profileSpecialtiesTitle.split(' ')[0]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Specialty Filters & Sort Controls */}
      <section className="liquid-glass rounded-[1.85rem] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="lg:col-span-6 relative">
            <Search className="h-4 w-4 text-[#4B5A73] dark:text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.technicians.searchPlaceholder}
              aria-label={t.technicians.searchPlaceholder}
              className="w-full rounded-full bg-white/90 dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/15 ps-11 pe-10 py-2.5 text-sm text-[#07162E] dark:text-white placeholder:text-[#4B5A73]/70 dark:placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F128]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t.global.searchClear}
                className="suncell-close-btn absolute top-1/2 -translate-y-1/2 end-2.5 h-7 w-7 rounded-full flex items-center justify-center"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Location Filter */}
          <div className="lg:col-span-3">
            <MarketplaceFilterDropdown<string>
              open={openDropdown === 'location'}
              onOpenChange={(next) =>
                setOpenDropdown(next ? 'location' : null)
              }
              value={selectedLocation}
              options={locationOptions}
              onChange={setSelectedLocation}
              ariaLabel={t.technicians.allLocations}
              lang={lang}
              triggerIcon={MapPin}
              menuMinWidth={240}
              fullWidth
              size="md"
            />
          </div>

          {/* Sorting Dropdown */}
          <div className="lg:col-span-3">
            <MarketplaceFilterDropdown<SortOption>
              open={openDropdown === 'sort'}
              onOpenChange={(next) => setOpenDropdown(next ? 'sort' : null)}
              value={sortBy}
              options={sortOptions}
              onChange={setSortBy}
              ariaLabel={t.technicians.sortLabel}
              lang={lang}
              triggerIcon={SlidersHorizontal}
              menuMinWidth={228}
              fullWidth
              size="md"
            />
          </div>
        </div>

        {/* 8 Specialty Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedSpecialty('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              selectedSpecialty === 'all'
                ? 'bg-[#07162E] text-[#D7FF00] dark:bg-[#FFB000] dark:text-[#07162E]'
                : 'bg-white/80 dark:bg-white/8 border border-[#E6DEC8] dark:border-white/12 text-[#07162E] dark:text-slate-200 hover:border-[#07162E]/40 dark:hover:border-[#D7FF00]/40'
            }`}
          >
            {t.technicians.allSpecialties}
          </button>

          {SPECIALTY_ORDER.map((specKey) => {
            const active = selectedSpecialty === specKey;
            return (
              <button
                key={specKey}
                type="button"
                onClick={() =>
                  setSelectedSpecialty((prev) =>
                    prev === specKey ? 'all' : specKey
                  )
                }
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#07162E] text-[#D7FF00] dark:bg-[#FFB000] dark:text-[#07162E]'
                    : 'bg-white/80 dark:bg-white/8 border border-[#E6DEC8] dark:border-white/12 text-[#07162E]/85 dark:text-slate-200 hover:border-[#07162E]/40 dark:hover:border-[#D7FF00]/40'
                }`}
              >
                {t.technicians.specialtyLabels[specKey]}
              </button>
            );
          })}
        </div>

        {/* Active Count + Reset */}
        <div className="flex items-center justify-between gap-3 pt-1 border-t border-[#E6DEC8]/70 dark:border-white/10 text-xs text-[#4B5A73] dark:text-slate-300">
          <span className="font-mono-num tabular-nums font-semibold">
            {filteredTechnicians.length} {t.technicians.showingCount}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 font-bold text-[#07162E] dark:text-[#D7FF00] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.technicians.resetFilters}</span>
            </button>
          )}
        </div>
      </section>

      {/* Responsive Technician Profile Card Grid */}
      {filteredTechnicians.length === 0 ? (
        <div className="rounded-[2rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-[#07162E] dark:text-white">
            {t.technicians.noResultsTitle}
          </h2>
          <p className="text-sm text-[#4B5A73] dark:text-slate-300 max-w-md mx-auto">
            {t.technicians.noResultsDesc}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-full bg-[#07162E] text-[#D7FF00] dark:bg-[#FFB000] dark:text-[#07162E] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.technicians.resetFilters}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTechnicians.map((tech, idx) => {
            const fullName = lang === 'ar' ? tech.nameAr : tech.nameEn;
            const title = lang === 'ar' ? tech.titleAr : tech.titleEn;
            const cityLabel = lang === 'ar' ? tech.cityAr : tech.city;
            const countryLabel = lang === 'ar' ? tech.countryAr : tech.countryEn;
            const university =
              lang === 'ar' ? tech.universityAr : tech.universityEn;
            const degree = lang === 'ar' ? tech.degreeAr : tech.degreeEn;
            const specialization =
              lang === 'ar' ? tech.specializationAr : tech.specializationEn;
            const certs =
              lang === 'ar' ? tech.certificationsAr : tech.certificationsEn;

            return (
              <motion.article
                key={tech.id}
                initial={getCardDealInitial(prefersReducedMotion)}
                animate={getCardDealAnimate(idx, prefersReducedMotion, 0.04, 0.055)}
                onClick={(e) => {
                  const target = e.target as HTMLElement | null;
                  if (target?.closest('button, a')) return;
                  onViewProfile(tech.id);
                }}
                className="tech-showcase-card group cursor-pointer rounded-[1.85rem] bg-[#FBF7EF] dark:bg-[#07162E] border border-[#E6DEC8] dark:border-white/14 shadow-[0_14px_34px_-18px_rgba(7,22,46,0.14)] dark:shadow-[0_20px_44px_-18px_rgba(0,0,0,0.68)] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Portrait Header */}
                  <button
                    type="button"
                    onClick={() => onViewProfile(tech.id)}
                    className="relative h-60 w-full block text-start overflow-hidden bg-[#07162E]/10"
                  >
                    <TechnicianPortraitImage
                      src={tech.portraitUrl}
                      alt={`${fullName} — ${title}`}
                      name={fullName}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="tech-showcase-portrait transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#07162E]/92 via-[#07162E]/28 to-transparent"
                    />

                    <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                      {tech.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#07162E]/82 backdrop-blur-md text-[#D7FF00] px-2.5 py-0.5 text-[11px] font-bold border border-[#D7FF00]/30">
                          <ShieldCheck className="h-3 w-3 shrink-0" />
                          <span>{t.technicians.verifiedBadge}</span>
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-full bg-[#07162E]/82 backdrop-blur-md text-white px-2.5 py-0.5 text-xs font-mono-num font-bold border border-white/15">
                        <Star className="h-3 w-3 fill-[#FFB000] text-[#FFB000]" />
                        <span className="tabular-nums">
                          {tech.rating.toFixed(2)}
                        </span>
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 inset-x-4 space-y-0.5">
                      <h2 className="text-lg font-bold text-white leading-tight truncate">
                        {fullName}
                      </h2>
                      <p className="text-xs font-semibold text-[#D7FF00] truncate">
                        {title}
                      </p>
                      <p className="text-[11px] text-slate-200 flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-[#FFB000] shrink-0" />
                        <span>
                          {cityLabel}, {countryLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num tabular-nums">
                          {tech.yearsExperience} {t.technicians.experienceSuffix}
                        </span>
                      </p>
                    </div>
                  </button>

                  {/* Body Details */}
                  <div className="p-5 space-y-3.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#07162E] dark:text-slate-100 leading-relaxed line-clamp-2">
                      {specialization}
                    </p>

                    <div className="space-y-1.5 pt-2 border-t border-[#E6DEC8]/80 dark:border-white/10 text-xs">
                      <div className="flex items-start gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-[#FFB000] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="font-bold text-[#07162E] dark:text-white leading-snug">
                            {university}
                          </p>
                          <p className="text-[#4B5A73] dark:text-slate-300 leading-snug">
                            {degree}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-1.5">
                        <Award className="h-3.5 w-3.5 text-[#07162E] dark:text-[#D7FF00] shrink-0 mt-0.5" />
                        <p className="text-[#4B5A73] dark:text-slate-300 leading-snug">
                          {certs[0]}
                        </p>
                      </div>
                    </div>

                    {/* Hover Reveal: Tech Stack & Secondary Certification */}
                    <div className="tech-hover-reveal">
                      <div className="tech-hover-reveal-inner">
                        <div className="pt-2 border-t border-dashed border-[#E6DEC8] dark:border-white/12 space-y-1 text-xs">
                          <p className="flex items-start gap-1.5 text-[#07162E]/85 dark:text-slate-200">
                            <Cpu className="h-3.5 w-3.5 text-[#FFB000] shrink-0 mt-0.5" />
                            <span>{tech.technologies.join(' · ')}</span>
                          </p>
                          {certs[1] && (
                            <p className="flex items-start gap-1.5 text-[11px] text-[#4B5A73] dark:text-slate-300">
                              <CheckCircle2 className="h-3 w-3 text-[#07162E] dark:text-[#D7FF00] shrink-0 mt-0.5" />
                              <span>{certs[1]}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Performance Numbers */}
                    <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#E6DEC8]/80 dark:border-white/10 text-center">
                      <div>
                        <p className="text-sm font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white inline-flex items-center gap-1">
                          <Briefcase className="h-3 w-3 text-[#FFB000]" />
                          {tech.completedJobs}
                        </p>
                        <p className="text-[10px] text-[#4B5A73] dark:text-slate-400">
                          {t.technicians.projectsLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold font-mono-num tabular-nums text-[#07162E] dark:text-white inline-flex items-center gap-1">
                          <Users className="h-3 w-3 text-[#FFB000]" />
                          {tech.satisfiedCustomers}
                        </p>
                        <p className="text-[10px] text-[#4B5A73] dark:text-slate-400">
                          {t.technicians.customersLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-bold font-mono-num tabular-nums text-[#07162E] dark:text-[#D7FF00]">
                          {tech.reviewCount}
                        </p>
                        <p className="text-[10px] text-[#4B5A73] dark:text-slate-400">
                          {t.technicians.reviewsLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Contact & Actions */}
                <div className="px-5 pb-5 pt-3 border-t border-[#E6DEC8]/80 dark:border-white/10 space-y-2.5">
                  {tech.publicContactConsent && tech.phone && (
                    <a
                      href={`tel:${tech.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 text-xs font-mono-num tabular-nums font-bold text-[#07162E] dark:text-[#D7FF00] hover:underline"
                      dir="ltr"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                      <span>{tech.phone}</span>
                    </a>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewProfile(tech.id)}
                      className="tech-cta-primary flex-1 rounded-full bg-[#07162E] text-[#D7FF00] hover:bg-[#0d2750] dark:bg-[#D7FF00] dark:text-[#07162E] dark:hover:bg-[#e5ff57] px-3.5 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300"
                    >
                      <span>{t.technicians.viewProfileCta}</span>
                      <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onContactTechnician(tech)}
                      className="tech-cta-secondary rounded-full border border-[#E6DEC8] dark:border-white/20 bg-white/80 dark:bg-white/8 hover:border-[#07162E] dark:hover:border-[#D7FF00]/60 text-[#07162E] dark:text-white px-3.5 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-300"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#FFB000] shrink-0" />
                      <span>{t.technicians.contactCta}</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
