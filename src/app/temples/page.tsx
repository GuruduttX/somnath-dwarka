import Link from "next/link";
import type { Metadata } from "next";
import Navbar from "@/src/utils/Navbar";
import TemplesPageClient from "./TemplesPageClient";
import { getPublishedTemples, getHubBySlug } from "@/src/lib/content";
import { breadcrumbSchema, buildMetadata, webPageSchema } from "@/src/lib/seo";
import { SITE_URL } from "@/src/config/site";
import JsonLd from "@/src/components/seo/JsonLd";
import { getDataset } from "@/src/lib/datasets/store";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { TEMPLE_CARDS_DATASET } from "@/src/lib/cms-groups/destinations";
import { TEMPLES_PAGE } from "./content";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [hub, c] = await Promise.all([getHubBySlug("temples"), getPageContent(TEMPLES_PAGE)]);

  // Fallbacks (./content.ts, editable through the CMS) in case the CMS hub isn't fully configured
  const title = (hub?.title_tag as string) || c.meta.title;
  const description = (hub?.meta_description as string) || c.meta.description;

  return buildMetadata({
    title,
    description,
    path: "/temples/",
    noindex: false,
  });
}

export default async function TemplesPage() {
  const [temples, hub, copy, cards] = await Promise.all([
    getPublishedTemples(),
    getHubBySlug("temples"),
    getPageContent(TEMPLES_PAGE),
    getDataset(TEMPLE_CARDS_DATASET),
  ]);
  // Card details per temple slug (site_temple_cards), passed to the client as plain data.
  const details = Object.fromEntries(cards.map(({ slug, ...rest }) => [slug, rest]));

  // Map Mongoose documents to plain objects for safe client boundary passing
  const serializedTemples = temples.map(t => ({
    _id: String(t._id),
    slug: String(t.slug),
    title: String(t.title),
    temple: String(t.temple),
    deity: String(t.deity || ""),
    town: String(t.town || ""),
    district: String(t.district || ""),
    significance: String(t.significance || ""),
    timings_verified: Boolean(t.timings_verified),
    distance_from_ahmedabad: String(t.distance_from_ahmedabad || ""),
    dress_code: String(t.dress_code || ""),
    status: String(t.status || "published"),
    timings_table: Array.isArray(t.timings_table) ? t.timings_table.map((row: { label?: unknown; open?: unknown; close?: unknown }) => ({
      label: String(row.label || ""),
      open: String(row.open || ""),
      close: String(row.close || ""),
    })) : [],
  }));

  const serializedHub = hub ? {
    title: String(hub.title || ""),
    h1: String(hub.h1 || ""),
    answer_first: String(hub.answer_first || ""),
    body: String(hub.body || ""),
  } : null;

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Temples", path: "/temples/" },
  ];

  const description = serializedHub?.answer_first || copy.schemaDescription;

  return (
    <>
      <Navbar />
      <main id="main-content" className="min-h-screen bg-[#ffffff]">
        <TemplesPageClient temples={serializedTemples} hub={serializedHub} copy={copy} details={details} />
        {/* The live-darshan page is a spoke of this hub but not a temple, so the
            grid leaves it out; it gets its own link here instead. */}
        <section className="mx-auto w-full max-w-[1280px] px-4 pb-10 md:px-6">
          <Link
            href="/temples/live-darshan-online-aarti/"
            className="flex flex-col gap-1 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] p-5 transition-colors hover:border-[#c6cad2] hover:bg-white sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              <span className="block text-[17px] font-extrabold text-[#1a2b49]">Can&apos;t travel right now? Watch live darshan online</span>
              <span className="mt-1 block text-[14px] text-[#63687a]">Official live streams and aarti times for the major temples.</span>
            </span>
            <span className="text-[14px] font-bold text-[#1a1a1a]">Live darshan &rarr;</span>
          </Link>
        </section>

      </main>
      {/*
        This page renders its own shell rather than PageShell, so it was the one
        hub shipping no BreadcrumbList and no page entity. Both are emitted here
        so the temple directory sits in the same graph as every other hub.
      */}
      <JsonLd
        data={[
          webPageSchema({
            name: serializedHub?.h1 || "Temples of Gujarat",
            description,
            path: "/temples/",
            type: "CollectionPage",
            crumbs,
          }),
          breadcrumbSchema(crumbs),
          ...(serializedTemples.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "ItemList",
                  "@id": `${SITE_URL}/temples/#list`,
                  name: "Temples of Gujarat",
                  numberOfItems: serializedTemples.length,
                  isPartOf: { "@id": `${SITE_URL}/temples/#webpage` },
                  itemListElement: serializedTemples.map((t, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    url: `${SITE_URL}/temples/${t.slug}/`,
                    name: t.temple || t.title,
                  })),
                },
              ]
            : []),
        ]}
      />
    </>
  );
}
