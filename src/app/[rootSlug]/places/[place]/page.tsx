import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata, placeSchema } from "@/src/lib/seo";
import CmsPage from "@/src/components/templates/cms/CmsPage";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import {
  RESERVED_ROOT_SLUGS,
  getPlace,
  getPlacesFor,
  getPublishedPlaces,
  resolveRootSlug,
} from "@/src/lib/content";
import { bool, descOf, faqOf, h1Of, list, relatedOf, s, titleOf } from "@/src/lib/cms";
import MergedPlacePage, { mergedPlaceMetadata } from "@/src/components/templates/places/MergedPlacePage";
import { getMergedPlaceGuide } from "@/src/lib/placeHubs";
import { placesHubPath } from "@/src/config/placeHubs";
import { findPlacePhoto } from "@/src/lib/placePhotos";
import { linkImage } from "@/src/components/shared/RelatedLinks";

/**
 * CMS place spoke — /{pillar}/places/{place}/ for pillars served by the root
 * dispatcher (Gir, Junagadh-Girnar, …). Somnath and Dwarka keep their own
 * seed-backed static routes, so their slugs are excluded from prerendering here.
 */
export const revalidate = 3600;

type Params = { params: Promise<{ rootSlug: string; place: string }> };

export async function generateStaticParams() {
  const places = await getPublishedPlaces();
  return places
    .filter((p) => !RESERVED_ROOT_SLUGS.has(String(p.parent_destination)))
    .map((p) => ({ rootSlug: String(p.parent_destination), place: String(p.slug) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { rootSlug, place } = await params;
  const path = `/${rootSlug}/places/${place}/`;
  const [doc, guide] = await Promise.all([getPlace(rootSlug, place), getMergedPlaceGuide(path)]);
  if (!doc) return {};
  if (guide) return mergedPlaceMetadata(guide, path, s(doc, "place") || s(doc, "title"));
  return buildMetadata({
    title: titleOf(doc),
    description: descOf(doc),
    path: `/${rootSlug}/places/${place}/`,
    noindex: bool(doc, "noindex"),
    canonicalOverride: s(doc, "canonical_override") || undefined,
  });
}

export default async function CmsPlacePage({ params }: Params) {
  const { rootSlug, place } = await params;

  const parent = await resolveRootSlug(rootSlug);
  if (!parent || parent.kind !== "pillar") notFound();

  const path = `/${rootSlug}/places/${place}/`;
  const [doc, guide, siblingDocs] = await Promise.all([
    getPlace(rootSlug, place),
    getMergedPlaceGuide(path),
    getPlacesFor(rootSlug),
  ]);
  if (!doc) notFound();

  const pillarName = s(parent.doc, "destination") || s(parent.doc, "title");
  const placeName = s(doc, "place") || s(doc, "title");
  const hubPath = placesHubPath(rootSlug);

  // The guide written for this place now lives here (its /guides/ URL 301s).
  if (guide) {
    const order = list<{ slug: string }>(parent.doc, "top_places").map((p) => p.slug);
    const siblings = siblingDocs
      .map((d) => ({ slug: String(d.slug), name: s(d, "place") || s(d, "title") }))
      .sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99))
      .map((d) => ({ name: d.name, path: `/${rootSlug}/places/${d.slug}/` }));
    const photo = findPlacePhoto(rootSlug, place);
    return (
      <MergedPlacePage
        guide={guide}
        destination={rootSlug}
        destinationName={pillarName}
        destinationPath={`/${rootSlug}/`}
        hubPath={hubPath}
        placeName={placeName}
        placePath={path}
        image={photo?.src || linkImage(`/${rootSlug}/`)}
        imageAlt={photo?.alt || placeName}
        siblings={siblings}
        fallbackFaq={faqOf(doc)}
      />
    );
  }

  return (
    <CmsPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: pillarName, path: `/${rootSlug}/` },
        { name: "Places to visit", path: hubPath },
        { name: placeName, path },
      ]}
      h1={h1Of(doc)}
      path={path}
      answerFirst={s(doc, "answer_first") || undefined}
      body={s(doc, "body") || undefined}
      faq={faqOf(doc)}
      related={buildRelatedLinks({
        self: path,
        pillar: { target: hubPath, anchor: `All places to visit in ${pillarName}` },
        money: "packages",
        extra: [
          { target: `/${rootSlug}/`, anchor: `${pillarName} travel guide`, type: "pillar" },
          ...moneyRelated(path, rootSlug),
          ...relatedOf(doc),
        ],
      })}
      ctaContext={s(doc, "place") || s(doc, "title")}
      extraSchema={placeSchema({ name: h1Of(doc), description: descOf(doc), path })}
    />
  );
}
