import { ArrowRight, CalendarDays, Clock, MapPin } from "lucide-react";
import PageShell from "@/src/components/shared/PageShell";
import PageHeader from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks, { type RelatedLink } from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import GuideEnquiryForm from "@/src/components/guides/GuideEnquiryForm";
import GuideAuthorBio from "@/src/components/guides/GuideAuthorBio";
import { GUIDE_PROSE } from "@/src/components/guides/guideProse";
import { articleSchema, buildMetadata, type Crumb } from "@/src/lib/seo";
import { buildRelatedLinks, moneyRelated, sanitizeHtmlLinks } from "@/src/lib/links";
import { s, type Doc } from "@/src/lib/cms";

/*
  A spoke that carries the full guide written for the same topic
  (src/config/placeHubs.ts PLACE_GUIDE_MERGES, src/config/structure.ts
  SPOKE_GUIDE_MERGES). The spoke keeps its URL inside its silo; the guide's
  words, FAQ, author and dates move here and /guides/{slug}/ 301s to this page.
  The guide stays editable as the same blog item in the CMS.
*/

type FaqItem = { question: string; answer: string };

const guideMeta = (g: Doc) => (g.meta as { title?: string; description?: string } | undefined) ?? {};
const iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : undefined);

/** Title and description come from the guide, which is what ranks for the topic. */
export function mergedGuideMetadata(guide: Doc, path: string, fallbackTitle: string, section: string) {
  const meta = guideMeta(guide);
  return buildMetadata({
    title: meta.title || s(guide, "title") || fallbackTitle,
    description: meta.description || s(guide, "subContent"),
    path,
    ogType: "article",
    ogImage: s(guide, "image") || undefined,
    ogImageAlt: s(guide, "alt") || undefined,
    publishedTime: iso(guide.createdAt),
    modifiedTime: iso(guide.updatedAt),
    authors: guide.author ? [String(guide.author)] : undefined,
    section,
  });
}

/** The guide body without an H1 of its own (the page header owns the H1). */
const bodyHtml = (g: Doc) =>
  sanitizeHtmlLinks(s(g, "content")).replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, "");

export default function MergedGuidePage({
  guide,
  crumbs,
  path,
  topicName,
  areaName,
  image,
  related,
  fallbackFaq = [],
  extraSchema,
}: {
  guide: Doc;
  crumbs: Crumb[];
  path: string;
  /** what the page is about, e.g. "Somnath Temple Timings" or a place name */
  topicName: string;
  /** where it is, e.g. "Somnath" */
  areaName: string;
  /** a photo without title text; the guide's own image is the fallback */
  image?: { src: string; alt: string };
  related: RelatedLink[];
  fallbackFaq?: FaqItem[];
  extraSchema?: Record<string, unknown> | null;
}) {
  const title = s(guide, "title") || topicName;
  const author = s(guide, "author") || "Our team";
  const content = s(guide, "content");
  const minutes = Math.max(3, Math.round(content.replace(/<[^>]+>/g, " ").split(/\s+/).length / 200));
  const updated = guide.updatedAt ? new Date(String(guide.updatedAt)) : null;
  const guideFaq = ((guide.faqs as FaqItem[] | undefined) ?? []).filter((f) => f?.question && f?.answer);
  const faq = guideFaq.length ? guideFaq : fallbackFaq;
  const description = guideMeta(guide).description || s(guide, "subContent");
  const ctaContext = `${topicName}, ${areaName}`;
  const headerImage = image?.src ? image : { src: s(guide, "image"), alt: s(guide, "alt") || topicName };

  return (
    <PageShell crumbs={crumbs}>
      <PageHeader
        eyebrow={topicName}
        title={title}
        meta={
          <>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1a1a1a]">
              <MapPin size={14} aria-hidden="true" /> {areaName}, Gujarat
            </span>
            <span aria-hidden="true">·</span>
            <span>By {author}</span>
            {updated ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={14} aria-hidden="true" />
                  Updated {updated.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock size={14} aria-hidden="true" /> {minutes} min read
            </span>
          </>
        }
        lead={s(guide, "subContent") ? <span className="speakable">{s(guide, "subContent")}</span> : undefined}
        actions={
          <EnquireButton service={ctaContext}>
            Plan a trip here <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
        }
        image={
          headerImage.src
            ? { src: headerImage.src, alt: headerImage.alt, caption: topicName, sub: areaName }
            : undefined
        }
      />

      <div className="mx-auto mt-8 w-full max-w-[1280px] px-4 md:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
          <article className="min-w-0 max-w-[880px]">
            <div className={GUIDE_PROSE} dangerouslySetInnerHTML={{ __html: bodyHtml(guide) }} />
            <GuideAuthorBio />
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-[88px]">
              <div className="overflow-hidden rounded-xl border border-[#e6e3dc] bg-white">
                <div className="border-b border-[#eeece8] px-5 py-5">
                  <h2 className="text-[18px] font-extrabold text-[#1a1a1a]">Plan your {areaName} trip with us</h2>
                  <p className="mt-1 text-[14px] text-[#63687a]">
                    Share your details and we&apos;ll call back with a plan and price.
                  </p>
                </div>
                <div className="px-5 py-5">
                  <GuideEnquiryForm context={ctaContext} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Faq items={faq} heading={`${topicName}: questions travellers ask`} />
      <CtaBand context={ctaContext} />
      <RelatedLinks links={related} />

      {extraSchema ? <JsonLd data={extraSchema} /> : null}
      <JsonLd
        data={articleSchema({
          headline: title,
          description,
          path,
          image: s(guide, "image") || undefined,
          author,
          datePublished: iso(guide.createdAt),
          dateModified: iso(guide.updatedAt),
        })}
      />
    </PageShell>
  );
}

/**
 * A silo spoke (/{pillar}/{topic}/, /temples/{slug}/, /festivals/{slug}/ …)
 * carrying its merged guide: crumbs run Home › parent › topic, and related
 * links go up to the parent and into the specific money pages.
 */
export function MergedSpokePage({
  guide,
  path,
  parent,
  topicName,
  areaName,
  destination,
  siblings = [],
  image,
  extraSchema,
}: {
  guide: Doc;
  path: string;
  parent: { name: string; path: string };
  topicName: string;
  areaName: string;
  /** pillar slug for money links, or null */
  destination: string | null;
  siblings?: RelatedLink[];
  image?: { src: string; alt: string };
  extraSchema?: Record<string, unknown> | null;
}) {
  const related = buildRelatedLinks({
    self: path,
    pillar: { target: parent.path, anchor: parent.name },
    money: "packages",
    siblings,
    extra: moneyRelated(path, destination),
  });
  return (
    <MergedGuidePage
      guide={guide}
      crumbs={[
        { name: "Home", path: "/" },
        parent,
        { name: topicName, path },
      ]}
      path={path}
      topicName={topicName}
      areaName={areaName}
      image={image}
      related={related}
      extraSchema={extraSchema}
    />
  );
}
