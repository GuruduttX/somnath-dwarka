import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import { Flame, CalendarDays, Users, MapPin, Sparkles, Check, CalendarClock, BedDouble, Clock, ShieldCheck, ArrowUpRight, Compass, Map, Building2, Calendar } from "lucide-react";
import { buildMetadata, eventSchema, webPageSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import FactTag from "@/src/components/shared/FactTag";
import JsonLd from "@/src/components/seo/JsonLd";
import { SEED_FESTIVALS } from "@/src/lib/seed/destinations";
import { getFestival } from "@/src/lib/festivals";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { fillVars } from "@/src/lib/sectionCopy";
import { rich, type RichBold } from "@/src/lib/pages/rich";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import { PATH_REDIRECTS, guideDestination } from "@/src/config/structure";
import { getMergedSpokeGuide } from "@/src/lib/placeHubs";
import { MergedSpokePage, mergedGuideMetadata } from "@/src/components/templates/MergedGuidePage";
import { linkImage } from "@/src/components/shared/RelatedLinks";
import { FESTIVAL_DETAIL_PAGE } from "../content";
import FestivalDetailHero from "@/src/components/festivals/FestivalDetailHero";
import Reveal from "@/src/components/templates/destination/Reveal";

export const revalidate = 3600;
type Params = { params: Promise<{ festival: string }> };

/* Prerenders the code festivals; ones added through the CMS (a site_festivals item or a published
   Festival item, which wins for its slug) render on first visit. Shared copy: ../content.ts. */
export function generateStaticParams() {
  // Twin festival pages 301 on request (src/config/structure.ts PATH_REDIRECTS); they are not prerendered.
  return SEED_FESTIVALS.filter((f) => !PATH_REDIRECTS[`/festivals/${f.slug}/`]).map((f) => ({ festival: f.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { festival } = await params;
  const path = `/festivals/${festival}/`;
  if (PATH_REDIRECTS[path]) return {};
  const [f, guide] = await Promise.all([getFestival(festival), getMergedSpokeGuide(path)]);
  if (!f) return {};
  if (guide) return mergedGuideMetadata(guide, path, f.metaTitle, "Festivals");
  return buildMetadata({ title: f.metaTitle, description: f.metaDescription, path: `/festivals/${festival}/` });
}

const DateBold: RichBold = ({ children }) => <strong className="font-semibold">{children}</strong>;

/** Eyebrow + heading used across the festival detail sections. */
function Head({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-6">
      <span className="items-center gap-1.5 inline-flex text-[12px] font-bold uppercase tracking-[0.08em] text-[#c24400]">
        <Sparkles size={12} />
        {eyebrow}
      </span>
      <h2 className="mt-3 flex items-center gap-3 text-2xl font-black tracking-tight text-[#1a2b49] sm:text-[1.9rem]">
        {title}
      </h2>
      {sub ? <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-[#63687a]">{sub}</p> : null}
    </Reveal>
  );
}

export default async function FestivalPage({ params }: Params) {
  const { festival } = await params;
  const path = `/festivals/${festival}/`;
  const moved = PATH_REDIRECTS[path];
  if (moved) permanentRedirect(moved);
  const [f, guide] = await Promise.all([getFestival(festival), getMergedSpokeGuide(path)]);
  if (!f) notFound();

  // The guide written for this festival now lives here (its /guides/ URL 301s).
  if (guide) {
    return (
      <MergedSpokePage
        guide={guide}
        path={path}
        parent={{ name: "Festivals", path: "/festivals/" }}
        topicName={f.festival}
        areaName={f.city}
        destination={guideDestination(festival)}
        image={{ src: f.image || linkImage("/festivals/"), alt: f.festival }}
        extraSchema={null}
      />
    );
  }
  const vars = { festival: f.festival, city: f.city, venue: f.event_venue };
  const c = await getPageContent(FESTIVAL_DETAIL_PAGE);
  const v = (text: string) => fillVars(text, vars);

  const related = buildRelatedLinks({
    self: `/festivals/${festival}/`,
    pillar: { target: "/festivals/", anchor: "all festivals" },
    money: "packages",
    siblings: [
      { target: "/somnath-dwarka-taxi-service/", anchor: "book a cab for the festival", type: "money" },
      { target: "/hotels/", anchor: "find a place to stay", type: "money" },
    ],
    extra: moneyRelated(`/festivals/${festival}/`, guideDestination(festival)),
  });

  const glance = [
    { icon: Flame, label: c.glanceLabels.deity, value: f.deity },
    { icon: CalendarDays, label: c.glanceLabels.season, value: f.season },
    { icon: Users, label: c.glanceLabels.crowd, value: `${f.crowd}` },
    { icon: MapPin, label: c.glanceLabels.venue, value: f.event_venue },
  ];

  const TIP_ICONS = [CalendarClock, Clock, BedDouble];
  const tips = c.tips.map((t, i) => ({ icon: TIP_ICONS[i % TIP_ICONS.length], title: v(t.title), text: v(t.text) }));

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Festivals", path: "/festivals/" },
    { name: f.festival, path: `/festivals/${festival}/` },
  ];

  return (
    <PageShell crumbs={crumbs} flushHero lightCrumb>
      <FestivalDetailHero
        image={f.image}
        festival={f.festival}
        h1={f.h1}
        answerFirst={f.answer_first}
        deity={f.deity}
        city={f.city}
        season={f.season}
        crowd={f.crowd}
        eventVenue={f.event_venue}
        dateThisYear={f.date_this_year}
        copy={{
          datesPending: v(c.hero.datesPending),
          crowdSuffix: v(c.hero.crowdSuffix),
          primaryCta: v(c.hero.primaryCta),
          whatsappCta: v(c.hero.whatsappCta),
          whatsappMessage: v(c.hero.whatsappMessage),
        }}
      />

      {/* ── At a glance ── */}
      <section id="at-a-glance" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {glance.map((g, i) => (
            <Reveal key={g.label} delay={i * 0.06}>
              <div className="group h-full rounded-xl border border-[#e6e3dc] bg-white p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 ">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md transition-transform duration-300 group-hover:scale-110">
                  <g.icon size={22} />
                </span>
                <p className="mt-3 text-[11px] font-bold uppercase tracking-wide text-orange-400">{g.label}</p>
                <p className="mt-1 text-[14.5px] font-bold leading-snug text-[#1a2b49]">{g.value}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Rituals ── */}
      <section id="rituals" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto py-8">
        <Head eyebrow={v(c.rituals.eyebrow)} title={v(c.rituals.title)} />
        <Reveal>
          <div className="relative overflow-hidden rounded-xl border border-[#e6e3dc] bg-[linear-gradient(135deg,#FFF8F1_0%,#FFEEDD_100%)] p-6 sm:p-8">
            <span className="pointer-events-none absolute -right-4 -top-6 select-none font-serif text-[120px] leading-none text-orange-500/[0.06]">ॐ</span>
            <div className="mb-3"><FactTag type="faith" /></div>
            <p className="relative max-w-3xl text-[15.5px] leading-[1.9] text-[#1a2b49]">{f.rituals}</p>
          </div>
        </Reveal>
      </section>

      {/* ── Highlights ── */}
      {f.highlights?.length ? (
        <section id="highlights" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto py-8">
          <Head eyebrow={v(c.highlights.eyebrow)} title={v(c.highlights.title)} />
          <div className="grid gap-4 sm:grid-cols-2">
            {f.highlights.map((h, i) => (
              <Reveal key={h} delay={(i % 2) * 0.08}>
                <div className="flex items-center gap-3 rounded-xl border border-[#e6e3dc] bg-white px-5 py-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 ">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
                    <Check size={18} strokeWidth={2.6} />
                  </span>
                  <span className="text-[14.5px] font-semibold text-[#1a2b49]">{h}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {/* ── Travel & booking advice ── */}
      <section id="travel-advice" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto py-12">
        <Head eyebrow={v(c.travel.eyebrow)} title={v(c.travel.title)} sub={f.travel_advice} />
        <div className="grid gap-4 sm:grid-cols-3">
          {tips.map((t, i) => (
            <Reveal key={t.title} delay={i * 0.08}>
              <div className="group relative h-full overflow-hidden rounded-xl border border-[#e6e3dc] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 ">
                <span className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-orange-50 transition-transform duration-300 group-hover:scale-125" />
                <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md">
                  <t.icon size={22} />
                </span>
                <p className="relative mt-4 text-[15.5px] font-black text-[#1a2b49]">{t.title}</p>
                <p className="relative mt-1.5 text-[13.5px] leading-relaxed text-[#63687a]">{t.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* honesty note about dates */}
        <Reveal delay={0.1}>
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] px-5 py-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-[13.5px] leading-relaxed text-[#63687a]">
              {rich(v(c.dateNote), undefined, DateBold)}
            </p>
          </div>
        </Reveal>
      </section>

      <Faq items={f.faq} heading={v(c.faqHeading)} />

      <CtaBand context={v(c.ctaContext)} />

      {/* ── Related guides & packages (Below CTA) ── */}
      <section id="related-pages" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto py-12">
        <div className="border-t border-[#e6e3dc] pt-8">
          <p className="text-[11px] font-bold uppercase tracking-wider text-orange-600 mb-4 flex items-center gap-1.5">
            <Sparkles size={11} className="text-orange-500" />
            <span>{v(c.relatedLabel)}</span>
          </p>
          <ul className="grid gap-4 sm:grid-cols-3">
            {related.map((l) => {
              let Icon = Calendar;
              let label = "Read more";
              if (l.type === "pillar") {
                Icon = Compass;
                label = "Travel guide";
              } else if (l.type === "money") {
                Icon = Building2;
                label = "Book & compare";
              } else if (l.type === "sibling") {
                Icon = Map;
                label = "Plan your trip";
              }
              
              return (
                <li key={l.target + l.anchor}>
                  <Link
                    href={l.target}
                    className="group flex h-full items-center gap-3.5 rounded-xl border border-[#e6e3dc] bg-white p-4 transition-all duration-250 hover:-translate-y-0.5 hover:border-orange-250 "
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-[9.5px] font-bold uppercase tracking-wider text-orange-400">
                        {label}
                      </span>
                      <span className="mt-1 block text-sm font-extrabold text-[#1a2b49] capitalize line-clamp-1">
                        {l.anchor}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className="shrink-0 text-gray-300 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-600"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Event schema is gated: only renders when a real date is set (SOP §12).
          The FAQPage node comes from the Faq component, next to the answers. */}
      <JsonLd
        data={[
          webPageSchema({
            name: f.h1,
            description: f.answer_first,
            path: `/festivals/${festival}/`,
            crumbs,
            speakable: true,
            ...(f.image ? { primaryImage: f.image } : {}),
          }),
          eventSchema({
            name: f.h1,
            path: `/festivals/${festival}/`,
            startDate: f.date_this_year || undefined,
            location: f.event_venue,
          }),
        ]}
      />
    </PageShell>
  );
}
