import type { Metadata } from "next";
import Link from "next/link";
import {
  buildMetadata,
  itemListSchema,
  sanitizeSchemaOverride,
  webPageSchema,
} from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import RelatedLinks from "@/src/components/shared/RelatedLinks";
import HubGuides from "@/src/components/templates/HubGuides";
import { CORE_HUB_DESTINATIONS } from "@/src/config/structure";
import JsonLd from "@/src/components/seo/JsonLd";
import { getPublishedPackages, packagePath, getHubBySlug } from "@/src/lib/content";
import type { SeedPackage } from "@/src/lib/seed/packages";
import { isAuthorisedPackage, packageBucket, type PackageBucket } from "@/src/config/packageSpokes";
import { buildRelatedLinks } from "@/src/lib/links";
import { mapAdminPackagesToTourCards, type TourPackage } from "@/src/utils/TourData";
import PackageExplorer from "@/src/components/TourArchive/PackageExplorer";
import TourArchiveCTA from "@/src/components/TourArchive/TourArchiveCTA";
import CustomPackageCTA from "@/src/components/shared/CustomPackageCTA";
import PackageHubHero from "@/src/components/TourArchive/PackageHubHero";
import HubContent from "@/src/components/hub/HubContent";
import { faqOf, s, bool, verifiedValue } from "@/src/lib/cms";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { rich, type RichBold, type RichLink } from "@/src/lib/pages/rich";
import { getDataset } from "@/src/lib/datasets/store";
import { SD_PACKAGES_DATASET } from "@/src/lib/cms-groups/packages";
import { SD_PACKAGES_HUB_PAGE, type SdPackagesHubContent } from "./content";

const PATH = "/somnath-dwarka-tour-package/";

export const revalidate = 3600;

/**
 * This listing used to carry the bare head term as its H1 and a "Somnath
 * Dwarka Tour Package from Rs.5,000" title, so it competed with home (which
 * says ₹8,999) for the same money query and Google ranked neither. Home owns
 * that term now (see HEAD_TERM_HUB); this page targets the comparison intent.
 * Title, H1 and description are not read from the CMS hub doc because which
 * page owns the head term is an architecture decision: they live in the
 * page's own copy (./content.ts, CMS "page" id somnath-dwarka-tour-package),
 * whose notes tell the editor not to re-enter the bare phrase. The CMS hub doc
 * still drives the hero text, long-form blocks, FAQ, noindex and canonical.
 */

export async function generateMetadata(): Promise<Metadata> {
  const [hub, c] = await Promise.all([getHubBySlug("somnath-dwarka-tour-package"), getPageContent(SD_PACKAGES_HUB_PAGE)]);
  return buildMetadata({
    title: c.meta.title,
    description: c.meta.description,
    path: PATH,
    noindex: bool(hub || {}, "noindex"),
    canonicalOverride: s(hub || {}, "canonical_override") || undefined,
  });
}

// Hero image composition (local temple photography). Four tiles flank the
// headline on desktop — two down the left rail, two down the right — while
// mobile keeps a single wide Somnath–Dwarka card above the headline. The
// tiles are copy (hero.tilesLeft / hero.tilesRight in ./content.ts).

// Pre-sized 660/880px variants of CTA.webp (shared with the home hero). The
// 1536px / 324 KB original was the mobile LCP image here.
const HERO_MOBILE = "/images/CTA-mobile.webp";

const OrangeBold: RichBold = ({ children }) => <strong className="font-semibold text-orange-700">{children}</strong>;
const PickerLink: RichLink = ({ href, children }) => (
  <Link href={href} className="font-semibold text-orange-600 underline decoration-orange-300 underline-offset-2 hover:text-orange-700">
    {children}
  </Link>
);

// Rotating pool of temple/coastal imagery for seed variants that have no CMS photos yet.
// Somnath and Dwarka photos only: the old pool mixed in stock shots of
// other places (the Golden Temple, Mysore Palace).
const FALLBACK_CARD_IMAGES = [
  "/images/home/SomnathLongImage.webp",
  "/images/home/DwarikaLongImage.webp",
  "/images/home/HomeHero.webp",
  "/images/home/somnath-cta.webp",
];

// Wraps the "Tour Package" phrase in the CMS-authored H1 with the warm orange
// gradient, case-insensitively, leaving the rest of the headline as-is.
function highlightHeadline(text: string) {
  const parts = text.split(/(tour packages?)/i);
  return parts.map((part, i) =>
    /^tour packages?$/i.test(part) ? (
      <span key={i} className="pkg-headline-grad">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function seedToTourPackage(
  seed: SeedPackage,
  index: number,
  cards: SdPackagesHubContent["cards"],
): TourPackage {
  const days = Number(seed.duration.match(/(\d+)/)?.[1] ?? 4);
  const rotated = [
    ...FALLBACK_CARD_IMAGES.slice(index % FALLBACK_CARD_IMAGES.length),
    ...FALLBACK_CARD_IMAGES.slice(0, index % FALLBACK_CARD_IMAGES.length),
  ];

  const location =
    seed.facet === "from-city"
      ? `${seed.h1.replace(/^Somnath Dwarka Tour Package from /i, "")} ${cards.fromCityLocationTail}`
      : cards.defaultLocation;

  const groupType =
    seed.facet === "traveller"
      ? seed.slug === "budget"
        ? cards.groupTypeBudget
        : cards.groupTypeTraveller
      : cards.groupTypeDefault;

  const badge =
    seed.facet === "from-city"
      ? cards.badgeFromCity
      : seed.facet === "traveller"
      ? seed.slug === "budget"
        ? cards.badgeBudget
        : cards.badgeTraveller
      : index === 0
      ? cards.badgeFirst
      : cards.badgeDefault;

  return {
    id: seed.slug,
    slug: seed.slug,
    title: seed.h1,
    location,
    duration: seed.duration,
    groupType,
    days,
    price: seed.price_from,
    // No invented "was" price: a strikethrough must reflect a real former rate.
    originalPrice: 0,
    inclusions: seed.inclusions.slice(0, 4),
    images: rotated.slice(0, 5),
    href: packagePath(seed.slug),
    badge,
    popular: index === 0,
  };
}

export default async function PackagePillarPage() {
  const [hub, cms, seeds, c] = await Promise.all([
    getHubBySlug("somnath-dwarka-tour-package"),
    getPublishedPackages(),
    // The code packages with their CMS edits (dataset site_packages); a CMS package item wins over its seed.
    getDataset(SD_PACKAGES_DATASET),
    getPageContent(SD_PACKAGES_HUB_PAGE),
  ]);
  const cmsTourPackages = mapAdminPackagesToTourCards(cms);
  const cmsSlugs = new Set(cmsTourPackages.map((p) => p.slug));

  const seedTourPackages = seeds
    .filter((s) => !cmsSlugs.has(s.slug))
    .map((seed, i) => seedToTourPackage(seed, i, c.cards));

  // Only variants the URL map authorises are listed. A record outside the map is
  // not part of the planned architecture, so it never reaches the money page.
  const variants: TourPackage[] = [...cmsTourPackages, ...seedTourPackages].filter((v) =>
    isAuthorisedPackage(v.slug),
  );

  // Bucket from the map, not from the slug's shape. The old test required a
  // plural "days", so 1-day-somnath and 1-day-dwarka matched no group and were
  // silently dropped from the explorer.
  const inBucket = (bucket: PackageBucket) =>
    variants.filter((v) => packageBucket(v.slug) === bucket);

  const byDuration = inBucket("duration");
  const byCity = inBucket("city");
  const byType = inBucket("traveller");
  const byRoute = inBucket("route");
  const byTransport = inBucket("transport");

  const prices = variants.map((v) => v.price).filter((p) => p > 0);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const priceValueStr = hub ? verifiedValue(hub, "price_from") : null;

  const related = buildRelatedLinks({
    self: PATH,
    hub: true,
    money: "taxi",
    siblings: [
      { target: "/somnath/", anchor: "Somnath travel guide", type: "pillar" },
      { target: "/dwarka/", anchor: "Dwarka travel guide", type: "pillar" },
      { target: "/plan/how-many-days-for-somnath-dwarka/", anchor: "how many days you need", type: "sibling" },
      { target: "/hotels/", anchor: "hotels near the temples", type: "money" },
    ],
  });

  const dbFaq = hub ? faqOf(hub) : [];
  const pillarFaq = dbFaq.length > 0 ? dbFaq : c.faqs;

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Tour packages", path: PATH },
  ];

  const description = c.schema.description;

  /**
   * The page entity. The CMS override's TouristTrip points `isPartOf` at this
   * node's @id, so without it that reference dangled.
   */
  const pageNode = webPageSchema({
    name: c.h1,
    description,
    path: PATH,
    type: "CollectionPage",
    crumbs,
    speakable: true,
  });

  // An editor's pasted graph wins, minus the nodes this page already emits.
  // There is no fallback TouristTrip: the unpriced "Somnath Dwarka Tour
  // Package" trip this page used to emit duplicated home's priced Product of
  // the same name. A collection is described by its ItemList below.
  const override = hub?.schema_overrides
    ? sanitizeSchemaOverride(hub.schema_overrides as string)
    : null;
  // Same cards, in the same group order, that PackageExplorer renders.
  const packageList = itemListSchema({
    name: c.schema.listName,
    path: PATH,
    key: "packages",
    items: [...byDuration, ...byCity, ...byType, ...byRoute, ...byTransport].map((p) => ({
      name: p.title,
      path: p.href,
      image: p.images[0],
    })),
  });
  const schemaData = [pageNode, ...(override ?? []), packageList];

  return (
    <PageShell
      crumbs={crumbs}
      flushHero
    >
      <PackageHubHero
        headline={highlightHeadline(c.h1)}
        description={s(hub || {}, "answer_first") || rich(c.hero.text, undefined, OrangeBold)}
        mobileImage={{ src: HERO_MOBILE, alt: c.hero.mobileImage.alt, title: c.hero.mobileImage.title, region: c.hero.mobileImage.region }}
        stats={[
          { value: `${variants.length}+`, label: c.hero.stats.plansLabel },
          {
            value: priceValueStr
              ? `₹${Number(priceValueStr).toLocaleString("en-IN")}`
              : minPrice
              ? `₹${minPrice.toLocaleString("en-IN")}`
              : c.hero.stats.priceFallback,
            label: c.hero.stats.priceLabel,
          },
          { value: c.hero.stats.daysValue, label: c.hero.stats.daysLabel },
        ]}
        waMessage={c.hero.whatsappMessage}
        browseHref="#by-duration"
        browseLabel={c.hero.browseLabel}
        whatsappLabel={c.hero.whatsappLabel}
      />

      {/* ── PACKAGE GRIDS ── */}
      <div className="relative bg-white">
        {/* Section intro */}
        <div className="mx-auto w-full max-w-[1280px] px-4 pt-12 md:px-6">
          <h2 className="text-[22px] font-[860] leading-[28px] text-[#1a2b49] md:text-[26px] md:leading-[32px]">
            {c.intro.headingHighlight}{" "}
            <span className="text-[#63687a]">{c.intro.headingRest}</span>
          </h2>
          <p className="mt-3 max-w-[880px] text-[16px] leading-[26px] text-[#3f4451]">
            {c.intro.text}
          </p>
          {c.intro.pickerText ? (
            <p className="mt-2 max-w-[880px] text-[15px] leading-[24px] text-[#3f4451]">
              {rich(c.intro.pickerText, PickerLink)}
            </p>
          ) : null}
        </div>

        <PackageExplorer
          duration={byDuration}
          city={byCity}
          traveller={byType}
          route={byRoute}
          transport={byTransport}
          groupCopy={c.groups}
          banner={c.yatraBanner}
        />
      </div>

      {/* ── Long-form, admin-driven hub content (chooser tables, the clock,
          hour-by-hour itinerary, price sheet, why-choose, honest fit,
          practical notes). Renders only the blocks the CMS doc carries. ── */}
      {hub ? <HubContent hub={hub} /> : null}

      <CustomPackageCTA />

      <HubGuides destinations={CORE_HUB_DESTINATIONS["/somnath-dwarka-tour-package/"]} combined />

      <Faq items={pillarFaq} heading={c.faqHeading} subheading={c.faqSubheading} />

      <TourArchiveCTA copy={c.archiveCta} />

      <RelatedLinks links={related} />

      <JsonLd data={schemaData} />
    </PageShell>
  );
}
