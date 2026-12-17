import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TempleInfo, { templeMetadata, templeExists } from "@/src/components/templates/TempleInfo";
import { SEED_TEMPLE_INFO } from "@/src/lib/seed/destinations";
import { PATH_REDIRECTS } from "@/src/config/structure";

export const revalidate = 3600;
type Params = { params: Promise<{ topic: string }> };

/* Prerenders the code topics; ones added through the CMS (site_temple_topics) render on first visit. */
export function generateStaticParams() {
  // Twin spokes 301 on request (src/config/structure.ts PATH_REDIRECTS); they are not prerendered.
  return SEED_TEMPLE_INFO.filter((t) => t.destination === "somnath" && !PATH_REDIRECTS[`/somnath/${t.slug}/`]).map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { topic } = await params;
  return templeMetadata("somnath", topic);
}

export default async function SomnathTopicPage({ params }: Params) {
  const { topic } = await params;
  if (!(await templeExists("somnath", topic))) notFound();
  return <TempleInfo destination="somnath" topic={topic} />;
}
