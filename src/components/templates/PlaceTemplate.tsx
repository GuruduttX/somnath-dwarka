import { buildMetadata, placeSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import PageHeader from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";
import { ArrowRight, MapPin } from "lucide-react";
import Section from "@/src/components/shared/Section";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks, { linkImage } from "@/src/components/shared/RelatedLinks";
import FactTag from "@/src/components/shared/FactTag";
import VerifyStamp from "@/src/components/shared/VerifyStamp";
import JsonLd from "@/src/components/seo/JsonLd";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import { destinationPath, destinationPlacePath } from "@/src/lib/destinationRoutes";
import { getDatasetItem } from "@/src/lib/datasets/store";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { PILLARS_DATASET } from "@/src/lib/cms-groups/destinations";
import { PLACE_TEMPLATE_PAGE } from "./destination/content";
import { fillVars } from "./copy";
import MergedPlacePage, { mergedPlaceMetadata } from "./places/MergedPlacePage";
import { getMergedPlaceGuide } from "@/src/lib/placeHubs";
import { placesHubPath } from "@/src/config/placeHubs";

/*
  /somnath/places/<place>/ and /dwarka/places/<place>/. The place is an entry of
  top_places in the destination's site_destination_pillars item; the words
  around it are the "place-template" page copy. Both are editable through the CMS.
*/

async function getPlace(destination: string, place: string) {
  const d = await getDatasetItem(PILLARS_DATASET, destination);
  const p = d?.top_places.find((x) => x.slug === place);
  return d && p ? { d, p } : null;
}

const varsOf = (d: { destination: string; how_to_reach: string }, p: { name: string; blurb: string }) => ({
  place: p.name,
  destination: d.destination,
  blurb: p.blurb,
  how_to_reach: d.how_to_reach,
});

export async function placeExists(destination: string, place: string) {
  return !!(await getPlace(destination, place));
}

export async function placeMetadata(destination: string, place: string) {
  const path = destinationPlacePath(destination, place);
  const [found, c, guide] = await Promise.all([
    getPlace(destination, place),
    getPageContent(PLACE_TEMPLATE_PAGE),
    getMergedPlaceGuide(path),
  ]);
  if (!found) return {};
  if (guide) return mergedPlaceMetadata(guide, path, found.p.name);
  const v = varsOf(found.d, found.p);
  return buildMetadata({
    title: fillVars(c.metaTitle, v),
    description: fillVars(c.metaDescription, v),
    path: destinationPlacePath(destination, place),
  });
}

export default async function PlaceTemplate({ destination, place }: { destination: string; place: string }) {
  const selfPath = destinationPlacePath(destination, place);
  const [found, c, guide] = await Promise.all([
    getPlace(destination, place),
    getPageContent(PLACE_TEMPLATE_PAGE),
    getMergedPlaceGuide(selfPath),
  ]);
  if (!found) return null;
  const { d, p } = found;
  const v = varsOf(d, p);
  const parentPath = destinationPath(destination);
  const hubPath = placesHubPath(destination);

  // CMS place rows may carry a photo; the seed type does not declare it.
  const placePhoto = p as typeof p & { image?: string; image_alt?: string };
  const faq = c.faq.map((f) => ({ question: fillVars(f.question, v), answer: fillVars(f.answer, v) }));
  const siblings = d.top_places.map((x) => ({ name: x.name, path: destinationPlacePath(destination, x.slug) }));

  // The guide written for this place now lives here (its /guides/ URL 301s).
  if (guide) {
    return (
      <MergedPlacePage
        guide={guide}
        destination={destination}
        destinationName={d.destination}
        destinationPath={parentPath}
        hubPath={hubPath}
        placeName={p.name}
        placePath={selfPath}
        image={placePhoto?.image || linkImage(parentPath)}
        imageAlt={placePhoto?.image_alt || p.name}
        siblings={siblings}
        fallbackFaq={faq}
      />
    );
  }

  const related = buildRelatedLinks({
    self: selfPath,
    pillar: { target: hubPath, anchor: `All places to visit in ${d.destination}` },
    money: "packages",
    siblings: siblings
      .filter((x) => x.path !== selfPath)
      .slice(0, 3)
      .map((x) => ({ target: x.path, anchor: x.name, type: "sibling" as const })),
    extra: [{ target: parentPath, anchor: fillVars(c.pillarAnchor, v), type: "pillar" }, ...moneyRelated(selfPath, destination)],
  });

  return (
    <PageShell
      crumbs={[
        { name: "Home", path: "/" },
        { name: d.destination, path: parentPath },
        { name: "Places to visit", path: hubPath },
        { name: p.name, path: selfPath },
      ]}
    >
      {/* EMI place header: name, the town, the answer, and the place photo
          (or the town's) beside it. */}
      <PageHeader
        title={p.name}
        meta={
          <span className="inline-flex items-center gap-1 font-semibold text-[#1a1a1a]">
            <MapPin size={14} aria-hidden="true" /> {d.destination}, Gujarat
          </span>
        }
        lead={fillVars(c.answerFirst, v)}
        actions={
          <EnquireButton service={fillVars(c.ctaContext, v)}>
            Plan a trip here <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
        }
        image={{
          src: placePhoto?.image || linkImage(parentPath),
          alt: placePhoto?.image_alt || p.name,
          caption: p.name,
          sub: d.destination,
        }}
      />

      <Section id="reach" title={c.reachTitle}>
        <p className="text-gray-700">{d.how_to_reach}</p>
        <div className="mt-2">
          <VerifyStamp fact={{ key: "place", label: c.verifyLabel, value: "", verify: false }} />
        </div>
      </Section>

      <Section id="significance" title={c.significanceTitle}>
        <div className="mb-2"><FactTag type="faith" /></div>
        <p className="text-gray-700">{d.significance}</p>
      </Section>

      <Faq items={faq} heading={fillVars(c.faqHeading, v)} />
      <CtaBand context={fillVars(c.ctaContext, v)} />
      <RelatedLinks links={related} />

      <JsonLd
        data={placeSchema({
          name: p.name,
          description: p.blurb,
          path: selfPath,
        })}
      />
    </PageShell>
  );
}
