"use client";

import dynamic from "next/dynamic";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "@/src/components/shared/Img";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  MapPin, 
  Car, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Tv, 
  Map, 
  AlertTriangle,
  Info,
  Calendar
} from "lucide-react";
const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });
import type { TempleCardDetails, TemplesCopy } from "./content";
import { fillVars } from "@/src/components/templates/copy";

// Card photos, card details and every label come from the server (./content.ts and
// the site_temple_cards dataset, editable through the CMS) as props.

// ==========================================
// DYNAMIC SVG ICONS FOR DEITIES/CATEGORIES
// ==========================================
const ShivaIcon = () => (
  <svg className="w-12 h-12 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Trishul (Trident) */}
    <path d="M12 3v18M8 6c2 1 6 1 8 0M7 8c2 2 8 2 10 0M10 3s.5 2 2 2 2-2 2-2M9 13.5h6" strokeLinecap="round" />
    <circle cx="12" cy="11" r="1.5" className="fill-blue-500" />
    {/* Damru shape */}
    <path d="M10 12c0 2 4 1.5 4 3.5s-4 1.5-4 3.5M14 12c0 2-4 1.5-4 3.5s4 1.5 4 3.5" />
    <path d="M8 21h8" strokeLinecap="round" />
  </svg>
);

const KrishnaIcon = () => (
  <svg className="w-12 h-12 text-teal-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Flute (Bansuri) */}
    <path d="M4 18L18 4" strokeLinecap="round" strokeWidth="2" />
    {/* Finger holes */}
    <circle cx="7" cy="15" r="0.5" className="fill-teal-500" />
    <circle cx="9.5" cy="12.5" r="0.5" className="fill-teal-500" />
    <circle cx="12" cy="10" r="0.5" className="fill-teal-500" />
    <circle cx="14.5" cy="7.5" r="0.5" className="fill-teal-500" />
    {/* Peacock Feather (Mor Pankh) outline */}
    <path d="M14 6c1-3 5-4 6-1s-3 5-6 4c-1 0-2-1-2-2z" strokeLinecap="round" />
    <path d="M16 6.5c.5-1 2-1.5 2-.5s-1 1.5-2 1" strokeLinecap="round" className="fill-amber-400" />
    {/* Hanging tassels */}
    <path d="M4 18c-1 0-2 .5-2 1.5s1 1 2 .5M5 19c-.5.5-.5 1.5.5 1.5s1-.5 1-1.5" strokeLinecap="round" />
  </svg>
);

const ShaktiIcon = () => (
  <svg className="w-12 h-12 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Sacred Flame (Jyot) / Lotus */}
    <path d="M12 2C9 7 7 9 7 13a5 5 0 0 0 10 0c0-4-2-6-5-11z" fill="url(#flame-grad)" stroke="none" />
    <path d="M12 4c-2 3-3 4.5-3 7a3 3 0 0 0 6 0c0-2.5-1-4-3-7z" fill="#ff8f4d" stroke="none" />
    {/* Base Lotus petals */}
    <path d="M4 18c3-1 5 1 8 0s5-1 8 0M3 20c4-1.5 6 1.5 9 0s5-1.5 9 0" strokeLinecap="round" />
    <defs>
      <linearGradient id="flame-grad" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#DC2626" />
        <stop offset="50%" stopColor="#ff5b00" />
        <stop offset="100%" stopColor="#ff8f4d" />
      </linearGradient>
    </defs>
  </svg>
);

const SaintIcon = () => (
  <svg className="w-12 h-12 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Holy footprints (Paduka) inside circle */}
    <circle cx="12" cy="12" r="9" strokeDasharray="3 3" />
    {/* Left Foot */}
    <path d="M9.5 11c-.5 0-1 1-1 2s.5 2 1 2c.7 0 1-1 1-2s-.3-2-1-2z" className="fill-amber-600/10" />
    <circle cx="9" cy="9.5" r="0.8" className="fill-amber-600" />
    <circle cx="10" cy="9.5" r="0.6" className="fill-amber-600" />
    <circle cx="8" cy="10.2" r="0.5" className="fill-amber-600" />
    <circle cx="7.2" cy="11.2" r="0.4" className="fill-amber-600" />
    {/* Right Foot */}
    <path d="M14.5 11c-.7 0-1 1-1 2s.3 2 1 2c.5 0 1-1 1-2s-.5-2-1-2z" className="fill-amber-600/10" />
    <circle cx="14" cy="9.5" r="0.8" className="fill-amber-600" />
    <circle cx="13" cy="9.5" r="0.6" className="fill-amber-600" />
    <circle cx="15" cy="10.2" r="0.5" className="fill-amber-600" />
    <circle cx="15.8" cy="11.2" r="0.4" className="fill-amber-600" />
    {/* Lotus seat */}
    <path d="M7 17.5c2 1 8 1 10 0" strokeLinecap="round" />
  </svg>
);

const MonumentIcon = () => (
  <svg className="w-12 h-12 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Gopuram / Spire outline */}
    <path d="M12 2l-3 4h6l-3-4zM8 7l-2 5h12l-2-5H8zM5 13l-1.5 6h17l-1.5-6H5zM2 21h20" strokeLinecap="round" strokeLinejoin="round" />
    {/* Kalash / Spire tip */}
    <path d="M12 2V1M11 1h2" />
    {/* Flag on top */}
    <path d="M12 3h4l-2 1.5-2 1.5" className="fill-orange-500" />
    {/* Archway */}
    <path d="M10 21v-4a2 2 0 0 1 4 0v4" />
  </svg>
);

const LakeIcon = () => (
  <svg className="w-12 h-12 text-cyan-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    {/* Holy waves & Lotus */}
    <path d="M4 17c2-1 4 1 6 0s4-1 6 0 4 1 6 0" strokeLinecap="round" />
    <path d="M2 19.5c2.5-1 5 1 7.5 0s5-1 7.5 0 5 1 7.5 0" strokeLinecap="round" />
    {/* Lotus flower */}
    <path d="M12 7c-1 0-2.5 1-2.5 3.5s2.5 4.5 2.5 4.5 2.5-2 2.5-4.5S13 7 12 7z" fill="none" />
    <path d="M12 10c.5-.5 1.5-2 1-3.5S10 6 10 6s-1.5 1.5-1 3c.3.8.5 1 1 1" strokeLinecap="round" />
    <path d="M12 10c-.5-.5-1.5-2-1-3.5S14 6 14 6s1.5 1.5 1 3c-.3.8-.5 1-1 1" strokeLinecap="round" />
  </svg>
);

const LiveStreamIcon = () => (
  <motion.svg 
    className="w-12 h-12 text-rose-500" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
  >
    {/* Video camera / TV */}
    <rect x="2" y="5" width="14" height="12" rx="2" />
    <path d="M16 9.5l5.2-3.1a1 1 0 0 1 1.5.8v9.6a1 1 0 0 1-1.5.8l-5.2-3.1" strokeLinecap="round" strokeLinejoin="round" />
    {/* Signal pulse circles */}
    <motion.circle 
      cx="9" 
      cy="11" 
      r="2" 
      stroke="none"
      fill="currentColor"
      animate={{ scale: [1, 1.4, 1], opacity: [0.8, 0.4, 0.8] }}
      transition={{ duration: 2, repeat: Infinity }}
    />
  </motion.svg>
);

const getTempleIcon = (category: string) => {
  switch (category) {
    case "Shiva & Jyotirlinga": return <ShivaIcon />;
    case "Krishna & Vishnu": return <KrishnaIcon />;
    case "Shakti/Mata": return <ShaktiIcon />;
    case "Saint Yatras": return <SaintIcon />;
    case "Monuments & Heritage": return <MonumentIcon />;
    case "Kutch & Border": return <LakeIcon />;
    case "Virtual Portal": return <LiveStreamIcon />;
    default: return <MonumentIcon />;
  }
};

/** The category filters ("All" is copy.allCategoriesLabel). Fixed in code: each one has its own icon. */
const CATEGORIES = [
  "Shiva & Jyotirlinga",
  "Krishna & Vishnu",
  "Shakti/Mata",
  "Saint Yatras",
  "Kutch & Border",
  "Monuments & Heritage",
];

// ==========================================
// INTERFACE TYPES
// ==========================================
interface TempleDoc {
  _id: string;
  slug: string;
  title: string;
  temple: string;
  deity?: string;
  town?: string;
  district?: string;
  significance?: string;
  timings_verified?: boolean;
  distance_from_ahmedabad?: string;
  dress_code?: string;
  status?: string;
  timings_table?: { label: string; open: string; close: string }[];
}

interface HubDoc {
  title: string;
  h1: string;
  answer_first: string;
  body: string;
}

interface TemplesPageClientProps {
  temples: TempleDoc[];
  hub: HubDoc | null;
  /** The page's CMS copy (TEMPLES_PAGE in ./content.ts). */
  copy: TemplesCopy;
  /** Card details per temple slug (the site_temple_cards dataset). */
  details: Record<string, TempleCardDetails>;
}

const ALL = "All";

export default function TemplesPageClient({ temples, hub, copy, details }: TemplesPageClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL);
  const categoryImage = (category: string) =>
    copy.categoryImages.find((c) => c.category === category)?.image || copy.categoryImageFallback;
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Split title dynamically to apply gradient only to the main heading part
  const [mainTitle, subTitle] = useMemo(() => {
    const rawH1 = hub?.h1 || copy.h1;
    if (rawH1.includes(" — ")) {
      const idx = rawH1.indexOf(" — ");
      return [rawH1.substring(0, idx), rawH1.substring(idx + 3)];
    }
    return [rawH1, ""];
  }, [hub, copy.h1]);

  // 1. MERGE DATABASE RECORDS WITH LOCAL ENRICHED CONTENT
  const enrichedTemples = useMemo(() => {
    return temples
      .filter(t => t.slug !== "live-darshan-online-aarti")
      .map(t => {
      const enrichment = details[t.slug] || {
        deity: t.deity || copy.fallback.deity,
        town: t.town || copy.fallback.town,
        district: t.district || "",
        significance: t.significance || copy.fallback.significance,
        distance: t.distance_from_ahmedabad || copy.fallback.distance,
        dressCode: t.dress_code || copy.fallback.dressCode,
        category: t.slug === "live-darshan-online-aarti" ? "Virtual Portal" : copy.fallback.category,
        timingsFallback: t.timings_table || []
      };

      return {
        ...t,
        deity: t.deity || enrichment.deity,
        town: t.town || enrichment.town,
        district: t.district || enrichment.district,
        significance: t.significance || enrichment.significance,
        distance_from_ahmedabad: t.distance_from_ahmedabad || enrichment.distance,
        dress_code: t.dress_code || enrichment.dressCode,
        category: enrichment.category,
        timings: t.timings_table && t.timings_table.length > 0 ? t.timings_table : enrichment.timingsFallback
      };
    });
  }, [temples, details, copy.fallback]);

  // 2. FILTER & SEARCH FILTERING LOGIC
  const filteredTemples = useMemo(() => {
    return enrichedTemples.filter(t => {
      const matchesCategory = activeCategory === ALL || t.category === activeCategory;
      const matchesSearch = 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.temple.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.deity.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.town.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.significance.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [enrichedTemples, activeCategory, searchQuery]);

  const toggleExpand = (slug: string) => {
    if (expandedCard === slug) {
      setExpandedCard(null);
    } else {
      setExpandedCard(slug);
    }
  };

  return (
    <div className="w-full">
      <CommonEnquiryForm open={isFormOpen} onClose={() => setIsFormOpen(false)} />
      {/* ==========================================
          SUN/CHAKRA GLOWING HERO SECTION (LIGHT WEBSITE THEME)
          ========================================== */}
      <section className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
        <div className="max-w-[880px]">
          <p className="mb-1 text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">{copy.eyebrow}</p>
          <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">
            {mainTitle}
            {subTitle ? <span className="text-[#63687a]"> — {subTitle}</span> : null}
          </h1>
          <p className="mt-4 text-[16px] leading-[26px] text-[#3f4451]">{hub?.answer_first || copy.answerFirst}</p>

          {/* Search */}
          <div className="mt-5 flex h-12 max-w-xl items-center rounded-full border border-[#d9d6cf] bg-white px-4 focus-within:border-[#1a2b49]">
            <Search className="mr-2.5 h-5 w-5 text-[#63687a]" aria-hidden="true" />
            <label htmlFor="temple-search" className="sr-only">{copy.searchPlaceholder}</label>
            <input
              id="temple-search"
              type="text"
              placeholder={copy.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-[15px] text-[#1a1a1a] placeholder-[#9a9eab] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="shrink-0 text-[13px] font-bold text-[#1a1a1a] underline underline-offset-4"
              >
                {copy.clearLabel}
              </button>
            )}
          </div>

          {/* Trust row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#63687a]">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-[#c24400]" aria-hidden="true" /> {fillVars(copy.trust.sites, { count: enrichedTemples.length })}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#c24400]" aria-hidden="true" /> {copy.trust.timings}</span>
            <span className="inline-flex items-center gap-1.5"><Car className="h-4 w-4 text-[#c24400]" aria-hidden="true" /> {copy.trust.travel}</span>
          </div>
        </div>

        {/* Category chips */}
        <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto border-b border-[#eeece8] px-4 pb-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {[ALL, ...CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => {
                setActiveCategory(category);
                setExpandedCard(null);
              }}
              className={`inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-[14px] font-bold transition-colors ${
                activeCategory === category
                  ? "border-[#1a2b49] bg-[#1a2b49] text-white"
                  : "border-[#d9d6cf] bg-white text-[#1a1a1a] hover:border-[#1a2b49]"
              }`}
            >
              {category === ALL ? copy.allCategoriesLabel : category}
            </button>
          ))}
        </div>
      </section>

      {/* ==========================================
          TEMPLES GRID SECTION
          ========================================== */}
      <section className="relative mx-auto w-full max-w-[1280px] px-4 py-8 md:px-6">
        {/* Results indicator */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {fillVars(copy.resultsLabel, { shown: filteredTemples.length, total: enrichedTemples.length })}
          </p>
          {searchQuery && (
            <span className="text-xs text-orange-600 font-semibold">
              {copy.filterActive}
            </span>
          )}
        </div>

        {filteredTemples.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white border border-[#e6e3dc] rounded-xl shadow-sm p-8"
          >
            <Info className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-800 mb-1">{copy.noResults.title}</h3>
            <p className="text-sm text-slate-600">
              {copy.noResults.text}
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredTemples.map((temple, index) => {
                const isExpanded = expandedCard === temple.slug;

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
                    key={temple._id}
                    className="group bg-white rounded-xl border border-[#e6e3dc] shadow-md hover:shadow-xl hover:border-[#e6e3dc] transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Card header — clean temple photo with only a subtle
                          bottom gradient for text legibility (no colour wash). */}
                      <div className="h-52 relative overflow-hidden">
                        {/* Temple photo */}
                        <Image
                          src={categoryImage(temple.category)}
                          alt={temple.temple}
                          fill
                          sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 400px"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        {/* Legibility gradient only (keeps the photo's true colours) */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                        {/* Background light ring */}
                        <div className="absolute -right-4 -top-4 w-28 h-28 bg-white/5 rounded-full border border-white/10 pointer-events-none" />

                        <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col p-5">
                          <span className="inline-flex items-center gap-1.5 mb-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#ffb07f]">
                            {temple.category}
                          </span>
                          <h3 className="text-xl font-bold text-white font-playfair tracking-wide leading-tight drop-shadow">
                            {temple.temple}
                          </h3>
                        </div>

                        {/* Deity SVG Icon */}
                        <div className="absolute right-4 top-4 z-10 bg-white/95 p-2 rounded-xl shadow-md border border-white/20 transform group-hover:scale-110 transition duration-300 flex items-center justify-center">
                          {getTempleIcon(temple.category)}
                        </div>
                      </div>

                      {/* Card Content body */}
                      <div className="p-5">
                        {/* Deity Badge */}
                        <div className="flex items-center gap-1.5 mb-3">
                          <span className="text-xs font-semibold text-slate-800 bg-orange-50 border border-[#e6e3dc] px-3 py-1 rounded-full">
                            {fillVars(copy.card.deityLabel, { deity: temple.deity })}
                          </span>
                        </div>

                        {/* Description */}
                        <p className="text-slate-650 text-sm leading-relaxed mb-4 font-dm line-clamp-2">
                          {temple.significance}
                        </p>

                        {/* Location Details */}
                        <div className="space-y-2 border-t border-slate-100 pt-3 mb-3">
                          <div className="flex items-center text-xs text-slate-700">
                            <MapPin className="w-4 h-4 text-orange-500 mr-2 shrink-0" />
                            <span className="font-semibold text-slate-900 mr-1">{copy.card.locationLabel}</span>
                            {temple.town}{temple.district ? `, ${temple.district} ${copy.card.districtSuffix}` : ""}
                          </div>

                          <div className="flex items-center text-xs text-slate-700">
                            <Car className="w-4 h-4 text-orange-500 mr-2 shrink-0" />
                            <span className="font-semibold text-slate-900 mr-1">{copy.card.distanceLabel}</span>
                            {temple.distance_from_ahmedabad}
                          </div>

                          {temple.dress_code && (
                            <div className="flex items-start text-xs text-slate-700">
                              <AlertTriangle className="w-4 h-4 text-amber-500 mr-2 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-semibold text-slate-900 mr-1">{copy.card.dressCodeLabel}</span>
                                <span className="text-slate-650">{temple.dress_code}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expandable Timings Section */}
                    <div className="border-t border-slate-100 px-6 py-4 bg-slate-50/50 flex flex-col gap-3">
                      <div>
                        <button
                          onClick={() => toggleExpand(temple.slug)}
                          className="w-full flex items-center justify-between text-xs font-bold text-slate-700 hover:text-orange-600 transition"
                        >
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            {temple.timings_verified ? (
                              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                                {copy.card.timingsVerified}
                              </span>
                            ) : (
                              <span>{copy.card.timingsLabel}</span>
                            )}
                          </span>
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        {/* Collapsible Timing List */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden mt-3 pt-3 border-t border-slate-150"
                            >
                              <div className="space-y-2 text-xs">
                                {temple.timings && temple.timings.length > 0 ? (
                                  temple.timings.map((row, rIdx) => (
                                    <div key={rIdx} className="flex justify-between items-center py-1 border-b border-dashed border-slate-100 last:border-0">
                                      <span className="font-semibold text-slate-800">{row.label}</span>
                                      <span className="text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-100">
                                        {row.open && row.close ? `${row.open} – ${row.close}` : row.open || row.close || copy.card.contactTrust}
                                      </span>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-slate-500 italic text-center py-1">{copy.card.timingsPending}</p>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Card Action Button */}
                      <div className="flex items-center gap-2 mt-2">
                        {temple.slug === "live-darshan-online-aarti" ? (
                          <Link
                            href={`/temples/${temple.slug}/`}
                            className="w-full py-2.5 rounded-xl text-center text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-md shadow-rose-600/10 hover:shadow-rose-600/25 flex items-center justify-center gap-1.5"
                          >
                            <Tv className="w-3.5 h-3.5" />
                            {copy.card.liveDarshanCta}
                          </Link>
                        ) : (
                          <>
                            <Link
                              href={`/temples/${temple.slug}/`}
                              className="flex-1 py-2.5 rounded-xl text-center text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
                            >
                              {copy.card.detailsCta}
                            </Link>
                            <button
                              onClick={() => setIsFormOpen(true)}
                              className="flex-1 py-2.5 rounded-xl text-center text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white transition-all shadow-md flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Map className="w-3.5 h-3.5" />
                              {copy.card.planCta}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {/* ==========================================
          PILGRIMAGE TRIP PLANNING CALLOUT
          ========================================== */}
      <section className="bg-[#f8f7f4] py-16 px-4 border-t border-[#e6e3dc]">
        <div className="max-w-4xl">
          <Calendar className="w-12 h-12 text-orange-600 mx-auto mb-4" />
          <h2 className="text-[22px] font-[860] leading-[28px] md:text-[28px] md:leading-[34px] text-[#1a2b49] mb-4">
            {copy.callout.title}
          </h2>
          <p className="text-slate-650 text-sm md:text-base mb-8 max-w-2xl font-dm leading-relaxed">
            {copy.callout.text}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={copy.callout.packagesCta.href}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white transition-all shadow-lg "
            >
              {copy.callout.packagesCta.label}
            </Link>
            <Link
              href={copy.callout.cabCta.href}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-sm font-bold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition"
            >
              {copy.callout.cabCta.label}

            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
