import {
  SITEMAP_SECTIONS,
  XML_HEADERS,
  getSitemapUrls,
  sitemapSection,
  urlsetXml,
  type SitemapSection,
} from "@/src/lib/sitemapEntries";

/** One silo's sitemap, e.g. /sitemaps/guides.xml (listed by the index at /sitemap.xml). */
export const revalidate = 3600;

export function generateStaticParams() {
  return SITEMAP_SECTIONS.map((section) => ({ file: `${section}.xml` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const section = /^([a-z]+)\.xml$/.exec(file)?.[1] as SitemapSection | undefined;
  if (!section || !SITEMAP_SECTIONS.includes(section)) return new Response("Not found", { status: 404 });
  const urls = (await getSitemapUrls()).filter((u) => sitemapSection(u.url) === section);
  return new Response(urlsetXml(urls), { headers: XML_HEADERS });
}
