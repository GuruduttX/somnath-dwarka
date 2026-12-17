import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlacesHubTemplate, { placesHubMetadata } from "@/src/components/templates/places/PlacesHubTemplate";
import { getPlacesHub } from "@/src/lib/placeHubs";
import { RESERVED_ROOT_SLUGS, getPublishedPlaces, resolveRootSlug } from "@/src/lib/content";

/*
  /{pillar}/places/ for pillars served by the root dispatcher (Gir,
  Junagadh-Girnar, …): the hub over that pillar's place spokes. A pillar gets
  its hub as soon as it has one published place, so no place spoke is left
  without the level above it.
*/
export const revalidate = 3600;

type Params = { params: Promise<{ rootSlug: string }> };

export async function generateStaticParams() {
  const places = await getPublishedPlaces();
  const pillars = new Set(
    places.map((p) => String(p.parent_destination)).filter((d) => d && !RESERVED_ROOT_SLUGS.has(d))
  );
  return [...pillars].map((rootSlug) => ({ rootSlug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { rootSlug } = await params;
  return placesHubMetadata(rootSlug);
}

export default async function CmsPlacesHubPage({ params }: Params) {
  const { rootSlug } = await params;
  const parent = await resolveRootSlug(rootSlug);
  if (!parent || parent.kind !== "pillar") notFound();
  if (!(await getPlacesHub(rootSlug))) notFound();
  return <PlacesHubTemplate destination={rootSlug} />;
}
