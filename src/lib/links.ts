/**
 * Internal-linking rules as code (SOP §8), not manual.
 *
 * - Money-page anchor rotation: each money page has an anchor pool; callers
 *   pick a varied anchor (exact / partial / branded / natural) so the same
 *   exact-match anchor is never used site-wide.
 * - Per-page minimum: UP to pillar + INTO a money page + ≥2 siblings.
 * - Orphan check + duplicate-anchor report for CI/QA.
 */
import type { RelatedLink } from "@/src/components/shared/RelatedLinks";
import { LISTICLE_GUIDE_MERGES, PLACE_GUIDE_MERGES } from "@/src/config/placeHubs";
import { GUIDE_REDIRECTS, PATH_REDIRECTS, SPOKE_GUIDE_MERGES, moneyLinksFor } from "@/src/config/structure";

export const MONEY_PAGES = {
  packages: "/somnath-dwarka-tour-package/",
  taxi: "/somnath-dwarka-taxi-service/",
  hotels: "/hotels/",
} as const;

/** Duration -> the package variant that actually exists, else the hub. */
const DURATION_SLUGS: Record<number, string> = {
  2: "2-days-1-night",
  3: "3-days-2-nights",
  4: "4-days-3-nights",
  5: "5-days-4-nights",
};

/**
 * Href for a duration-led package card. Home-page cards used to build
 * `/tour-packages/{days}/{slug}` links, which 308'd to package slugs that were
 * never created — a 404 hidden behind a redirect. Resolve to a real page or
 * fall back to the hub.
 */
export const packageVariantHref = (days: number): string =>
  DURATION_SLUGS[days] ? `${MONEY_PAGES.packages}${DURATION_SLUGS[days]}/` : MONEY_PAGES.packages;

/**
 * /plan/itinerary/{n}-day/ pages were thin copies of the same day plan the
 * package page of that length sells, with no hub above them. They 301 to that
 * package page, which owns the "{n} day Somnath Dwarka" query.
 */
export function itineraryRedirect(day: string): string | null {
  const m = /^([2-5])-day$/.exec(day);
  return m ? packageVariantHref(Number(m[1])) : null;
}

/**
 * Destination-led home cards map to the hub that owns that destination's head
 * term. Slugs without a hub yet fall back to the Gujarat umbrella hub.
 */
const DESTINATION_HUBS: Record<string, string> = {
  "gir-lion-safari": "/gir-tour-package/",
  "rann-of-kutch-white-desert": "/kutch-tour-package/",
  "desert-camp-under-the-stars": "/kutch-tour-package/",
  "statue-of-unity-escape": "/statue-of-unity-tour-package/",
  "ahmedabad-old-city-walk": "/heritage-tours-gujarat/",
  "dwarka-coastal-trail": "/dwarka/",
  "saputara-hill-retreat": "/gujarat-tour-packages/",
  "polo-forest-tribal-walk": "/gujarat-tour-packages/",
};

export const destinationCardHref = (slug: string): string =>
  DESTINATION_HUBS[slug] ?? "/gujarat-tour-packages/";

/** Anchor pools for money pages — rotate to avoid sitewide exact-match repeats. */
const ANCHOR_POOL: Record<string, string[]> = {
  [MONEY_PAGES.packages]: [
    "Somnath Dwarka tour packages",
    "view our tour packages",
    "book a Somnath–Dwarka trip",
    "explore package options",
    "plan your pilgrimage package",
  ],
  [MONEY_PAGES.taxi]: [
    "Somnath Dwarka taxi service",
    "book a cab",
    "check cab fares",
    "arrange your transport",
    "reserve a taxi",
  ],
  [MONEY_PAGES.hotels]: [
    "hotels near the temples",
    "find a place to stay",
    "hotel assistance",
    "browse stay options",
  ],
};

/** Deterministic anchor pick so the same page always renders the same anchor
 *  (stable output for prerender) but different pages vary. */
export function moneyAnchor(target: string, seed: string): RelatedLink {
  const pool = ANCHOR_POOL[target] ?? ["learn more"];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return { target, anchor: pool[h % pool.length], type: "money" };
}

/**
 * The page that owns the head term "Somnath Dwarka Tour Package" (home). Every
 * Somnath–Dwarka spoke, guide and planner links up to it with the exact phrase
 * — the one deliberate exception to anchor rotation, because concentrating
 * that single anchor on one URL is what tells Google which page answers the
 * money query. Everything else keeps rotating.
 */
export const HEAD_TERM_HUB = "/";
export const HEAD_TERM_ANCHOR = "Somnath Dwarka tour package";

export type LinkContext = {
  self: string;
  /** Prepend the up-link to the head-term hub (home). */
  hub?: boolean;
  pillar?: { target: string; anchor: string };
  siblings?: RelatedLink[];
  /** which money page this page should funnel into */
  money?: keyof typeof MONEY_PAGES;
  extra?: RelatedLink[];
};

/**
 * The specific money pages a guide or spoke funnels into (an n-day package, a
 * destination's own package, its hotel page), as related links. The hub-level
 * money pages already get a link from every page; these feed the variants.
 */
export function moneyRelated(path: string, destination: string | null): RelatedLink[] {
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  return moneyLinksFor(slug, destination).map((m) => ({ ...m, type: "money" as const }));
}

/** Build the related-links set enforcing the SOP §8 minimum. */
export function buildRelatedLinks(ctx: LinkContext): RelatedLink[] {
  const out: RelatedLink[] = [];
  if (ctx.hub) out.push({ target: HEAD_TERM_HUB, anchor: HEAD_TERM_ANCHOR, type: "hub" });
  if (ctx.pillar) out.push({ ...ctx.pillar, type: "pillar" });
  if (ctx.money) out.push(moneyAnchor(MONEY_PAGES[ctx.money], ctx.self));
  if (ctx.siblings) out.push(...ctx.siblings.slice(0, 4));
  if (ctx.extra) out.push(...ctx.extra);
  // de-dupe by target, drop self-links
  const seen = new Set<string>();
  return out.filter((l) => {
    if (l.target === ctx.self || seen.has(l.target)) return false;
    seen.add(l.target);
    return true;
  });
}

/** QA: a page with zero inbound contextual links is an orphan (SOP §8). */
export function findOrphans(
  pages: { path: string }[],
  linksByPage: Record<string, RelatedLink[]>
): string[] {
  const inbound = new Set<string>();
  Object.values(linksByPage).forEach((links) =>
    links.forEach((l) => inbound.add(l.target))
  );
  return pages.map((p) => p.path).filter((path) => !inbound.has(path));
}

/** Mapping of legacy/broken internal URLs to their canonical equivalents (trailing slash form). */
const LEGACY_URL_MAP: Record<string, string> = {
  "/best-places-to-visit-in-dwarka/": "/dwarka/places/",
  "/best-diu-tourist-attractions-for-nature-history-lovers/": "/diu/",
  "/guides/how-to-reach/": "/guides/how-to-reach-dwarka/",
  "/guides/places-to-visit/": "/somnath/places/",
  // Neither guide exists; the places hubs list the places.
  "/guides/places-to-visit-in-somnath/": "/somnath/places/",
  "/guides/places-to-visit-in-dwarka/": "/dwarka/places/",
  "/somnath/places-to-visit/": "/somnath/places/",
  "/gujarat/": "/gujarat-tour-packages/",
  "/kutch/": "/kutch-tour-package/",
  "/sasan-gir/": "/gir/",
  "/sasan gir/": "/gir/",
  "/sasan%20gir/": "/gir/",
  "/somnath-to-dwarka-taxi/": "/somnath-dwarka-taxi-service/somnath-to-dwarka-taxi/",
  // Old root-level blog slugs still linked from guide bodies.
  "/triveni-sangam-somnath-trip-significance-location-travel-guide/": "/guides/triveni-sangam/",
  "/4-day-dwarka-somnath-gir-itinerary/": "/guides/4-day-dwarka-somnath-gir-itinerary/",
  "/5-day-dwarka-somnath-gir-itinerary/": "/guides/5-day-dwarka-somnath-gir-itinerary/",
  "/dwarka-to-nageshwar-temple-distance/": "/guides/dwarka-to-nageshwar-distance/",
  "/best-places-to-visit-near-sarangpur-hanuman-temple/": "/guides/best-places-to-visit-near-sarangpur-hanuman-temple/",
  "/plan/itinerary/2-day/": `${MONEY_PAGES.packages}2-days-1-night/`,
  "/plan/itinerary/3-day/": `${MONEY_PAGES.packages}3-days-2-nights/`,
  "/plan/itinerary/4-day/": `${MONEY_PAGES.packages}4-days-3-nights/`,
  "/plan/itinerary/5-day/": `${MONEY_PAGES.packages}5-days-4-nights/`,
  // Old URLs still linked from guide bodies that answer 404.
  "/darbar-hall-museum-junagadh/": "/guides/darbar-hall-museum-junagadh/",
  "/uparkot-fort-junagadh/": "/junagadh-girnar/uparkot-fort/",
  "/porbandar-tourism/": "/guides/porbandar-tourism/",
  "/dwarka-somnath-gir-tour-package-spiritual-wildlife-journey/": "/somnath-dwarka-gir-tour-package/",
  "/dwarka-somnath-porbandar-cab-tour-book-now/": "/somnath-dwarka-taxi-service/",
  "/most-beautiful-historical-places-in-gujarat/": "/heritage-tours-gujarat/",
  "/sasan-gir-to-somnath-distance-by-road-travel-time-and-best-route/": "/guides/somnath-to-gir-distance/",
  "/somnath-tour-package-for-family-couples-solo-travelers/": `${MONEY_PAGES.packages}for-family/`,
  "/tours/2-days-dwarka-tour-package/": `${MONEY_PAGES.packages}2-days-1-night/`,
  "/tours/7-days-saurashtra-darshan-tour/": "/gujarat-tour-packages/saurashtra-darshan/",
  // Guides merged into a place spoke, a places hub or a silo spoke, and
  // retired guides (src/config/placeHubs.ts, src/config/structure.ts): links
  // point straight at the page that now carries them, not at the 301.
  ...Object.fromEntries(
    Object.entries({ ...PLACE_GUIDE_MERGES, ...LISTICLE_GUIDE_MERGES, ...SPOKE_GUIDE_MERGES, ...GUIDE_REDIRECTS }).map(
      ([slug, to]) => [`/guides/${slug}/`, to]
    )
  ),
  // Twin spokes and /plan/ stubs (src/config/structure.ts).
  ...PATH_REDIRECTS,
};

/** Lower-cased keys, so a guide link with capital letters still finds its entry. */
const LEGACY_URL_MAP_LC: Record<string, string> = Object.fromEntries(
  Object.entries(LEGACY_URL_MAP).map(([k, v]) => [k.toLowerCase(), v])
);
const legacyTarget = (p: string): string | undefined => LEGACY_URL_MAP[p] ?? LEGACY_URL_MAP_LC[p.toLowerCase()];

/**
 * Guide bodies in the CMS carry links mangled by an earlier find-and-replace
 * that rewrote a prefix inside URLs which already had it, once per pass:
 * "/guides/how-to-reach-somnath/" became "/guides/how-to-reach-dwarka/-dwarka/-somnath/".
 * Each rule recovers the original target from what is left of it.
 */
const MANGLED_LINKS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^\/guides\/how-to-reach-dwarka\/(?:-dwarka\/)+(?:-([a-z0-9-]+)\/)?$/, (m) => `/guides/how-to-reach-${m[1] ?? "dwarka"}/`],
  [
    /^\/guides\/places-to-visit-in-somnath\/(?:-in-somnath\/)+(?:-([A-Za-z0-9-]+)\/)?$/,
    (m) => `/guides/places-to-visit-${(m[1] ?? "in-somnath").toLowerCase()}/`,
  ],
  [/^\/gujarat-tour-packages\/(?:-tour-packages\/)+$/, () => "/gujarat-tour-packages/"],
];

/** The live URL for an internal path: repairs mangled links and follows the legacy map. */
export function canonicalPath(path: string): string {
  if (!path.startsWith("/")) return path;
  let p = path.endsWith("/") ? path : `${path}/`;
  for (const [re, fix] of MANGLED_LINKS) {
    const m = p.match(re);
    if (m) {
      p = fix(m);
      break;
    }
  }
  // Follow the map to its end (an old slug may point at a guide that has
  // since merged into a place page), so a link never lands on a redirect.
  let mapped = legacyTarget(p);
  for (let i = 0; mapped && legacyTarget(mapped) && i < 5; i++) mapped = legacyTarget(mapped);
  return mapped ?? (p === `${path}/` ? path : p);
}

/** True when an internal path answers with a 301 (it must stay out of the sitemap and link lists). */
export const isRedirectedPath = (path: string): boolean => canonicalPath(path) !== path;

/** Rewrites legacy / 404 links within HTML content to clean canonical links. */
export function sanitizeHtmlLinks(html: string): string {
  if (!html) return html;
  return html
    // Absolute links to this site become root-relative.
    .replace(/https?:\/\/somnathdwarkatourpackage\.com(\/[^"'>\s]*)/g, "$1")
    .replace(/href=(["'])(\/[^"']*)\1/g, (_, _q, href: string) => `href="${canonicalPath(href)}"`);
}
