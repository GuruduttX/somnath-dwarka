import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle, BookOpen } from "lucide-react";
import PageHeader, { primaryBtn, secondaryBtn } from "@/src/components/emi/PageHeader";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks, { linkImage, type RelatedLink } from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import PackageExplorer from "@/src/components/TourArchive/PackageExplorer";
import CustomPackageCTA from "@/src/components/shared/CustomPackageCTA";
import { webPageSchema, type Crumb } from "@/src/lib/seo";
import type { TourPackage } from "@/src/utils/TourData";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { DESTINATION_HUB_TEMPLATE_PAGE } from "./content";
import HubGuides from "@/src/components/templates/HubGuides";
import { HUB_DESTINATION } from "@/src/config/structure";
import { getDestinationTheme } from "./themes";
import { fillVars } from "../copy";
import { waLink } from "@/src/lib/contact";
import { getContact } from "@/src/lib/pages/siteSettings";

export type DestinationVariant = { label: string; slug: string; blurb?: string };


/**
 * Split "Gir Tour Packages — Lion Safari, Sasan Stay & Devalia" into the title
 * and its three chips. The subtitle is editor copy from the CMS h1, so the
 * chips are the editor's own words re-laid-out, never invented ones. A headline
 * with no em-dash tail simply yields no chips.
 */
function splitHeadline(h1: string): { title: string; chips: string[] } {
  const [title, ...rest] = h1.split(/\s+[—–]\s+/);
  const tail = rest.join(" — ");
  const chips = tail ? tail.split(/,|\s+&\s+/).map((c) => c.trim()).filter(Boolean) : [];
  return { title: title.trim(), chips };
}

/**
 * Give the "Tour Package(s)" half of the headline the warm gradient the other
 * package hubs use. Styled inline rather than via a shared class so the hero
 * carries its own look and does not depend on another component's <style>.
 */
function highlightHeadline(text: string) {
  return text.split(/(tour packages?)/i).map((part, i) =>
    /^tour packages?$/i.test(part) ? (
      <span key={i} className="text-[#63687a]">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

const MINOR = new Set(["and", "the", "of", "to", "for", "in", "on"]);
const titleCase = (t: string) =>
  t
    .split("-")
    .map((w, i) => (i > 0 && MINOR.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(" ");

/**
 * A one-line descriptor for a variant, derived from its slug shape.
 *
 * This restates the label the editor already wrote ("from-rajkot" → "Round trip
 * starting from Rajkot"); it asserts no price, duration or inclusion. An
 * editor-authored blurb always wins.
 */
function describeVariant(slug: string, blurb?: string): string {
  if (blurb?.trim()) return blurb.trim();
  const days = slug.match(/^(\d+)-days?$/);
  if (days) return `A ${days[1]}-day plan`;
  const dayThemed = slug.match(/^(\d+)-day-(.+)$/);
  if (dayThemed) return `A ${dayThemed[1]}-day plan built around ${titleCase(dayThemed[2])}`;
  if (slug.startsWith("from-")) return `Round trip starting from ${titleCase(slug.slice(5))}`;
  if (slug.startsWith("with-")) return `Adds ${titleCase(slug.slice(5))} to the route`;
  return titleCase(slug);
}

/** Which explorer group a variant belongs to, from the shape of its slug. */
type Group = "duration" | "city" | "route" | "traveller";
function groupOf(slug: string): Group {
  if (/^\d+-days?$/.test(slug) || /^\d+-day-/.test(slug)) return "duration";
  if (slug.startsWith("from-")) return "city";
  if (slug.startsWith("with-")) return "route";
  return "traveller";
}

/*
  Explorer copy for a destination hub — the `groups` of the
  "destination-hub-template" page copy (./content.ts). Its groups mean something
  different from the circuit hubs': "traveller" here holds the themed ways to
  visit one place, not budget tiers.
*/

function toTourPackage(
  v: DestinationVariant,
  index: number,
  hub: string,
  photo: string | undefined,
  place: string,
  labels: { flexibleDuration: string; mostAskedBadge: string },
): TourPackage {
  const days = Number(v.slug.match(/^(\d+)-day/)?.[1] ?? 0);
  // A photo of this region (or the closest regional match) stands in for a
  // missing package photo. The old pool rotated stock shots of other places
  // (the Golden Temple, Mysore Palace) onto Gujarat packages.
  const regional = linkImage(`/${hub}/`);
  return {
    id: v.slug,
    slug: v.slug,
    title: v.label,
    location: place,
    // No duration is claimed where the CMS holds none; the card shows the
    // descriptor instead of inventing "4 Days / 3 Nights".
    duration: days ? `${days} Day${days === 1 ? "" : "s"}` : labels.flexibleDuration,
    groupType: describeVariant(v.slug, v.blurb),
    days,
    // Price stays 0 until an editor verifies one, so the card reads "Custom".
    price: 0,
    originalPrice: 0,
    inclusions: [],
    images: photo && photo !== regional ? [photo, regional] : [photo || regional],
    href: `/${hub}/${v.slug}/`,
    badge: index === 0 ? labels.mostAskedBadge : undefined,
    popular: index === 0,
  };
}

/**
 * The shared template for every destination hub — /gir-tour-package/,
 * /kutch-tour-package/, /ambaji-tour-package/ and the rest.
 *
 * The hero is the part that differs from the circuit hubs: a destination is a
 * place first, so it opens on a photo-led split with the editor's own subtitle
 * as chips, rather than the circuit hubs' animated temple. Everything below is
 * deliberately the same furniture as the rest of the site — the same card and
 * filter explorer, the same FAQ above the CTA band — so a traveller moving
 * between pages meets one consistent interface.
 */
export default async function DestinationHubTemplate({
  slug,
  h1,
  crumbs,
  path,
  answerFirst,
  body,
  variants,
  faq,
  related,
  pillarPath,
  extraSchema,
}: {
  slug: string;
  h1: string;
  crumbs: Crumb[];
  path: string;
  answerFirst?: string;
  body?: string;
  variants: DestinationVariant[];
  faq: { question: string; answer: string }[];
  related: RelatedLink[];
  pillarPath?: string;
  extraSchema?: Record<string, unknown> | null;
}) {
  const contact = await getContact();
  const [theme, c] = await Promise.all([getDestinationTheme(slug), getPageContent(DESTINATION_HUB_TEMPLATE_PAGE)]);
  const v = { name: theme.name, count: variants.length, s: variants.length === 1 ? "" : "s" };
  const { title, chips } = splitHeadline(h1);

  // The editor's own subtitle leads; the themed highlights top the row up to
  // three, so every destination shows a full set even when the CMS h1 carries
  // no subtitle at all.
  const keywords = (t: string) =>
    t
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 5);
  const chipWords = new Set(chips.flatMap(keywords));
  const heroChips = [
    ...chips,
    // Skip a highlight that repeats a word the editor's subtitle already used,
    // so Palitana does not read "Shatrunjaya Climb · Shatrunjaya hill".
    ...(theme.highlights ?? []).filter((h) => !keywords(h).some((w) => chipWords.has(w))),
  ].slice(0, 3);
  const paragraphs = (body ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const cards = variants.map((variant, i) => toTourPackage(variant, i, slug, theme.photo, theme.name, c));

  // A hub with three or fewer packages splits into groups of one, which reads
  // as a broken grid. Below that threshold they all sit in one row instead.
  const singleRow = cards.length > 0 && cards.length <= 3;
  const groupCopy = singleRow
    ? {
        ...c.groups,
        route: {
          title: fillVars(c.allPackages.title, v),
          blurb: fillVars(c.allPackages.blurb, v),
        },
      }
    : c.groups;

  // Stable per-slug pick, so the hero image does not change between builds.
  const placeholderImage = linkImage(`/${slug}/`);
  const inGroup = (g: Group) => cards.filter((c) => groupOf(c.slug) === g);

  return (
    <PageShell crumbs={crumbs} flushHero>
      {/* ── HERO — EMI hub header: H1 with "Tour Packages" in grey, chips,
          the answer, two actions, and the place's photo beside it. ── */}
      <PageHeader
        id="hero"
        eyebrow={
          <span className="inline-flex items-center gap-1">
            <MapPin size={13} aria-hidden="true" /> {c.eyebrow}
          </span>
        }
        title={highlightHeadline(title)}
        chips={heroChips}
        lead={answerFirst || theme.standfirst}
        actions={
          <>
            <a href="#packages" className={primaryBtn}>
              {fillVars(c.packagesCta, v)} <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a href={waLink(contact, fillVars(c.whatsappMessage, v))} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
              <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {c.whatsappCta}
            </a>
          </>
        }
        image={
          theme.photo
            ? { src: theme.photo, alt: theme.name, caption: theme.name, sub: c.photoCaption }
            : /* No photograph in the destination theme: the regional photo
                 from the image host stands in. */
              { src: placeholderImage, alt: theme.name, caption: theme.name, sub: c.photoCaption }
        }
      >
        {pillarPath ? (
          <Link
            href={pillarPath}
            className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-bold text-[#1a1a1a] underline underline-offset-4"
          >
            <BookOpen size={15} aria-hidden="true" /> {fillVars(c.guideLink, v)}
          </Link>
        ) : null}
      </PageHeader>

      {/* ── PACKAGES — the same cards and filters as every other hub ── */}
      <div id="packages" className="relative scroll-mt-20 bg-white">
        <div className="mx-auto w-full max-w-[1280px] px-4 pt-12 md:px-6">
          <h2 className="text-[22px] font-[860] leading-[28px] text-[#1a2b49] md:text-[26px] md:leading-[32px]">
            {theme.name} <span className="text-[#63687a]">{c.packagesHeading}</span>
          </h2>
          <p className="mt-3 max-w-[880px] text-[16px] leading-[26px] text-[#3f4451]">
            {fillVars(c.packagesIntro, v)}
          </p>
        </div>

        {cards.length ? (
          <PackageExplorer
            duration={singleRow ? [] : inGroup("duration")}
            city={singleRow ? [] : inGroup("city")}
            traveller={singleRow ? [] : inGroup("traveller")}
            route={singleRow ? cards : inGroup("route")}
            groupCopy={groupCopy}
          />
        ) : (
          <p className="mx-auto w-full max-w-[1280px] px-4 py-8 text-[15px] text-[#63687a] md:px-6">
            {fillVars(c.emptyText, v)}
          </p>
        )}
      </div>

      {/* ── Editor prose, where the CMS doc carries any ── */}
      {paragraphs.length ? (
        <section className="bg-white pb-4">
          <div className="mx-auto w-full max-w-[1280px] px-4 md:px-6">
            <div className="max-w-[880px]">
            <div className="space-y-4">
              {paragraphs.map((p, i) => (
                <p key={i} className="text-[16px] leading-[26px] text-[#3f4451]">
                  {p}
                </p>
              ))}
            </div>
            </div>
          </div>
        </section>
      ) : null}

      <CustomPackageCTA />

      {HUB_DESTINATION[slug] ? <HubGuides destinations={[HUB_DESTINATION[slug]]} /> : null}

      {/* FAQ sits above the CTA band, as on the other package pages. */}
      <Faq
        items={
          faq.length
            ? faq
            : c.defaultFaq.map((f) => ({ question: fillVars(f.question, v), answer: fillVars(f.answer, v) }))
        }
        heading={fillVars(c.faqHeading, v)}
        subheading={fillVars(c.faqSubheading, v)}
      />

      <CtaBand context={theme.name} title={fillVars(c.ctaTitle, v)} />

      <RelatedLinks links={related} />

      {/* BreadcrumbList JSON-LD comes from PageShell, which owns the single breadcrumb. */}
      <JsonLd data={webPageSchema({ name: h1, description: answerFirst ?? h1, path })} />
      {extraSchema ? <JsonLd data={extraSchema} /> : null}
    </PageShell>
  );
}
