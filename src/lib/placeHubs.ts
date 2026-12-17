import { cache } from "react";
import { getDatasetItem } from "@/src/lib/datasets/store";
import { PILLARS_DATASET } from "@/src/lib/cms-groups/destinations";
import { getGuideBySlug, getPillarBySlug, getPlacesFor } from "@/src/lib/content";
import { findPlacePhoto } from "@/src/lib/placePhotos";
import { SPOKE_GUIDE_FOR } from "@/src/config/structure";
import { linkImage } from "@/src/components/shared/RelatedLinks";
import { list, s, type Doc } from "@/src/lib/cms";
import {
  PLACE_GUIDE_FOR,
  PLACES_HUBS,
  genericPlacesHub,
  isPlacesHubDestination,
  placesHubPath,
  type PlacesHubConfig,
} from "@/src/config/placeHubs";

/*
  Data behind the places hubs (/{destination}/places/). Somnath and Dwarka keep
  their places in the site_destination_pillars dataset; Gir and Junagadh keep
  them as published `place` items under their destination record. Both are
  read into one shape so the hub template does not care which.
*/

export type HubPlace = {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  imageAlt: string;
  path: string;
};

export type HubGuide = { slug: string; title: string; image?: string; path: string };

export type KeyDistance = { from: string; to: string; distance?: string; duration?: string };

export type PlacesHubData = {
  config: PlacesHubConfig;
  path: string;
  pillarPath: string;
  places: HubPlace[];
  bestTime: string;
  howToReach: string;
  distances: KeyDistance[];
  /** The listicle guide merged into this hub (published), or null. */
  listicle: Doc | null;
  /** Published guides named by the hub config, by slug. */
  guides: Record<string, HubGuide>;
  updatedAt?: string;
};

type RawPlace = { slug: string; name: string; blurb?: string; image?: string; image_alt?: string };

const placeImage = (destination: string, p: RawPlace) =>
  p.image || findPlacePhoto(destination, p.slug)?.src || linkImage(`/${destination}/`);

async function readDestination(destination: string) {
  if (destination === "somnath" || destination === "dwarka") {
    const d = await getDatasetItem(PILLARS_DATASET, destination);
    if (!d) return null;
    return {
      name: d.destination,
      places: d.top_places as RawPlace[],
      bestTime: d.best_time,
      howToReach: d.how_to_reach,
      distances: d.key_distances as KeyDistance[],
      updatedAt: undefined as string | undefined,
    };
  }
  const [pillar, docs] = await Promise.all([getPillarBySlug(destination), getPlacesFor(destination)]);
  if (!pillar) return null;
  // The pillar's top_places sets the order and the blurbs; a place spoke only
  // joins the hub when its own `place` item is published.
  const order = list<RawPlace>(pillar, "top_places");
  const published = new Map(docs.map((d) => [String(d.slug), d]));
  const places: RawPlace[] = [
    ...order.filter((p) => published.has(p.slug)),
    ...docs
      .filter((d) => !order.some((p) => p.slug === d.slug))
      .map((d) => ({ slug: String(d.slug), name: s(d, "place") || s(d, "title"), blurb: s(d, "meta_description") })),
  ].map((p) => {
    const doc = published.get(p.slug);
    return { ...p, name: (doc && s(doc, "place")) || p.name, blurb: p.blurb || (doc ? s(doc, "meta_description") : "") };
  });
  return {
    name: s(pillar, "destination") || s(pillar, "title"),
    places,
    bestTime: s(pillar, "best_time"),
    howToReach: s(pillar, "how_to_reach"),
    distances: list<KeyDistance>(pillar, "key_distances"),
    updatedAt: pillar.updatedAt ? new Date(String(pillar.updatedAt)).toISOString() : undefined,
  };
}

/** Everything one places hub renders, or null when the destination has no places. */
export const getPlacesHub = cache(async (destination: string): Promise<PlacesHubData | null> => {
  const d = await readDestination(destination);
  if (!d || !d.places.length) return null;
  const config = isPlacesHubDestination(destination)
    ? PLACES_HUBS[destination]
    : genericPlacesHub(destination, d.name, d.places);

  const guideSlugs = [
    ...config.moreGuides.map((g) => g.slug),
    ...config.groups.flatMap((g) => (g.guides ?? []).map((x) => x.slug)),
  ];
  const [listicle, ...guideDocs] = await Promise.all([
    config.listicleGuide ? getGuideBySlug(config.listicleGuide) : Promise.resolve(null),
    ...guideSlugs.map((slug) => getGuideBySlug(slug)),
  ]);
  const guides: Record<string, HubGuide> = {};
  guideDocs.forEach((g, i) => {
    if (!g) return;
    const doc = g as Doc;
    guides[guideSlugs[i]] = {
      slug: guideSlugs[i],
      title: s(doc, "title"),
      image: s(doc, "image") || undefined,
      path: `/guides/${guideSlugs[i]}/`,
    };
  });

  return {
    config,
    path: placesHubPath(destination),
    pillarPath: `/${destination}/`,
    places: d.places.map((p) => ({
      slug: p.slug,
      name: p.name,
      blurb: p.blurb ?? "",
      image: placeImage(destination, p),
      imageAlt: p.image_alt || p.name,
      path: `/${destination}/places/${p.slug}/`,
    })),
    bestTime: d.bestTime,
    howToReach: d.howToReach,
    distances: d.distances ?? [],
    listicle: (listicle as Doc | null) ?? null,
    guides,
    updatedAt: d.updatedAt,
  };
});

/** Fills {best_time}, {how_to_reach} and {count} from the destination's own record. */
export function fillHubTokens(text: string, data: Pick<PlacesHubData, "bestTime" | "howToReach" | "places">): string {
  return text
    .replace(/\{best_time\}/g, data.bestTime)
    .replace(/\{how_to_reach\}/g, data.howToReach)
    .replace(/\{count\}/g, String(data.places.length));
}

/** The guide whose content a place spoke now carries (published), or null. */
export const getMergedPlaceGuide = cache(async (placePath: string): Promise<Doc | null> => {
  const slug = PLACE_GUIDE_FOR[placePath];
  if (!slug) return null;
  return ((await getGuideBySlug(slug)) as Doc | null) ?? null;
});

/** The guide whose content a silo spoke now carries (src/config/structure.ts), or null. */
export const getMergedSpokeGuide = cache(async (spokePath: string): Promise<Doc | null> => {
  const slug = SPOKE_GUIDE_FOR[spokePath];
  if (!slug) return null;
  return ((await getGuideBySlug(slug)) as Doc | null) ?? null;
});
