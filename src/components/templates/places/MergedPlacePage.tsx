import MergedGuidePage, { mergedGuideMetadata } from "@/src/components/templates/MergedGuidePage";
import { placeSchema } from "@/src/lib/seo";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import { s, type Doc } from "@/src/lib/cms";

/*
  A place spoke that carries the full guide written for the same place
  (src/config/placeHubs.ts PLACE_GUIDE_MERGES). The place keeps its URL under
  the destination's places hub; /guides/{slug}/ 301s here.
*/

type Faq = { question: string; answer: string };

/** Title and description come from the guide, which is what ranks for the place. */
export function mergedPlaceMetadata(guide: Doc, path: string, fallbackTitle: string) {
  return mergedGuideMetadata(guide, path, fallbackTitle, "Places to visit");
}

export default function MergedPlacePage({
  guide,
  destination,
  destinationName,
  destinationPath,
  hubPath,
  placeName,
  placePath,
  image,
  imageAlt,
  siblings,
  fallbackFaq = [],
}: {
  guide: Doc;
  /** pillar slug, e.g. "dwarka" */
  destination: string;
  destinationName: string;
  destinationPath: string;
  hubPath: string;
  placeName: string;
  placePath: string;
  image: string;
  imageAlt: string;
  siblings: { name: string; path: string }[];
  fallbackFaq?: Faq[];
}) {
  const description = (guide.meta as { description?: string } | undefined)?.description || s(guide, "subContent");
  const related = buildRelatedLinks({
    self: placePath,
    pillar: { target: hubPath, anchor: `All places to visit in ${destinationName}` },
    siblings: siblings
      .filter((x) => x.path !== placePath)
      .slice(0, 3)
      .map((x) => ({ target: x.path, anchor: x.name, type: "sibling" as const })),
    extra: [
      ...moneyRelated(placePath, destination),
      { target: destinationPath, anchor: `${destinationName} travel guide`, type: "pillar" },
    ],
  });

  return (
    <MergedGuidePage
      guide={guide}
      crumbs={[
        { name: "Home", path: "/" },
        { name: destinationName, path: destinationPath },
        { name: "Places to visit", path: hubPath },
        { name: placeName, path: placePath },
      ]}
      path={placePath}
      topicName={placeName}
      areaName={destinationName}
      // The place photo, not the guide's thumbnail (those carry title text).
      image={image ? { src: image, alt: imageAlt || placeName } : undefined}
      related={related}
      fallbackFaq={fallbackFaq}
      extraSchema={placeSchema({ name: placeName, description, path: placePath, image: image || s(guide, "image") || undefined })}
    />
  );
}
