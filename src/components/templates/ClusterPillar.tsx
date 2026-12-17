import Image from "@/src/components/shared/Img";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  MapPinned,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  CalendarHeart,
} from "lucide-react";
import { placeSchema, webPageSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import DataTable from "@/src/components/shared/DataTable";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks from "@/src/components/shared/RelatedLinks";
import FactTag from "@/src/components/shared/FactTag";
import MapEmbed from "@/src/components/shared/MapEmbed";
import JsonLd from "@/src/components/seo/JsonLd";
import { buildRelatedLinks } from "@/src/lib/links";
import PillarGuides from "./PillarGuides";
import { getPillarSpokesFor, getPlacesFor } from "@/src/lib/content";
import { faqOf, h1Of, list, s, type Doc } from "@/src/lib/cms";
import { getDatasetItem } from "@/src/lib/datasets/store";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import type { PageDef } from "@/src/lib/pages/types";
import { HEROES_DATASET } from "@/src/lib/cms-groups/destinations";
import { findPlacePhoto } from "@/src/lib/placePhotos";
import DestinationHero from "./destination/DestinationHero";
import DPSection from "./destination/DPSection";
import Reveal from "./destination/Reveal";
import { ICONS } from "./destination/icons";
import { heroMeta } from "./destination/data";
import type { ClusterCopy } from "./clusterContent";
import { fillVars, toLinks } from "./copy";

/**
 * Shared destination-cluster pillar. Renders exactly the layout GirPillar used
 * to hardcode — hero, answer-first + on-page nav, "why", "how to reach", the
 * CMS-driven spoke cluster, places, distances, ways-to-visit, map, FAQ — but
 * driven by a config so every cluster pillar (Gir, Junagadh–Girnar, …) is
 * pixel-identical in style. Spokes and places are queried, never hardcoded.
 *
 * Honesty gates hold: no price, timing or date is stated here; distances render
 * behind DataTable's verify stamp.
 */

/** Secondary accent applied to the "what you come for" badge, the cluster
 *  banner and the spoke cards. Full class strings so Tailwind keeps them. */
const ACCENT_THEMES = {
  emerald: {
    badge: "border-emerald-200 text-emerald-800",
    badgeDot: "bg-emerald-600 shadow-[0_0_8px_#15803d]",
    comeForChip: "from-emerald-700 to-emerald-500",
    bannerBox: "border-emerald-100 from-emerald-50/50",
    bannerChip: "from-emerald-700 to-emerald-500",
    spokeIcon: "from-emerald-700 to-emerald-500",
    spokeHover: "hover:border-emerald-300 hover:shadow-[0_22px_50px_rgba(21,128,61,0.10)]",
    spokeCta: "text-emerald-700",
    numberWatermark: "text-emerald-700/[0.06]",
    glyph: "text-emerald-700/[0.04]",
  },
  amber: {
    badge: "border-amber-300 text-amber-800",
    badgeDot: "bg-amber-600 shadow-[0_0_8px_#c24400]",
    comeForChip: "from-amber-700 to-orange-500",
    bannerBox: "border-[#e6e3dc] from-amber-50/50",
    bannerChip: "from-amber-700 to-orange-500",
    spokeIcon: "from-amber-700 to-orange-500",
    spokeHover: "hover:border-amber-300 hover:shadow-[0_22px_50px_rgba(180,83,9,0.10)]",
    spokeCta: "text-amber-800",
    numberWatermark: "text-amber-700/[0.06]",
    glyph: "text-amber-700/[0.05]",
  },
} as const;

/**
 * The code half of a cluster pillar: icons and accent. Every word and link is
 * the pillar's page copy (`page`, editable through the CMS — see clusterContent.ts).
 */
export type ClusterConfig = {
  /** Pillar slug — drives the CMS query and all child links. */
  slug: string;
  /** Item key in the site_destination_heroes dataset. Defaults to slug. */
  metaKey?: string;
  accent: keyof typeof ACCENT_THEMES;
  spokeIcons: Record<string, LucideIcon>;
  spokeFallbackIcon: LucideIcon;
  clusterBannerIcon: LucideIcon;
  /** The pillar's CMS-editable copy. */
  page: PageDef<ClusterCopy>;
};

export default async function ClusterPillar({ doc, config }: { doc: Doc; config: ClusterConfig }) {
  const [hero, copy, spokes, places] = await Promise.all([
    getDatasetItem(HEROES_DATASET, config.metaKey ?? config.slug),
    getPageContent(config.page),
    getPillarSpokesFor(config.slug),
    getPlacesFor(config.slug),
  ]);
  if (!hero) return null;
  const meta = heroMeta(hero);

  const t = ACCENT_THEMES[config.accent];
  const path = `/${config.slug}/`;
  const v = { destination: copy.label };
  const overnight = copy.overnight.href ? copy.overnight : null;

  const h1 = h1Of(doc);
  const answerFirst = s(doc, "answer_first");
  const distances = list<{ from: string; to: string; distance?: string; duration?: string }>(
    doc,
    "key_distances",
  );

  const ordered = [...spokes].sort(
    (a, b) => copy.spokeOrder.indexOf(String(a.slug)) - copy.spokeOrder.indexOf(String(b.slug)),
  );

  const crumbs = [
    { name: "Home", path: "/" },
    { name: copy.label, path },
  ];

  const related = buildRelatedLinks({
    self: path,
    ...(copy.related.pillar.target ? { pillar: copy.related.pillar } : {}),
    money: "packages",
    siblings: toLinks(copy.related.siblings),
    extra: toLinks(copy.related.extra),
  });
  const PlaceIcon = ICONS[meta.placeIcon];
  const BannerIcon = config.clusterBannerIcon;

  return (
    <PageShell crumbs={crumbs} flushHero lightCrumb>
      <DestinationHero
        meta={meta}
        destination={copy.label}
        h1={copy.heroTitle}
        answerFirst={answerFirst}
        labels={{
          titleSuffix: copy.hero.titleSuffix,
          ctaLabel: fillVars(copy.hero.ctaLabel, v),
          imageAlt: fillVars(copy.hero.imageAlt, v),
          enquiryService: fillVars(copy.hero.enquiryService, v),
        }}
      />

      {/* ── Answer-first intro + on-page nav ── */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-28 lg:px-10 xl:px-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-[#e6e3dc] bg-gradient-to-br from-white via-orange-50/30 to-orange-100/10 p-6 backdrop-blur-md transition-all hover:border-orange-300/80 sm:p-7.5">
            <span
              className={`pointer-events-none absolute -right-5 -top-6 hidden select-none font-serif text-[120px] leading-none sm:block ${t.glyph}`}
              aria-hidden="true"
            >
              {meta.glyph}
            </span>

            <div className="mb-3.5">
              <FactTag type="verified" />
            </div>

            <p className="relative text-[14.5px] font-medium leading-relaxed text-[#1a2b49] sm:text-[15px]">
              {answerFirst}
            </p>

            <div className="my-5 border-t border-[#e6e3dc]" />

            <nav aria-label="On this page" className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
              <span className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-orange-650">
                <Sparkles size={11} className="text-orange-500" />
                <span>{copy.tocHeading}</span>
              </span>
              <span className="hidden text-orange-200 sm:inline">|</span>
              <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-bold tracking-wide text-[#63687a]">
                {copy.toc.map((it) => (
                  <li key={it.id}>
                    <a href={`#${it.id}`} className="transition-colors hover:text-orange-650">
                      {it.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </Reveal>
      </div>

      {/* ── Why ── */}
      {s(doc, "significance") ? (
        <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-orange-50/15 via-white to-amber-50/10 py-4">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.02]"
            style={{ backgroundImage: "radial-gradient(#ff5b00 1px, transparent 1px)", backgroundSize: "20px 20px" }}
          />
          <DPSection id="significance" eyebrow={copy.significanceEyebrow} title={copy.significanceTitle}>
            <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
              <Reveal>
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#e6e3dc] bg-gradient-to-br from-white via-orange-50/20 to-orange-100/10 p-6 transition-shadow hover:shadow-md sm:p-8">
                  <p className="text-[15px] font-medium leading-relaxed text-[#1a2b49] sm:text-[15.5px]">
                    {s(doc, "significance")}
                  </p>
                  <div className={`mt-6 inline-flex w-fit items-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-bold shadow-xs ${t.badge}`}>
                    <span className={`h-2.5 w-2.5 animate-pulse rounded-full ${t.badgeDot}`} />
                    {meta.deity}
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="flex h-full flex-col justify-between gap-6 rounded-xl border border-[#e6e3dc] bg-gradient-to-br from-[#ffffff] via-white to-[#fff6f0] p-6 shadow-sm transition-shadow hover:shadow-md sm:p-8">
                  <div className="flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md">
                      <CalendarHeart size={20} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-orange-650">{copy.bestTimeLabel}</p>
                      <p className="mt-0.5 text-sm font-extrabold leading-snug text-[#1a2b49]">{s(doc, "best_time")}</p>
                    </div>
                  </div>
                  <div className="h-px bg-gradient-to-r from-orange-200/50 to-transparent" />
                  <div className="flex items-center gap-4">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${t.comeForChip}`}>
                      <Star size={20} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-orange-650">{copy.comeForLabel}</p>
                      <p className="mt-0.5 text-base font-extrabold text-[#1a2b49]">{meta.deityShort}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </DPSection>
        </div>
      ) : null}

      {/* ── How to reach ── */}
      <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-amber-50/10 via-white to-[#F2F7FB]/40 py-4">
        <DPSection id="reach" eyebrow={copy.reachEyebrow} title={copy.reachTitle}>
          <div className="grid gap-6 sm:grid-cols-3">
            {meta.reach.map((r, i) => {
              const Icon = ICONS[r.icon];
              const src = hero.reach[i]?.photo;
              const photo = src ? { src, alt: hero.reach[i].photo_alt } : null;
              return (
                <Reveal key={r.mode} delay={i * 0.08} className="h-full">
                  <div className="group relative h-full overflow-hidden rounded-xl border border-[#e6e3dc] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-350 ">
                    {/* Mode photo — the icon chip rides the bottom edge so the card
                        still reads at a glance when the image is slow to load. */}
                    {photo && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-orange-50">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-[#1a2b49]/45 via-transparent to-transparent" />
                      </div>
                    )}
                    <div className="relative p-6 pt-5">
                      <span className={`relative grid h-12 w-12 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md transition-transform group-hover:scale-108 ${photo ? "-mt-11 mb-1 ring-4 ring-white" : ""}`}>
                        <Icon size={22} />
                      </span>
                      <h3 className="relative mt-4 text-lg font-black text-[#1a2b49]">{r.mode}</h3>
                      <p className="relative mt-1.5 text-xs font-semibold leading-relaxed text-[#63687a] sm:text-[13px]">
                        {r.detail}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {s(doc, "how_to_reach") ? (
            <Reveal delay={0.1}>
              <div className="mt-6 flex items-start gap-3.5 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] p-4 shadow-inner sm:p-5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                  <ShieldCheck size={15} />
                </span>
                <p className="text-xs font-medium leading-relaxed text-[#63687a] sm:text-[13px]">
                  {s(doc, "how_to_reach")}
                </p>
              </div>
            </Reveal>
          ) : null}
        </DPSection>
      </div>

      {/* ── Spoke cluster (CMS-driven) ── */}
      {ordered.length ? (
        <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-[#F2F7FB]/40 via-white to-orange-50/15 py-4">
          <DPSection id="cluster" eyebrow={copy.clusterEyebrow} title={copy.clusterTitle}>
            <Reveal>
              <div className={`mb-6 flex flex-wrap items-center gap-3.5 rounded-xl border bg-gradient-to-br to-white px-5 py-4.5 shadow-inner ${t.bannerBox}`}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${t.bannerChip}`}>
                  <BannerIcon size={18} />
                </span>
                <p className="text-xs font-bold leading-relaxed text-[#1a2b49] sm:text-[14px]">
                  {copy.clusterBanner}
                </p>
              </div>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map((spoke, i) => {
                const Icon = config.spokeIcons[String(spoke.slug)] ?? config.spokeFallbackIcon;
                return (
                  <Reveal key={String(spoke.slug)} delay={(i % 3) * 0.08}>
                    <Link
                      href={`${path}${spoke.slug}/`}
                      className={`group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 ${t.spokeHover}`}
                    >
                      <span className={`grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-108 ${t.spokeIcon}`}>
                        <Icon size={20} />
                      </span>
                      <h3 className="mt-5 text-base font-black leading-snug text-[#1a2b49]">{h1Of(spoke)}</h3>
                      {s(spoke, "meta_description") ? (
                        <p className="mt-2 flex-1 text-xs font-semibold leading-relaxed text-[#63687a] sm:text-[13px]">
                          {s(spoke, "meta_description")}
                        </p>
                      ) : null}
                      <span className={`mt-5 inline-flex items-center gap-1.5 border-t border-[#e6e3dc] pt-3 text-[11.5px] font-extrabold uppercase tracking-wider ${t.spokeCta}`}>
                        {copy.spokeCta}
                        <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </DPSection>
        </div>
      ) : null}

      {/* ── Places ── */}
      {places.length ? (
        <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-orange-50/15 via-white to-[#fff6f0] py-4">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.02]"
            style={{ backgroundImage: "radial-gradient(#ff5b00 1px, transparent 1px)", backgroundSize: "20px 20px" }}
          />
          <DPSection id="places" eyebrow={copy.placesEyebrow} title={copy.placesTitle}>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((p, i) => {
                const photo = findPlacePhoto(config.slug, String(p.slug));
                return (
                <Reveal key={String(p.slug)} delay={(i % 3) * 0.08} className="h-full">
                  <Link
                    href={`${path}places/${p.slug}/`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-355 "
                  >
                    {/* Every card gets the same band so the grid stays even; a
                        place still awaiting a photo shows the glyph panel. */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-orange-50">
                      {photo ? (
                        <>
                          <Image
                            src={photo.src}
                            alt={photo.alt}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-[#1a2b49]/50 via-[#1a2b49]/5 to-transparent" />
                        </>
                      ) : (
                        <span
                          aria-hidden
                          className="absolute inset-0 grid place-items-center bg-[#f8f7f4] text-6xl font-black text-orange-500/25 transition-transform duration-500 group-hover:scale-105"
                        >
                          {meta.glyph}
                        </span>
                      )}
                      <span className={`pointer-events-none absolute right-3 top-2 select-none font-mono text-5xl font-black leading-none ${photo ? "text-white/25" : t.numberWatermark}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="relative flex flex-1 flex-col p-6 pt-5">
                      <span className="-mt-11 mb-1 grid h-12 w-12 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md ring-4 ring-white transition-all duration-305 group-hover:rotate-3 group-hover:scale-108">
                        <PlaceIcon size={20} />
                      </span>
                      <h3 className="mt-4 text-lg font-black text-[#1a2b49]">{s(p, "place") || h1Of(p)}</h3>
                      <p className="mt-2 flex-1 text-xs font-semibold leading-relaxed text-[#63687a] sm:text-[13px]">
                        {s(p, "meta_description")}
                      </p>

                      <span className="mt-5 inline-flex items-center gap-1.5 border-t border-[#e6e3dc] pt-2 text-xs font-bold text-orange-600 group-hover:text-orange-700">
                        <MapPinned size={13} className="text-orange-500" />
                        <span>{copy.placeCta}</span>
                        <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
                );
              })}
            </div>
            {/* Up to the places hub: every place, grouped by area, with a route. */}
            <Link
              href={`${path}places/`}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full border border-[#dcdfe4] bg-white px-5 text-[14px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]"
            >
              All places to visit in {s(doc, "destination") || copy.label} <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </DPSection>
        </div>
      ) : null}

      {/* ── Key distances ── */}
      {distances.length ? (
        <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-[#fff6f0] via-white to-[#F6FAFD] py-4">
          <DPSection id="distances" eyebrow={copy.distancesEyebrow} title={copy.distancesTitle}>
            <Reveal>
              <div className="mb-6 flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] px-5 py-4.5 shadow-inner">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md">
                  <Route size={18} />
                </span>
                <p className="text-xs font-bold leading-relaxed text-[#1a2b49] sm:text-[14px]">
                  {copy.distancesBanner}
                </p>
              </div>

              <div className="rounded-xl border border-[#e6e3dc] bg-white/70 p-4 backdrop-blur-md sm:p-6">
                <DataTable
                  columns={copy.distanceColumns}
                  rows={distances.map((d) => [d.from, d.to, d.distance ?? "—", d.duration ?? "—"])}
                  verify={{ key: `${config.slug}-distances`, label: copy.distancesVerifyLabel, value: "", verify: false }}
                />
              </div>
            </Reveal>
          </DPSection>
        </div>
      ) : null}

      {/* ── Ways to visit ── */}
      <div className="relative w-full border-b border-[#e6e3dc] bg-gradient-to-b from-[#F6FAFD] via-white to-orange-50/15 py-4">
        <DPSection id="journeys" eyebrow={copy.journeysEyebrow} title={copy.journeysTitle}>
          <div className="grid gap-6 sm:grid-cols-2">
            {copy.journeys.map((j, i) => (
              <Reveal key={j.href} delay={(i % 2) * 0.08}>
                <Link
                  href={j.href}
                  className={`group flex h-full items-center justify-between gap-4 rounded-xl border p-6 transition-all duration-300 hover:-translate-y-1.5 ${
                    j.primary
                      ? "border-[#e6e3dc] bg-[#f8f7f4] hover:border-orange-400"
                      : "border-[#e6e3dc] bg-white hover:border-orange-300"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-black text-[#1a2b49] group-hover:text-orange-700">
                      {j.title}
                    </span>
                    <span className="mt-1.5 block text-xs font-semibold leading-relaxed text-[#63687a] sm:text-[13px]">
                      {j.blurb}
                    </span>
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-600 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          {overnight ? (
            <Reveal delay={0.1}>
              <p className="mt-6 text-sm font-semibold text-[#63687a]">
                {copy.overnightLead}{" "}
                <Link href={overnight.href} className="font-bold text-orange-700 hover:underline">
                  {overnight.label} →
                </Link>
              </p>
            </Reveal>
          ) : null}
        </DPSection>
      </div>

      {/* ── Map ── */}
      {s(doc, "map_query") ? (
        <div className="relative w-full bg-gradient-to-b from-orange-50/15 via-white to-[#ffffff] py-4">
          <DPSection id="map" eyebrow={copy.mapEyebrow} title={copy.mapTitle}>
            <Reveal className="overflow-hidden rounded-xl border border-[#e6e3dc] [&_div]:my-0 [&_div]:rounded-xl [&_div]:">
              <MapEmbed query={s(doc, "map_query")} title={copy.mapTitle} />
            </Reveal>
          </DPSection>
        </div>
      ) : null}

      <PillarGuides destination={config.slug} name={copy.label} />

      {faqOf(doc).length ? <Faq items={faqOf(doc)} heading={copy.faqHeading} /> : null}

      <CtaBand
        context={copy.ctaContext}
        title={copy.ctaTitle}
        subtitle={copy.ctaSubtitle}
      />
      <RelatedLinks links={related} />

      {/* PageShell already emits the BreadcrumbList for these crumbs. */}
      <JsonLd data={webPageSchema({ name: h1, description: answerFirst || h1, path })} />
      <JsonLd data={placeSchema({ name: copy.placeName, description: answerFirst || h1, path, type: "TouristDestination" })} />

    </PageShell>
  );
}
