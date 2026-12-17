import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { PATH_REDIRECTS } from "@/src/config/structure";
import { buildMetadata, webPageSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import AnswerFirst from "@/src/components/shared/AnswerFirst";
import Section from "@/src/components/shared/Section";
import DataTable from "@/src/components/shared/DataTable";
import ItineraryAccordion from "@/src/components/shared/ItineraryAccordion";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import { SEED_JOURNEYS } from "@/src/lib/seed/destinations";
import { buildRelatedLinks } from "@/src/lib/links";
import { getDataset, getDatasetItem } from "@/src/lib/datasets/store";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { PLAN_GUIDES_DATASET } from "@/src/lib/cms-groups/destinations";
import { PLAN_GUIDE_TEMPLATE_PAGE } from "../content";

/* The guide is its site_plan_guides item and the headings the "plan-guide-template" copy, both editable through the CMS. */
export const revalidate = 3600;
type Params = { params: Promise<{ topic: string }> };

/* Prerenders the code guides; ones added through the CMS render on first visit. */
export function generateStaticParams() {
  // /plan/ stubs of a guide or package 301 on request (src/config/structure.ts); they are not prerendered.
  return SEED_JOURNEYS.filter((j) => !PATH_REDIRECTS[`/plan/${j.slug}/`]).map((j) => ({ topic: j.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { topic } = await params;
  if (PATH_REDIRECTS[`/plan/${topic}/`]) return {};
  const j = await getDatasetItem(PLAN_GUIDES_DATASET, topic);
  if (!j) return {};
  return buildMetadata({ title: j.title, description: j.direct_answer, path: `/plan/${topic}/` });
}

export default async function JourneyPage({ params }: Params) {
  const { topic } = await params;
  const moved = PATH_REDIRECTS[`/plan/${topic}/`];
  if (moved) permanentRedirect(moved);
  const [all, c] = await Promise.all([getDataset(PLAN_GUIDES_DATASET), getPageContent(PLAN_GUIDE_TEMPLATE_PAGE)]);
  const j = all.find((x) => x.slug === topic);
  if (!j) notFound();

  const related = buildRelatedLinks({
    self: `/plan/${topic}/`,
    hub: true,
    pillar: { target: "/plan/", anchor: c.pillarAnchor },
    money: "packages",
    siblings: all.filter((x) => x.slug !== topic && !PATH_REDIRECTS[`/plan/${x.slug}/`]).map((x) => ({
      target: `/plan/${x.slug}/`,
      anchor: x.question,
      type: "sibling" as const,
    })),
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: c.crumbLabel, path: "/plan/" },
    { name: j.h1, path: `/plan/${topic}/` },
  ];

  return (
    <PageShell crumbs={crumbs}>
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6 [&>*]:max-w-[880px]">
        <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">{j.h1}</h1>
        <div className="speakable">
          <AnswerFirst>{j.direct_answer}</AnswerFirst>
        </div>
      </div>

      {j.modes?.length ? (
        <Section id="modes" title={c.modes.title}>
          <DataTable
            columns={c.modes.columns}
            rows={j.modes.map((m) => [m.mode, m.distance, m.duration, m.note])}
            verify={{ key: "modes", label: c.modes.verifyLabel, value: "", verify: false }}
          />
        </Section>
      ) : null}

      {j.month_table?.length ? (
        <Section id="month-grid" title={c.months.title}>
          <DataTable
            columns={c.months.columns}
            rows={j.month_table.map((m) => [m.month, m.weather, m.crowd, m.note])}
          />
        </Section>
      ) : null}

      {j.itinerary?.length ? (
        <Section id="itinerary" title={c.itineraryTitle}>
          <ItineraryAccordion days={j.itinerary} />
        </Section>
      ) : null}

      <Faq items={j.faq} heading={c.faqHeading} />

      <CtaBand context={j.h1} />
      <RelatedLinks links={related} />

      {/* The Faq component emits the FAQPage node alongside the visible
          answers; this is the page's own entity, not a second copy of it. */}
      <JsonLd
        data={webPageSchema({
          name: j.h1,
          description: j.direct_answer,
          path: `/plan/${topic}/`,
          crumbs,
          speakable: true,
        })}
      />
    </PageShell>
  );
}
