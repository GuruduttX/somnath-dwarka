import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Image from "@/src/components/shared/Img";
import { buildMetadata, articleSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks from "@/src/components/shared/RelatedLinks";
import GuideEnquiryForm from "@/src/components/guides/GuideEnquiryForm";
import GuideTestimonials from "@/src/components/guides/GuideTestimonials";
import GuideAuthorBio from "@/src/components/guides/GuideAuthorBio";
import { fromCms, type CmsTestimonial } from "@/src/config/testimonials";
import JsonLd from "@/src/components/seo/JsonLd";
import { CalendarDays, Clock, Sparkles } from "lucide-react";

/** Legacy guide slugs mapping to their canonical 301 destinations. */
const LEGACY_GUIDE_REDIRECTS: Record<string, string> = {
  "how-to-reach": "/dwarka/how-to-reach-dwarka/",
  "places-to-visit": "/somnath/places/",
};

/**
 * Where a guide now lives: a legacy slug, or a guide merged into a place page,
 * places hub or silo spoke. Followed to its end so the 301 is a single hop.
 */
const redirectFor = (slug: string) => {
  const to = LEGACY_GUIDE_REDIRECTS[slug] ?? guideMergeTarget(slug);
  return to ? canonicalPath(to) : null;
};

import { GUIDE_PROSE } from "@/src/components/guides/guideProse";
import { guideMergeTarget } from "@/src/config/placeHubs";
import { getGuideBySlug, getGuidesFor, getPublishedGuides, guidePath } from "@/src/lib/content";
import { buildRelatedLinks, canonicalPath, moneyRelated, sanitizeHtmlLinks } from "@/src/lib/links";
import { GUIDE_PILLARS, guideDestination } from "@/src/config/structure";

export const revalidate = 3600;
type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const guides = (await getPublishedGuides()) as Array<Record<string, unknown>>;
  // Merged guides answer with a 301 on request; they are not prerendered.
  return guides.filter((g) => !guideMergeTarget(String(g.slug))).map((g) => ({ slug: String(g.slug) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (redirectFor(slug)) return {};
  const g = (await getGuideBySlug(slug)) as Record<string, unknown> | null;
  if (!g) return {};
  const meta = (g.meta as { title?: string; description?: string }) || {};
  return buildMetadata({
    title: meta.title || String(g.title),
    description: meta.description || String(g.subContent || ""),
    path: guidePath(slug),
    ogType: "article",
    ogImage: g.image ? String(g.image) : undefined,
    ogImageAlt: g.alt ? String(g.alt) : undefined,
    publishedTime: g.createdAt ? new Date(String(g.createdAt)).toISOString() : undefined,
    modifiedTime: g.updatedAt ? new Date(String(g.updatedAt)).toISOString() : undefined,
    authors: g.author ? [String(g.author)] : undefined,
    section: "Travel Guides",
    noindex: Boolean(g.noindex),
  });
}

export default async function GuidePage({ params }: Params) {
  const { slug } = await params;
  const moved = redirectFor(slug);
  if (moved) permanentRedirect(moved);
  const g = (await getGuideBySlug(slug)) as Record<string, unknown> | null;
  if (!g) notFound();

  const faqs = ((g.faqs as { question: string; answer: string }[]) || []).map((f) => ({
    question: f.question,
    answer: f.answer,
  }));

  const cmsTestimonials = fromCms(g.testimonials as CmsTestimonial[] | undefined);

  // The guide sits in its destination's silo: the breadcrumb and the up-link
  // name the pillar, siblings are guides of the same destination, and the
  // money links go to that destination's own package and hotel pages.
  const destination = guideDestination(slug);
  const destinationName = destination ? GUIDE_PILLARS[destination] : null;
  const siblingGuides = destination
    ? (await getGuidesFor(destination))
        .filter((x) => x.slug !== slug)
        .slice(0, 3)
        .map((x) => ({ target: guidePath(x.slug), anchor: x.title, type: "sibling" as const }))
    : [];

  const related = buildRelatedLinks({
    self: guidePath(slug),
    hub: true,
    pillar: destination
      ? { target: `/${destination}/`, anchor: `${destinationName} travel guide` }
      : { target: "/guides/", anchor: "all travel guides" },
    money: "packages",
    siblings: siblingGuides,
    extra: [
      ...moneyRelated(guidePath(slug), destination),
      { target: "/somnath-dwarka-taxi-service/", anchor: "book a cab", type: "money" },
      { target: "/guides/", anchor: "all travel guides", type: "sibling" },
    ],
  });

  return (
    <PageShell
      fullWidthCrumb
      crumbs={[
        { name: "Home", path: "/" },
        destination
          ? { name: destinationName as string, path: `/${destination}/` }
          : { name: "Guides", path: "/guides/" },
        { name: String(g.title), path: guidePath(slug) },
      ]}
    >
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          {/* ── MAIN COLUMN ── */}
          <article className="min-w-0">
            {/* Header */}
            <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">
              {String(g.title)}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[13px] text-gray-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#ff5b00] text-[10px] font-bold text-white">
                  {String(g.author || "Our team").trim().charAt(0).toUpperCase()}
                </span>
                {String(g.author || "Our team")}
              </span>
              {g.updatedAt ? (
                <>
                  <span className="h-1 w-1 rounded-full bg-gray-300" aria-hidden />
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-orange-400" />
                    {new Date(g.updatedAt as string).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </>
              ) : null}
              <span className="h-1 w-1 rounded-full bg-gray-300" aria-hidden />
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} className="text-orange-400" />
                {Math.max(3, Math.round(String(g.content || "").replace(/<[^>]+>/g, " ").split(/\s+/).length / 200))} min read
              </span>
            </div>

            {g.image ? (
              <div className="relative mt-6 aspect-[16/8] overflow-hidden rounded-xl bg-[#e6e3dc]">
                <Image src={String(g.image)} alt={String(g.alt || g.title)} fill className="object-cover" priority sizes="(max-width:1024px) 100vw, 700px" />
              </div>
            ) : null}

            {/* Summary callout (Tailwind, modern — replaces the heavy peach box) */}
            {g.subContent ? (
              <div className="mt-7 flex items-start gap-3.5 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] p-5">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-500/10 text-orange-600">
                  <Sparkles size={16} />
                </span>
                <div>
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-orange-600">
                    Quick answer
                  </span>
                  <p className="text-[15.5px] leading-relaxed text-gray-700">{String(g.subContent)}</p>
                </div>
              </div>
            ) : null}

            {/* Guide body — styled entirely with Tailwind, no global CSS */}
            <div
              className={`mt-8 ${GUIDE_PROSE}`}
              dangerouslySetInnerHTML={{ __html: sanitizeHtmlLinks(String(g.content || "")) }}
            />

            {/* Author attribution closes the body, before the FAQ. */}
            <GuideAuthorBio />
          </article>

          {/* ── STICKY ENQUIRY SIDEBAR (desktop) ── */}
          <aside className="hidden lg:block">
            <div className="sticky top-[88px]">
              <div className="overflow-hidden rounded-xl border border-[#e6e3dc] bg-white ">
                <div className="border-b border-[#eeece8] px-5 py-5">
                  <h3 className="text-[18px] font-extrabold text-[#1a1a1a]">Plan this trip with us</h3>
                  <p className="mt-1 text-[14px] text-[#63687a]">
                    Share your details — we&apos;ll call back with the best plan &amp; price.
                  </p>
                </div>
                <div className="px-5 py-5">
                  <GuideEnquiryForm context={`Guide: ${String(g.title)}`} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* FAQ answers the last objections before the CTA asks for the enquiry. */}
      <Faq items={faqs} heading="Guide FAQs" />

      <CtaBand context={`Guide: ${String(g.title)}`} />
      <RelatedLinks links={related} />

      {/* Social proof closes the page, after the related links. Falls back to the
          shared list when this guide has no testimonials of its own. */}
      <GuideTestimonials items={cmsTestimonials.length ? cmsTestimonials : undefined} />

      <JsonLd
        data={articleSchema({
          headline: String(g.title),
          description: String((g.meta as { description?: string })?.description || g.subContent || ""),
          path: guidePath(slug),
          image: g.image ? String(g.image) : undefined,
          author: String(g.author || "Our team"),
          datePublished: g.createdAt ? new Date(g.createdAt as string).toISOString() : undefined,
          dateModified: g.updatedAt ? new Date(g.updatedAt as string).toISOString() : undefined,
        })}
      />
    </PageShell>
  );
}
