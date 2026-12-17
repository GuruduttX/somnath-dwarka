import type { MetadataRoute } from "next";
import { SITE_URL } from "@/src/config/site";
import { STATIC_ROUTES } from "@/src/config/routes";
import { getSitemapEntries } from "@/src/lib/content";
import { getLiveSeedRoutePaths } from "@/src/lib/liveRoutes";
import { SEED_AUTHOR } from "@/src/lib/seed/destinations";
import { publishedCustomPagesForSitemap } from "@/src/lib/customPages";
import { hiddenPagePaths } from "@/src/lib/pages/visibility";
import { isRedirectedPath } from "@/src/lib/links";
import { GUIDE_PILLARS } from "@/src/config/structure";

/**
 * Every URL the XML sitemaps list (SOP §11): only index,follow canonical URLs;
 * excludes noindex and anything that 301s; auto-updates on publish. Dynamic
 * spokes come from the CMS via getSitemapEntries.
 */
export async function getSitemapUrls(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const seen = new Set<string>();
  const add = (arr: MetadataRoute.Sitemap, path: string, entry: Omit<MetadataRoute.Sitemap[number], "url">) => {
    // A URL that 301s (merged twin, legacy path) never goes in the sitemap.
    if (seen.has(path) || isRedirectedPath(path)) return;
    seen.add(path);
    arr.push({ url: `${SITE_URL}${path}`, ...entry });
  };

  const out: MetadataRoute.Sitemap = [];

  // The author page is noindex until its bio is verified; submitting a noindex
  // URL is a Search Console error, so it joins the sitemap when it joins the index.
  const excluded = new Set(SEED_AUTHOR.bio_verified ? [] : ["/author/harsh-rawat/"]);
  // Code-built pages hidden through the CMS (they answer 404 or redirect).
  for (const path of await hiddenPagePaths()) excluded.add(path);

  STATIC_ROUTES.filter((r) => !excluded.has(r.path)).forEach((r) =>
    add(out, r.path, { lastModified: now, changeFrequency: r.changeFreq ?? "monthly", priority: r.priority ?? 0.5 })
  );

  // Seed-backed spokes, as edited through the CMS (added items join, removed ones leave).
  (await getLiveSeedRoutePaths()).forEach((path) =>
    add(out, path, { lastModified: now, changeFrequency: "weekly", priority: 0.6 })
  );

  // Live CMS entries (packages, guides) — override/extend the seed set.
  try {
    const entries = await getSitemapEntries();
    entries.forEach((e) =>
      add(out, e.path, { lastModified: e.lastModified ?? now, changeFrequency: "weekly", priority: 0.6 })
    );
  } catch {
    // DB unreachable at build — ship the static + seed sitemap.
  }

  // Custom pages made through the Claude connector (never throws).
  (await publishedCustomPagesForSitemap()).forEach((e) =>
    add(out, e.path, { lastModified: e.lastModified ?? now, changeFrequency: "monthly", priority: 0.5 })
  );

  return out;
}

/*
  The sitemap is split by silo (/sitemaps/{section}.xml, listed by the index
  at /sitemap.xml) so Search Console reports indexing per section: packages,
  taxi, hotels, destinations, guides and the rest.
*/
export const SITEMAP_SECTIONS = ["packages", "taxi", "hotels", "destinations", "guides", "pages"] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];

const DESTINATION_ROOTS = new Set([...Object.keys(GUIDE_PILLARS), "temples", "festivals", "plan", "circuits"]);

export function sitemapSection(url: string): SitemapSection {
  const path = url.replace(/^https?:\/\/[^/]+/, "");
  const first = path.split("/").filter(Boolean)[0] ?? "";
  if (first === "guides") return "guides";
  if (first === "hotels") return "hotels";
  if (first.endsWith("-taxi-service")) return "taxi";
  if (/tour-packages?$|tours?(-|$)|-tours-/.test(first)) return "packages";
  if (DESTINATION_ROOTS.has(first)) return "destinations";
  return "pages";
}

export const sectionSitemapPath = (section: SitemapSection) => `/sitemaps/${section}.xml`;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const isoDate = (d: MetadataRoute.Sitemap[number]["lastModified"]) =>
  d ? new Date(d).toISOString() : undefined;

export function urlsetXml(entries: MetadataRoute.Sitemap): string {
  const rows = entries.map((e) => {
    const lastmod = isoDate(e.lastModified);
    return [
      "<url>",
      `<loc>${esc(e.url)}</loc>`,
      lastmod ? `<lastmod>${lastmod}</lastmod>` : "",
      e.changeFrequency ? `<changefreq>${e.changeFrequency}</changefreq>` : "",
      e.priority !== undefined ? `<priority>${e.priority}</priority>` : "",
      "</url>",
    ].join("");
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

export function sitemapIndexXml(items: { loc: string; lastmod?: string }[]): string {
  const rows = items.map(
    (i) => `<sitemap><loc>${esc(i.loc)}</loc>${i.lastmod ? `<lastmod>${i.lastmod}</lastmod>` : ""}</sitemap>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</sitemapindex>\n`;
}

/** Newest lastmod among a set of entries, for the index. */
export function newest(entries: MetadataRoute.Sitemap): string | undefined {
  const times = entries.map((e) => (e.lastModified ? new Date(e.lastModified).getTime() : 0)).filter(Boolean);
  return times.length ? new Date(Math.max(...times)).toISOString() : undefined;
}

export const XML_HEADERS = { "Content-Type": "application/xml; charset=utf-8" };
