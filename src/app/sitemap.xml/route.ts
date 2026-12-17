import { SITE_URL } from "@/src/config/site";
import {
  SITEMAP_SECTIONS,
  XML_HEADERS,
  getSitemapUrls,
  newest,
  sectionSitemapPath,
  sitemapIndexXml,
  sitemapSection,
} from "@/src/lib/sitemapEntries";

/**
 * /sitemap.xml is a sitemap index: one child sitemap per silo
 * (/sitemaps/{section}.xml). The URL Search Console and robots.txt already
 * know stays the same.
 */
export const revalidate = 3600;

export async function GET() {
  const urls = await getSitemapUrls();
  const items = SITEMAP_SECTIONS.map((section) => {
    const entries = urls.filter((u) => sitemapSection(u.url) === section);
    return entries.length ? { loc: `${SITE_URL}${sectionSitemapPath(section)}`, lastmod: newest(entries) } : null;
  }).filter((i): i is { loc: string; lastmod: string | undefined } => i !== null);
  return new Response(sitemapIndexXml(items), { headers: XML_HEADERS });
}
