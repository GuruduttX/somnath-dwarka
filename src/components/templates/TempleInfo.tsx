import { Sparkles, Shirt, Camera, ExternalLink, BadgeCheck, AlertCircle, Sunrise, Sun, Sunset } from "lucide-react";
import { buildMetadata, webPageSchema } from "@/src/lib/seo";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import { permanentRedirect } from "next/navigation";
import { buildRelatedLinks, moneyRelated } from "@/src/lib/links";
import { PATH_REDIRECTS } from "@/src/config/structure";
import { getMergedSpokeGuide } from "@/src/lib/placeHubs";
import { MergedSpokePage, mergedGuideMetadata } from "./MergedGuidePage";
import { linkImage } from "@/src/components/shared/RelatedLinks";
import { destinationPath, destinationTopicPath } from "@/src/lib/destinationRoutes";
import { getDatasetItem } from "@/src/lib/datasets/store";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { PILLARS_DATASET, TEMPLE_TOPICS_DATASET } from "@/src/lib/cms-groups/destinations";
import TempleInfoHero from "./temple/TempleInfoHero";
import Reveal from "./destination/Reveal";
import { TEMPLE_TOPIC_TEMPLATE_PAGE } from "./temple/content";
import { fillVars, toLinks } from "./copy";

/*
  /somnath/<topic>/ and /dwarka/<topic>/. The page's content is its
  site_temple_topics item (key "<destination>/<slug>"); the headings and labels
  are the "temple-topic-template" page copy. Both are editable through the CMS.
*/

const findTopic = (destination: string, topic: string) =>
  getDatasetItem(TEMPLE_TOPICS_DATASET, `${destination}/${topic}`);

export async function templeMetadata(destination: string, topic: string) {
  const path = destinationTopicPath(destination, topic);
  if (PATH_REDIRECTS[path]) return {};
  const [t, guide] = await Promise.all([findTopic(destination, topic), getMergedSpokeGuide(path)]);
  if (!t) return {};
  if (guide) return mergedGuideMetadata(guide, path, t.title, t.h1 || t.title);
  return buildMetadata({ title: t.title, description: t.answer_first, path });
}

export async function templeExists(destination: string, topic: string) {
  return !!(await findTopic(destination, topic));
}

/** Pick a time-of-day icon for a session label so the timeline reads at a glance. */
function sessionIcon(label: string, open: string) {
  const l = label.toLowerCase();
  const hour = parseInt(open.split(":")[0] || "0", 10);
  if (l.includes("mangla") || l.includes("morning") || hour < 11) return Sunrise;
  if (l.includes("noon") || (hour >= 11 && hour < 16)) return Sun;
  return Sunset;
}

export default async function TempleInfo({ destination, topic }: { destination: string; topic: string }) {
  // A second spoke on the same topic answers with its twin (src/config/structure.ts).
  const moved = PATH_REDIRECTS[destinationTopicPath(destination, topic)];
  if (moved) permanentRedirect(moved);
  const [t, parent, c, guide] = await Promise.all([
    findTopic(destination, topic),
    getDatasetItem(PILLARS_DATASET, destination),
    getPageContent(TEMPLE_TOPIC_TEMPLATE_PAGE),
    getMergedSpokeGuide(destinationTopicPath(destination, topic)),
  ]);
  if (!t) return null;

  // The guide written for this topic now lives here (its /guides/ URL 301s).
  if (guide) {
    const area = parent?.destination ?? destination;
    return (
      <MergedSpokePage
        guide={guide}
        path={destinationTopicPath(destination, topic)}
        parent={{ name: area, path: destinationPath(destination) }}
        topicName={t.h1 || t.title}
        areaName={area}
        destination={destination}
        image={{ src: linkImage(destinationPath(destination)), alt: area }}
      />
    );
  }

  // The route param is the page slug, so this compares the slug (kept as it was).
  const kicker = topic === "darshan" ? c.kickers.darshan : c.kickers.other;
  const parentPath = destinationPath(destination);
  const selfPath = destinationTopicPath(destination, topic);
  const v = { destination: parent?.destination ?? destination, count: t.timings.length };

  const related = buildRelatedLinks({
    self: selfPath,
    pillar: { target: parentPath, anchor: fillVars(c.pillarAnchor, v) },
    money: "packages",
    siblings: toLinks(c.related),
    extra: moneyRelated(selfPath, destination),
  });

  return (
    <PageShell
      crumbs={[
        { name: "Home", path: "/" },
        { name: parent?.destination ?? destination, path: parentPath },
        { name: t.h1, path: selfPath },
      ]}
      flushHero
    >
      {/* speakable: answer-first summary lives inside the hero */}
      <div className="speakable">
        <TempleInfoHero
          h1={t.h1}
          answerFirst={t.answer_first}
          destination={parent?.destination ?? destination}
          kicker={kicker}
          verified={t.verified}
          labels={{
            sessionsChip: fillVars(c.hero.sessionsChip, v),
            verifiedChip: c.hero.verifiedChip,
            unverifiedChip: c.hero.unverifiedChip,
            ctaLabel: c.hero.ctaLabel,
            whatsappLabel: c.hero.whatsappLabel,
            whatsappMessage: fillVars(c.hero.whatsappMessage, v),
          }}
        />
      </div>

      {/* ── Timings timeline ── */}
      <section id="timings" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto scroll-mt-24 py-10">
        <Reveal className="mb-7">
          <span className="items-center gap-1.5 inline-flex text-[12px] font-bold uppercase tracking-[0.08em] text-[#c24400]">
            <Sparkles size={12} />
            {c.timings.eyebrow}
          </span>
          <h2 className="mt-3 flex items-center gap-3 text-2xl font-black tracking-tight text-[#1a2b49] sm:text-[1.9rem]">
            {c.timings.title}
          </h2>
        </Reveal>

        <div className="relative">
          {/* vertical spine */}
          <span className="absolute left-[27px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-orange-400 via-amber-300 to-transparent sm:left-[31px]" aria-hidden="true" />
          <ul className="flex flex-col gap-4">
            {t.timings.map((r, i) => {
              const Icon = sessionIcon(r.label, r.open);
              return (
                <Reveal key={r.label} delay={i * 0.07}>
                  <li className="relative flex items-center gap-4 pl-0">
                    <span className="z-10 grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#ff5b00] text-white ring-4 ring-[#fff6f0]">
                      <Icon size={22} />
                    </span>
                    <div className="flex flex-1 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e6e3dc] bg-white px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 ">
                      <span className="text-[15px] font-bold text-[#1a2b49]">{r.label}</span>
                      <span className="inline-flex items-center gap-2 rounded-xl bg-[linear-gradient(120deg,#fff6f0,#ffeadb)] px-3.5 py-1.5 text-[13.5px] font-black tabular-nums text-orange-700">
                        {r.open}
                        {r.close && r.close !== "—" ? <span className="text-orange-400">→</span> : null}
                        {r.close && r.close !== "—" ? r.close : null}
                      </span>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ul>
        </div>

        {/* verify + official source */}
        <Reveal delay={0.1}>
          <div
            className={`mt-7 flex flex-col gap-3 rounded-xl border px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
 t.verified ? "border-emerald-200 bg-emerald-50/60" : "border-[#e6e3dc] bg-[#f8f7f4]"
            }`}
          >
            <span className={`inline-flex items-center gap-2 text-[13.5px] font-semibold ${t.verified ? "text-emerald-700" : "text-amber-700"}`}>
              {t.verified ? <BadgeCheck size={18} /> : <AlertCircle size={18} />}
              {t.verified ? c.timings.verifiedNote : c.timings.unverifiedNote}
            </span>
            <a
              href={t.official_source_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-orange-700 shadow-sm ring-1 ring-[#e6e3dc] transition hover:ring-orange-300"
            >
              {c.timings.sourceLabel}
              <ExternalLink size={14} />
            </a>
          </div>
        </Reveal>
      </section>

      {/* ── Know before you go ── */}
      <section id="rules" className="w-full max-w-[1280px] px-4 md:px-6 [&>*]:max-w-[880px] mx-auto scroll-mt-24 py-8">
        <Reveal className="mb-6">
          <span className="items-center gap-1.5 inline-flex text-[12px] font-bold uppercase tracking-[0.08em] text-[#c24400]">
            <Sparkles size={12} />
            {c.rules.eyebrow}
          </span>
          <h2 className="mt-3 flex items-center gap-3 text-2xl font-black tracking-tight text-[#1a2b49] sm:text-[1.9rem]">
            {c.rules.title}
          </h2>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: Shirt, title: c.rules.dressCodeTitle, text: t.dress_code },
            { icon: Camera, title: c.rules.photographyTitle, text: t.photography_rule },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <div className="group h-full rounded-xl border border-[#e6e3dc] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 ">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#ff5b00] text-white shadow-md transition-transform duration-300 group-hover:scale-110">
                  <c.icon size={22} />
                </span>
                <p className="mt-4 text-[15.5px] font-black text-[#1a2b49]">{c.title}</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#63687a]">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Faq items={t.faq} heading={c.faqHeading} />
      <CtaBand context={`${t.h1}`} title={c.ctaTitle} subtitle={c.ctaSubtitle} />

      <RelatedLinks links={related} />

      {/* FAQPage is emitted by <Faq> above; here we add the page-type node. */}
      <JsonLd
        data={webPageSchema({
          name: t.title,
          description: t.answer_first,
          path: selfPath,
          crumbs: [
            { name: "Home", path: "/" },
            { name: parent?.destination ?? destination, path: parentPath },
            { name: t.h1, path: selfPath },
          ],
        })}
      />
    </PageShell>
  );
}
