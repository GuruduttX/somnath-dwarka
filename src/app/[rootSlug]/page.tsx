import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { buildMetadata, touristTripSchema } from "@/src/lib/seo";
import { getDestinationTheme } from "@/src/components/templates/destination/themes";

/** Legacy root-level URLs that should permanently 301 redirect to canonical destinations. */
const LEGACY_ROOT_REDIRECTS: Record<string, string> = {
  "best-places-to-visit-in-dwarka": "/dwarka/",
  "best-diu-tourist-attractions-for-nature-history-lovers": "/diu/",
  "gujarat": "/gujarat-tour-packages/",
  "kutch": "/kutch-tour-package/",
  "sasan-gir": "/gir/",
  "sasan gir": "/gir/",
};
import CmsPage from "@/src/components/templates/cms/CmsPage";
import {
  HubVariants,
  InclusionsExclusions,
  PillarFacts,
  SpokeList,
  TopPlaces,
  TrustSections,
} from "@/src/components/templates/cms/blocks";
import { buildRelatedLinks, canonicalPath } from "@/src/lib/links";
import DestinationHubTemplate, { type DestinationVariant as HubVariant } from "@/src/components/templates/destination/DestinationHubTemplate";
import InterestHubTemplate, { type InterestEntry } from "@/src/components/templates/interest/InterestHubTemplate";
import GirPillar from "@/src/components/templates/GirPillar";
import PillarGuides from "@/src/components/templates/PillarGuides";
import { GUJARAT_HUB, HUB_DESTINATION } from "@/src/config/structure";
import JunagadhGirnarPillar from "@/src/components/templates/JunagadhGirnarPillar";
import {
  getDestinationGuidePath,
  getHubSpokesFor,
  getPillarSpokesFor,
  getPublishedDataPages,
  getRootSlugs,
  resolveRootSlug,
} from "@/src/lib/content";
import CustomPageView from "@/src/components/CustomPage/CustomPageView";
import { getPublishedCustomPage } from "@/src/lib/customPageLookup";
import { customPageMovedTo, customPagePath } from "@/src/lib/customPages";
import { prepareCustomPage } from "@/src/lib/customPageRender";
import { plain } from "@/src/lib/pages/rich";
import {
  bool,
  descOf,
  packageDescOf,
  faqOf,
  h1Of,
  list,
  relatedOf,
  s,
  titleOf,
  verifiedValue,
  type Doc,
} from "@/src/lib/cms";

/**
 * Root-level dispatcher (SOP §3). Three collections share this URL level —
 * money/vertical hubs, destination pillars and trust pages — and the App Router
 * allows only one dynamic segment per level, so one route resolves all three.
 * Static folders (/somnath/, /guides/, …) take precedence and are held in
 * RESERVED_ROOT_SLUGS so they are never dispatched here.
 *
 * Cab routes used to live at this level too. The URL map nests them under the
 * taxi hub, so they now render at /somnath-dwarka-taxi-service/{slug}/ and the
 * old root URLs 301 there via next.config.ts.
 *
 * Anything that resolves to none of the three 404s.
 */
export const revalidate = 3600;

type Params = { params: Promise<{ rootSlug: string }> };

export async function generateStaticParams() {
  const cms = await getRootSlugs();
  return cms.map((rootSlug) => ({ rootSlug }));
}

const MONEY_HUB_KINDS = ["circuit", "triangle", "umbrella", "destination", "vertical"];

/** Package hubs sell trips, so they get a package-shaped description. */
function hubDescription(d: Doc, standfirst?: string) {
  const kind = s(d, "hub_kind");
  if (!MONEY_HUB_KINDS.includes(kind)) return descOf(d);
  return packageDescOf(d, kind === "destination" ? standfirst : undefined);
}

/** A destination hub's standfirst (site_destination_hubs, editable through the CMS), the fallback description. */
async function standfirstOf(slug: string, d: Doc) {
  return s(d, "hub_kind") === "destination" ? (await getDestinationTheme(slug)).standfirst : undefined;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { rootSlug } = await params;
  if (LEGACY_ROOT_REDIRECTS[rootSlug]) return {};
  const match = await resolveRootSlug(rootSlug);
  if (!match) {
    // Custom pages made through the CMS connector (lib/customPages.ts) fill the
    // root slugs no hub, pillar or trust page owns.
    const custom = await getPublishedCustomPage(rootSlug);
    if (!custom) return {};
    const { page } = await prepareCustomPage(custom);
    return buildMetadata({
      title: plain(page.meta.title || page.title),
      description: plain(page.meta.description || page.hero.subheading || page.title),
      path: customPagePath(page.slug),
      noindex: page.meta.noindex,
      ...(page.meta.ogImage || page.hero.image ? { ogImage: page.meta.ogImage || page.hero.image } : {}),
    });
  }
  const d = match.doc;
  return buildMetadata({
    title: titleOf(d),
    description: hubDescription(d, await standfirstOf(rootSlug, d)),
    path: `/${rootSlug}/`,
    noindex: bool(d, "noindex"),
    canonicalOverride: s(d, "canonical_override") || undefined,
  });
}

function HubBody({
  slug,
  d,
  guidePath,
  entries,
  standfirst,
}: {
  slug: string;
  d: Doc;
  guidePath?: string | null;
  entries?: InterestEntry[];
  standfirst?: string;
}) {
  const kind = s(d, "hub_kind");
  const pillar = s(d, "pillar_path");
  const siblings = list<string>(d, "sibling_hubs");
  const price = verifiedValue(d, "price_from");

  const related = buildRelatedLinks({
    self: `/${slug}/`,
    ...(pillar ? { pillar: { target: pillar, anchor: `${s(d, "title")} travel guide` } } : {}),
    money: "packages",
    // A sibling is stored as a path, so build a readable anchor from it:
    // "/palitana-tour-package/" was rendering as the raw slug in the UI.
    siblings: siblings.map((t) => ({
      target: t,
      anchor: t
        .replace(/\//g, " ")
        .trim()
        .split("-")
        .join(" ")
        .replace(/\b\w/g, (c) => c.toUpperCase()),
      type: "sibling" as const,
    })),
    extra: relatedOf(d),
  });

  const isMoney = MONEY_HUB_KINDS.includes(kind);

  const tripSchema = touristTripSchema({
    name: h1Of(d),
    description: hubDescription(d, standfirst),
    path: `/${slug}/`,
    ...(price ? { price: Number(price) || undefined } : {}),
  });

  // Interest hubs list places and guides, not packages, so they get the
  // card-grid template rather than the package explorer.
  if (kind === "vertical" && entries?.length) {
    return (
      <InterestHubTemplate
        slug={slug}
        h1={h1Of(d)}
        path={`/${slug}/`}
        crumbs={[
          { name: "Home", path: "/" },
          { name: s(d, "title"), path: `/${slug}/` },
        ]}
        answerFirst={s(d, "answer_first") || undefined}
        body={s(d, "body") || undefined}
        entries={entries}
        faq={faqOf(d)}
        related={related}
        extraSchema={tripSchema}
      />
    );
  }

  // Destination hubs sell a place rather than a route, so they get their own
  // template instead of the generic CMS shell. Everything else is unchanged.
  if (kind === "destination") {
    return (
      <DestinationHubTemplate
        slug={slug}
        h1={h1Of(d)}
        path={`/${slug}/`}
        crumbs={[
          { name: "Home", path: "/" },
          // Destination package hubs sit under the Gujarat umbrella hub.
          ...(HUB_DESTINATION[slug] ? [GUJARAT_HUB] : []),
          { name: s(d, "title"), path: `/${slug}/` },
        ]}
        answerFirst={s(d, "answer_first") || undefined}
        body={s(d, "body") || undefined}
        variants={list<HubVariant>(d, "variants")}
        faq={faqOf(d)}
        related={related}
        pillarPath={pillar || guidePath || undefined}
        extraSchema={tripSchema}
      />
    );
  }

  return (
    <CmsPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: s(d, "title"), path: `/${slug}/` },
      ]}
      h1={h1Of(d)}
      path={`/${slug}/`}
      answerFirst={s(d, "answer_first") || undefined}
      body={s(d, "body") || undefined}
      faq={faqOf(d)}
      related={related}
      ctaContext={s(d, "head_term") || s(d, "title")}
      ctaTitle={isMoney ? "Plan this trip" : undefined}
      extraSchema={isMoney ? tripSchema : null}
    >
      <HubVariants hub={slug} variants={list(d, "variants")} />
      {kind === "data" ? <DataPagesList /> : null}
      <InclusionsExclusions inclusions={list(d, "inclusions")} exclusions={list(d, "exclusions")} />
    </CmsPage>
  );
}

/** The research pages under /data/, listed on the /data/ hub. */
async function DataPagesList() {
  const pages = (await getPublishedDataPages()).filter((x) => !x.noindex);
  return (
    <SpokeList
      id="research"
      title="Our data pages"
      items={pages.map((x) => ({ name: h1Of(x), path: `/data/${String(x.slug)}/`, blurb: descOf(x) }))}
    />
  );
}

/**
 * Pillars that have a bespoke, designed page instead of the generic CMS shell.
 * Add a slug here and its component takes over; everything else keeps rendering
 * through PillarBody. The pillar's spokes are unaffected either way.
 */
const PILLAR_TEMPLATES: Record<string, (props: { doc: Doc }) => Promise<React.ReactNode>> = {
  gir: GirPillar,
  "junagadh-girnar": JunagadhGirnarPillar,
};

async function PillarBody({ slug, d }: { slug: string; d: Doc }) {
  // The pillar's own guides (/{pillar}/{spoke}/) are listed on it, so none sits
  // without a link from the page above it.
  const spokes = (await getPillarSpokesFor(slug)).map((x) => ({
    name: h1Of(x),
    path: `/${slug}/${String(x.slug)}/`,
    blurb: descOf(x),
  }));
  const related = buildRelatedLinks({
    self: `/${slug}/`,
    money: "packages",
    extra: relatedOf(d),
  });

  return (
    <CmsPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: s(d, "destination") || s(d, "title"), path: `/${slug}/` },
      ]}
      h1={h1Of(d)}
      path={`/${slug}/`}
      answerFirst={s(d, "answer_first") || undefined}
      body={s(d, "body") || undefined}
      faq={faqOf(d)}
      related={related}
      ctaContext={s(d, "destination") || s(d, "title")}
    >
      <PillarFacts
        bestTime={s(d, "best_time") || undefined}
        howToReach={s(d, "how_to_reach") || undefined}
        distances={list(d, "key_distances")}
      />
      <TopPlaces parent={slug} places={list(d, "top_places")} />
      <SpokeList id="guides" title={`${s(d, "destination") || s(d, "title")} guides`} items={spokes} />
      <PillarGuides destination={slug} name={s(d, "destination") || s(d, "title")} />
    </CmsPage>
  );
}

function TrustBody({ slug, d }: { slug: string; d: Doc }) {
  return (
    <CmsPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: s(d, "title"), path: `/${slug}/` },
      ]}
      h1={h1Of(d)}
      path={`/${slug}/`}
      answerFirst={s(d, "answer_first") || undefined}
      body={s(d, "body") || undefined}
      faq={faqOf(d)}
      related={buildRelatedLinks({ self: `/${slug}/`, money: "packages", extra: relatedOf(d) })}
      ctaContext={s(d, "title")}
    >
      <TrustSections sections={list(d, "sections")} />
    </CmsPage>
  );
}

export default async function RootSlugPage({ params }: Params) {
  const { rootSlug } = await params;
  if (LEGACY_ROOT_REDIRECTS[rootSlug]) {
    permanentRedirect(LEGACY_ROOT_REDIRECTS[rootSlug]);
  }

  const match = await resolveRootSlug(rootSlug);
  if (!match) {
    const custom = await getPublishedCustomPage(rootSlug);
    if (custom) {
      const { page, packages } = await prepareCustomPage(custom);
      return <CustomPageView page={page} packages={packages} />;
    }
    // A custom page whose slug was changed keeps its old URL working.
    const movedTo = await customPageMovedTo(rootSlug);
    if (movedTo) permanentRedirect(customPagePath(movedTo));
    // Old root URLs the link map knows (lib/links.ts LEGACY_URL_MAP) 301 to
    // their page instead of a 404. Live pages above always win.
    const legacy = canonicalPath(`/${rootSlug}/`);
    if (legacy !== `/${rootSlug}/`) permanentRedirect(legacy);
    notFound();
  }

  if (match.kind === "hub") {
    // Destination hubs link out to their travel guide; most docs do not record
    // the path, so it is resolved by convention and only used if published.
    const kind = s(match.doc, "hub_kind");
    const guidePath = kind === "destination" ? await getDestinationGuidePath(rootSlug) : null;

    // Interest hubs need each spoke's own h1 and kind for its card, which the
    // hub's `variants` array does not carry. Order follows `variants`, the
    // editor's running order, with anything unlisted appended.
    let entries: InterestEntry[] | undefined;
    if (kind === "vertical") {
      const order = list<HubVariant>(match.doc, "variants").map((v) => v.slug);
      const rank = (x: string) => (order.indexOf(x) === -1 ? order.length : order.indexOf(x));
      entries = (await getHubSpokesFor(rootSlug))
        .map((doc) => ({
          slug: String(doc.slug),
          title: s(doc, "title"),
          h1: h1Of(doc),
          kind: s(doc, "spoke_kind"),
        }))
        .sort((a, b) => rank(a.slug) - rank(b.slug));
    }

    return (
      <HubBody
        slug={rootSlug}
        d={match.doc}
        guidePath={guidePath}
        entries={entries}
        standfirst={await standfirstOf(rootSlug, match.doc)}
      />
    );

  }
  if (match.kind === "pillar") {
    const Bespoke = PILLAR_TEMPLATES[rootSlug];
    if (Bespoke) return <Bespoke doc={match.doc} />;
    return <PillarBody slug={rootSlug} d={match.doc} />;
  }
  return <TrustBody slug={rootSlug} d={match.doc} />;
}
