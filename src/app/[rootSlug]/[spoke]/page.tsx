import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { buildMetadata, touristTripSchema, placeSchema } from "@/src/lib/seo";
import CmsPage from "@/src/components/templates/cms/CmsPage";
import PackageDetailTemplate from "@/src/components/TourPackage/PackageDetailTemplate";
import { getDestinationTheme } from "@/src/components/templates/destination/themes";
import { DESTINATION_HUB_TEMPLATE_PAGE } from "@/src/components/templates/destination/content";
import { fillVars } from "@/src/components/templates/copy";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { PACKAGE_VARIANT_PAGE } from "@/src/app/somnath-dwarka-tour-package/[slug]/content";
import {
  DatasetTable,
  InclusionsExclusions,
  ItineraryDays,
  TempleTimings,
} from "@/src/components/templates/cms/blocks";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import { getMergedSpokeGuide } from "@/src/lib/placeHubs";
import { MergedSpokePage, mergedGuideMetadata } from "@/src/components/templates/MergedGuidePage";
import { linkImage } from "@/src/components/shared/RelatedLinks";
import { GUIDE_PILLARS, GUJARAT_HUB, HUB_DESTINATION } from "@/src/config/structure";
import {
  RESERVED_ROOT_SLUGS,
  getDataPageBySlug,
  getHubBySlug,
  getHubSpoke,
  getPublishedDataPages,
  getPublishedHubSpokes,
  getPublishedPillarSpokes,
  getPublishedTemples,
  getPillarSpoke,
  getTempleBySlug,
  resolveRootSlug,
} from "@/src/lib/content";
import {
  bool,
  descOf,
  faqOf,
  packageDescOf,
  h1Of,
  list,
  relatedOf,
  s,
  titleOf,
  verifiedValue,
  type Doc,
} from "@/src/lib/cms";
import { cmsBreakdown } from "@/src/utils/durationBreakdown";

/**
 * Depth-2 dispatcher (SOP §3). What a spoke *is* depends on its parent hub:
 * /temples/{slug}/ is a temple, /data/{slug}/ is a research asset, any other
 * hub's child is a money/info variant, and a pillar's child is a topic spoke.
 *
 * `/{pillar}/places/{place}/` is served by the sibling static `places` folder,
 * which takes precedence over this dynamic segment.
 */
export const revalidate = 3600;

type Params = { params: Promise<{ rootSlug: string; spoke: string }> };

type Resolved =
  | { kind: "hub-spoke"; doc: Doc; hubTitle: string; hubKind: string }
  | { kind: "temple"; doc: Doc }
  | { kind: "data"; doc: Doc }
  | { kind: "pillar-spoke"; doc: Doc; pillarTitle: string };

async function resolve(rootSlug: string, spoke: string): Promise<Resolved | null> {
  let parent = null;
  if (rootSlug === "temples") {
    const hub = await getHubBySlug("temples");
    if (hub) parent = { kind: "hub" as const, doc: hub };
  } else {
    parent = await resolveRootSlug(rootSlug);
  }
  if (!parent) return null;

  if (parent.kind === "hub") {
    const kind = s(parent.doc, "hub_kind");
    if (kind === "temples") {
      const doc = await getTempleBySlug(spoke);
      return doc ? { kind: "temple", doc } : null;
    }
    if (kind === "data") {
      const doc = await getDataPageBySlug(spoke);
      return doc ? { kind: "data", doc } : null;
    }
    const doc = await getHubSpoke(rootSlug, spoke);
    return doc ? { kind: "hub-spoke", doc, hubTitle: s(parent.doc, "title"), hubKind: kind } : null;
  }

  if (parent.kind === "pillar") {
    const doc = await getPillarSpoke(rootSlug, spoke);
    return doc ? { kind: "pillar-spoke", doc, pillarTitle: s(parent.doc, "destination") || s(parent.doc, "title") } : null;
  }

  return null;
}

/**
 * A money spoke is a package page, so it gets a package-shaped description; the
 * hub's standfirst (site_destination_hubs, editable through the CMS) is its fallback.
 */
async function spokeDescription(found: Resolved, rootSlug: string) {
  const isMoney = found.kind === "hub-spoke" && s(found.doc, "spoke_kind") === "money";
  return isMoney ? packageDescOf(found.doc, (await getDestinationTheme(rootSlug)).standfirst) : descOf(found.doc);
}

export async function generateStaticParams() {
  const [hubSpokes, temples, dataPages, pillarSpokes] = await Promise.all([
    getPublishedHubSpokes(),
    getPublishedTemples(),
    getPublishedDataPages(),
    getPublishedPillarSpokes(),
  ]);

  return [
    ...hubSpokes.map((d) => ({ rootSlug: String(d.hub), spoke: String(d.slug) })),
    ...temples.map((d) => ({ rootSlug: "temples", spoke: String(d.slug) })),
    ...dataPages.map((d) => ({ rootSlug: "data", spoke: String(d.slug) })),
    // Somnath and Dwarka topic spokes are served by their own static folders.
    ...pillarSpokes
      .filter((d) => !RESERVED_ROOT_SLUGS.has(String(d.destination)))
      .map((d) => ({ rootSlug: String(d.destination), spoke: String(d.slug) })),
  ];
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { rootSlug, spoke } = await params;
  if (rootSlug === "somnath" && spoke === "places-to-visit") return {};
  const found = await resolve(rootSlug, spoke);
  if (!found) return {};
  const d = found.doc;
  const guide = await getMergedSpokeGuide(`/${rootSlug}/${spoke}/`);
  if (guide) return mergedGuideMetadata(guide, `/${rootSlug}/${spoke}/`, titleOf(d), s(d, "title"));
  return buildMetadata({
    title: titleOf(d),
    description: await spokeDescription(found, rootSlug),
    path: `/${rootSlug}/${spoke}/`,
    noindex: bool(d, "noindex"),
    canonicalOverride: s(d, "canonical_override") || undefined,
  });
}

export default async function SpokePage({ params }: Params) {
  const { rootSlug, spoke } = await params;
  if (rootSlug === "somnath" && spoke === "places-to-visit") {
    permanentRedirect("/somnath/");
  }
  const found = await resolve(rootSlug, spoke);
  if (!found) notFound();

  const d = found.doc;
  const path = `/${rootSlug}/${spoke}/`;
  const parentPath = `/${rootSlug}/`;

  const parentName =
    found.kind === "hub-spoke"
      ? found.hubTitle
      : found.kind === "pillar-spoke"
        ? found.pillarTitle
        : found.kind === "temple"
          ? "Temples of Gujarat"
          : "Data & research";

  const crumbs = [
    { name: "Home", path: "/" },
    // A package under a destination hub: Home › Gujarat › hub › package.
    ...(found.kind === "hub-spoke" && HUB_DESTINATION[rootSlug] ? [GUJARAT_HUB] : []),
    { name: parentName, path: parentPath },
    { name: s(d, "title"), path },
  ];

  // The guide written for this topic now lives here (its /guides/ URL 301s).
  const guide = await getMergedSpokeGuide(path);
  if (guide) {
    const area = found.kind === "pillar-spoke" ? parentName : s(d, "title");
    return (
      <MergedSpokePage
        guide={guide}
        path={path}
        parent={{ name: parentName, path: parentPath }}
        topicName={s(d, "title")}
        areaName={area}
        destination={rootSlug in GUIDE_PILLARS ? rootSlug : null}
        image={{ src: linkImage(parentPath), alt: parentName }}
        extraSchema={found.kind === "temple" ? placeSchema({ name: h1Of(d), description: descOf(d), path }) : null}
      />
    );
  }

  const related = buildRelatedLinks({
    self: path,
    pillar: { target: parentPath, anchor: parentName },
    money: found.kind === "hub-spoke" ? "packages" : undefined,
    extra: [...(found.kind === "pillar-spoke" ? moneyRelated(path, rootSlug) : []), ...relatedOf(d)],
  });

  const price = verifiedValue(d, "price_from");
  const isMoney = found.kind === "hub-spoke" && s(d, "spoke_kind") === "money";

  const description = await spokeDescription(found, rootSlug);
  const extraSchema = isMoney
    ? touristTripSchema({
        name: h1Of(d),
        description,
        path,
        ...(price ? { price: Number(price) || undefined } : {}),
      })
    : found.kind === "temple"
      ? placeSchema({ name: h1Of(d), description: descOf(d), path })
      : null;

  // A destination hub's money spoke is a package, so it opens the same
  // package-detail page the circuit hubs use rather than the generic CMS shell.
  if (found.kind === "hub-spoke" && found.hubKind === "destination" && isMoney) {
    const [theme, hubCopy, variantCopy] = await Promise.all([
      getDestinationTheme(rootSlug),
      getPageContent(DESTINATION_HUB_TEMPLATE_PAGE),
      getPageContent(PACKAGE_VARIANT_PAGE),
    ]);
    const tv = { name: theme.name };
    const itinerary = list<{
      day: number;
      title: string;
      description?: string;
      steps?: { time: string; activity: string }[];
      dayDuration?: string;
      dayActivity?: string;
    }>(d, "itinerary_days");
    const inclusions = list<string>(d, "inclusions").filter(Boolean);
    const inclusionText = inclusions.join(" ");
    const gallery = theme.photo
      ? [{ image: theme.photo, alt: fillVars(hubCopy.packagePage.imageAlt, tv) }]
      : [];

    /**
     * Where this trip goes, for the route map. Read off the variant slug, which
     * is the only routing fact these records carry: "from-rajkot" really does
     * mean Rajkot to the destination, and "with-diu" really does add Diu. Any
     * other variant is just the destination itself — no day plan is invented.
     */
    const titleCase = (t: string) =>
      t.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
    const routePlaces = spoke.startsWith("from-")
      ? [titleCase(spoke.slice(5)), theme.name]
      : spoke.startsWith("with-")
        ? [theme.name, titleCase(spoke.slice(5))]
        : [theme.name];

    return (
      <PackageDetailTemplate
        pkg={{
          slug: spoke,
          h1: h1Of(d),
          duration: s(d, "duration"),
          price_from: Number(price || 0),
          // Only a verified CMS price reaches the page, so nothing is invented.
          price_verified: Boolean(price),
          answer_first: s(d, "answer_first"),
          meta_description: description,
          body: s(d, "body") || undefined,
          highlights: [],
          itinerary: itinerary.map((x) => ({
            day: x.day,
            title: x.title,
            description: x.description || "",
            stops: [],
            steps: Array.isArray(x.steps) ? x.steps : [],
            dayDuration: x.dayDuration || "",
            dayActivity: x.dayActivity || "",
          })),
          inclusions,
          exclusions: list<string>(d, "exclusions").filter(Boolean),
          faq: faqOf(d),
          heroImage: gallery[0] ?? null,
          childImages: gallery.slice(1),
          transfer_included: true,
          stay_included: /hotel|night/i.test(inclusionText),
          breakfast_included: /breakfast/i.test(inclusionText),
          sightseeing_included: true,
          policies: [],
          routePlaces,
          location: fillVars(hubCopy.packagePage.location, tv),
        }}
        path={path}
        crumbs={crumbs}
        related={related}
        breakdown={
          cmsBreakdown(d.durationbreakdown) ??
          itinerary.map((x, i) => ({
            id: `stop-${i}`,
            days: 1,
            place: x.title || theme.name,
          }))
        }
        overviewHeading={fillVars(hubCopy.packagePage.overviewHeading, tv)}
        assurance={hubCopy.packagePage.assurance}
        labels={variantCopy.labels}
        ratings={variantCopy.ratings}

      />
    );
  }

  return (
    <CmsPage
      crumbs={crumbs}
      h1={h1Of(d)}
      path={path}
      answerFirst={s(d, "answer_first") || undefined}
      body={s(d, "body") || undefined}
      faq={faqOf(d)}
      related={related}
      ctaContext={s(d, "title")}
      ctaTitle={isMoney ? "Plan this trip" : undefined}
      extraSchema={extraSchema}
    >
      {found.kind === "hub-spoke" ? (
        <>
          <ItineraryDays days={list(d, "itinerary_days")} />
          <InclusionsExclusions inclusions={list(d, "inclusions")} exclusions={list(d, "exclusions")} />
        </>
      ) : null}

      {found.kind === "temple" ? (
        <TempleTimings
          rows={list(d, "timings_table")}
          verified={bool(d, "timings_verified")}
          sourceUrl={s(d, "official_source_url") || undefined}
        />
      ) : null}

      {found.kind === "data" ? (
        <DatasetTable
          rows={list(d, "rows")}
          methodology={s(d, "methodology") || undefined}
          lastUpdated={s(d, "last_updated") || undefined}
          sourceNote={s(d, "source_note") || undefined}
        />
      ) : null}
    </CmsPage>
  );
}
