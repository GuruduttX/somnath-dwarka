import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays } from "lucide-react";
import Image from "@/src/components/shared/Img";
import PageShell from "@/src/components/shared/PageShell";
import PageHeader, { primaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";
import Section from "@/src/components/shared/Section";
import Faq from "@/src/components/shared/Faq";
import CtaBand from "@/src/components/shared/CtaBand";
import RelatedLinks, { linkImage } from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import { GUIDE_PROSE } from "@/src/components/guides/guideProse";
import { buildMetadata, itemListSchema, webPageSchema } from "@/src/lib/seo";
import { buildRelatedLinks, sanitizeHtmlLinks } from "@/src/lib/links";
import { s } from "@/src/lib/cms";
import { fillHubTokens, getPlacesHub, type HubPlace, type PlacesHubData } from "@/src/lib/placeHubs";
import { PLACES_HUBS, placesHubPath } from "@/src/config/placeHubs";

/*
  /{destination}/places/ — the hub over every place spoke of one destination
  (Home › Dwarka › Places to visit › Rukmini Temple). It lists each place once,
  grouped by area, shows how to see them, carries the listicle guide that used
  to compete for "places to visit in {destination}", and links up to the
  destination pillar and into the package money page.
*/

export async function placesHubMetadata(destination: string) {
  const data = await getPlacesHub(destination);
  if (!data) return {};
  return buildMetadata({
    title: fillHubTokens(data.config.metaTitle, data),
    description: fillHubTokens(data.config.metaDescription, data),
    path: data.path,
    ogImage: data.places[0]?.image,
    ogImageAlt: data.places[0]?.imageAlt,
  });
}

type Card = { key: string; name: string; blurb: string; image: string; alt: string; path: string; tag?: string };

const placeCard = (p: HubPlace): Card => ({
  key: p.slug,
  name: p.name,
  blurb: p.blurb,
  image: p.image,
  alt: p.imageAlt,
  path: p.path,
});

function CardGrid({ cards }: { cards: Card[] }) {
  const photos = cards.filter((c) => !c.tag);
  const guides = cards.filter((c) => c.tag);
  return (
    <>
      {photos.length ? <Cards cards={photos} /> : null}
      {guides.length ? (
        <>
          <p className={`${photos.length ? "mt-6" : ""} mb-3 text-[13px] font-bold uppercase tracking-[0.06em] text-[#63687a]`}>
            Also worth seeing
          </p>
          <Cards cards={guides} />
        </>
      ) : null}
    </>
  );
}

function Cards({ cards }: { cards: Card[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map((c) =>
        c.tag ? (
          // A place without its own page yet, covered by a guide: a text card,
          // so the photo cards stay the place pages this hub sits above.
          <li key={c.key}>
            <Link
              href={c.path}
              className="group flex h-full flex-col rounded-xl border border-[#e6e3dc] bg-[#f8f7f4] p-3 transition-colors sm:p-4 hover:border-[#c6cad2] hover:bg-white"
            >
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#63687a]">{c.tag}</span>
              <span className="mt-1 text-[15px] font-extrabold leading-[20px] text-[#1a2b49] group-hover:underline sm:text-[17px] sm:leading-[22px]">{c.name}</span>
              {c.blurb ? <span className="mt-1.5 text-[13px] leading-[19px] text-[#63687a] sm:text-[14px] sm:leading-[21px]">{c.blurb}</span> : null}
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-bold text-[#1a1a1a]">
                Read the guide <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ) : (
        <li key={c.key}>
          <Link
            href={c.path}
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white transition-colors hover:border-[#c6cad2]"
          >
            <span className="relative block aspect-[4/3] overflow-hidden bg-[#f1efea]">
              <Image
                src={c.image}
                alt={c.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 300px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </span>
            <span className="flex flex-1 flex-col p-3 sm:p-4">
              <span className="text-[15px] font-extrabold leading-[20px] text-[#1a2b49] group-hover:underline sm:text-[17px] sm:leading-[22px]">{c.name}</span>
              {c.blurb ? <span className="mt-1.5 text-[13px] leading-[19px] text-[#63687a] sm:text-[14px] sm:leading-[21px]">{c.blurb}</span> : null}
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-bold text-[#1a1a1a]">
                Visitor guide <ArrowRight size={14} aria-hidden="true" />
              </span>
            </span>
          </Link>
        </li>
        )
      )}
    </ul>
  );
}

/** Area groups from the config; any place the config does not name joins a last group, so none is left out. */
function groupsOf(data: PlacesHubData) {
  const bySlug = new Map(data.places.map((p) => [p.slug, p]));
  const used = new Set<string>();
  const groups = data.config.groups.map((g) => {
    const cards: Card[] = [];
    for (const slug of g.places) {
      const p = bySlug.get(slug);
      if (!p || used.has(slug)) continue;
      used.add(slug);
      cards.push(placeCard(p));
    }
    for (const x of g.guides ?? []) {
      const guide = data.guides[x.slug];
      if (!guide) continue;
      cards.push({
        key: `guide-${x.slug}`,
        name: x.name,
        blurb: x.blurb,
        image: guide.image || linkImage(data.pillarPath),
        alt: x.name,
        path: guide.path,
        tag: "Guide",
      });
    }
    return { title: g.title, text: g.text, cards };
  });
  const rest = data.places.filter((p) => !used.has(p.slug)).map(placeCard);
  if (rest.length) groups.push({ title: `More places in ${data.config.name}`, text: "", cards: rest });
  return groups.filter((g) => g.cards.length);
}

export default async function PlacesHubTemplate({ destination }: { destination: string }) {
  const data = await getPlacesHub(destination);
  if (!data) return null;
  const { config } = data;
  const bySlug = new Map(data.places.map((p) => [p.slug, p]));
  const groups = groupsOf(data);
  const faq = config.faq
    .map((f) => ({ question: fillHubTokens(f.question, data), answer: fillHubTokens(f.answer, data) }))
    .filter((f) => f.answer.trim());
  const moreGuides = config.moreGuides.filter((g) => data.guides[g.slug]);
  const days = config.days
    .map((d) => ({ ...d, stops: d.places.map((slug) => bySlug.get(slug)).filter((p): p is HubPlace => !!p) }))
    .filter((d) => d.stops.length);
  const listicle = data.listicle;
  const listicleUpdated = listicle?.updatedAt ? new Date(String(listicle.updatedAt)) : null;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: config.name, path: data.pillarPath },
    { name: "Places to visit", path: data.path },
  ];
  const ctaContext = `Places to visit in ${config.name}`;

  const otherHubs = Object.values(PLACES_HUBS)
    .filter((h) => h.destination !== destination)
    .map((h) => ({ target: placesHubPath(h.destination), anchor: `Places to visit in ${h.name}`, type: "sibling" as const }));
  const related = buildRelatedLinks({
    self: data.path,
    hub: true,
    pillar: { target: data.pillarPath, anchor: `${config.name} travel guide` },
    money: "packages",
    siblings: otherHubs,
    extra: [{ target: config.money.target, anchor: config.money.anchor, type: "money" }],
  });

  const facts = [
    { value: data.places.length, label: "places with their own guide" },
    ...data.distances.slice(0, 2).map((k) => ({ value: k.distance ?? "—", label: `${k.from} to ${k.to}` })),
  ];

  return (
    <PageShell crumbs={crumbs}>
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.h1}
        titleSoft={config.h1Soft || undefined}
        lead={<span className="speakable">{config.intro}</span>}
        facts={facts}
        actions={
          <>
            <Link href={config.money.target} className={primaryBtn}>
              See {config.name} packages <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <EnquireButton service={ctaContext} variant="secondary">
              Plan my trip
            </EnquireButton>
          </>
        }
        // The destination's own photo, so the header does not repeat the first card.
        image={{ src: linkImage(data.pillarPath), alt: `${config.name}, Gujarat`, caption: config.name, sub: "Gujarat" }}
      />

      {groups.map((g, i) => (
        <Section key={g.title} id={`area-${i + 1}`} title={g.title} full>
          {g.text ? <p className="-mt-2 mb-5 max-w-[880px] text-[15px] leading-7 text-[#63687a]">{g.text}</p> : null}
          <CardGrid cards={g.cards} />
        </Section>
      ))}

      {days.length ? (
        <Section id="route" title={`How to see ${config.name}`} full>
          <ol className="grid gap-4 md:grid-cols-2">
            {days.map((d) => (
              <li key={d.title} className="rounded-xl border border-[#e6e3dc] bg-white p-5">
                <p className="text-[17px] font-extrabold text-[#1a2b49]">{d.title}</p>
                <p className="mt-1.5 text-[14.5px] leading-[22px] text-[#63687a]">{d.text}</p>
                <ol className="mt-4 flex flex-wrap items-center gap-2">
                  {d.stops.map((p, n) => (
                    <li key={p.slug} className="flex items-center gap-2">
                      <Link
                        href={p.path}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e3dc] bg-[#f8f7f4] px-3 py-1.5 text-[13.5px] font-semibold text-[#1a1a1a] hover:border-[#c6cad2] hover:bg-white"
                      >
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#ff5b00] text-[11px] font-bold text-white">{n + 1}</span>
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {data.bestTime || data.howToReach || data.distances.length ? (
        <Section id="essentials" title="Distances and getting there">
          {data.distances.length ? (
            <div className="overflow-x-auto rounded-xl border border-[#e6e3dc]">
              <table className="w-full min-w-[480px] text-left text-[14.5px]">
                <thead className="bg-[#f5f3ef] text-[#1a2b49]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-bold">From</th>
                    <th scope="col" className="px-4 py-3 font-bold">To</th>
                    <th scope="col" className="px-4 py-3 font-bold">Distance</th>
                    <th scope="col" className="px-4 py-3 font-bold">By road</th>
                  </tr>
                </thead>
                <tbody>
                  {data.distances.map((k) => (
                    <tr key={`${k.from}-${k.to}`} className="border-t border-[#eeece8] text-[#3f4451]">
                      <td className="px-4 py-3">{k.from}</td>
                      <td className="px-4 py-3 font-semibold text-[#1a1a1a]">{k.to}</td>
                      <td className="px-4 py-3">{k.distance ?? "—"}</td>
                      <td className="px-4 py-3">{k.duration ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <p className="mt-3 text-[13px] text-[#63687a]">Road distances are approximate; times vary with traffic and darshan queues.</p>
          {data.bestTime ? (
            <p className="mt-4 text-[15px] leading-7 text-[#3f4451]">
              <strong className="font-semibold text-[#1a1a1a]">Best time:</strong> {data.bestTime}
            </p>
          ) : null}
          {data.howToReach ? (
            <p className="mt-2 text-[15px] leading-7 text-[#3f4451]">
              <strong className="font-semibold text-[#1a1a1a]">How to reach:</strong> {data.howToReach}
            </p>
          ) : null}
        </Section>
      ) : null}

      {listicle && s(listicle, "content") ? (
        <section id="guide" className="mx-auto w-full max-w-[1280px] scroll-mt-24 px-4 py-8 md:px-6">
          <div className="max-w-[880px]">
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">The local guide</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13.5px] text-[#63687a]">
              <span className="inline-flex items-center gap-1">
                <BookOpen size={14} aria-hidden="true" /> By {s(listicle, "author") || "Our team"}
              </span>
              {listicleUpdated ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays size={14} aria-hidden="true" />
                    Updated {listicleUpdated.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </>
              ) : null}
            </p>
            <div
              className={`mt-6 ${GUIDE_PROSE}`}
              dangerouslySetInnerHTML={{
                __html: sanitizeHtmlLinks(s(listicle, "content")).replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, ""),
              }}
            />
          </div>
        </section>
      ) : null}

      {moreGuides.length ? (
        <Section id="more-guides" title={`More ${config.name} guides`} full>
          <ul className="flex flex-wrap gap-2">
            {moreGuides.map((g) => (
              <li key={g.slug}>
                <Link
                  href={data.guides[g.slug].path}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e3dc] bg-white px-4 py-2 text-[14px] font-semibold text-[#1a1a1a] hover:border-[#c6cad2] hover:bg-[#f8f7f4]"
                >
                  {g.anchor} <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Faq items={faq} heading={`Places to visit in ${config.name}: FAQs`} />
      <CtaBand context={ctaContext} />
      <RelatedLinks links={related} />

      <JsonLd
        data={webPageSchema({
          name: fillHubTokens(config.metaTitle, data),
          description: fillHubTokens(config.metaDescription, data),
          path: data.path,
          type: "CollectionPage",
          crumbs,
          primaryImage: data.places[0]?.image,
          speakable: true,
          faqCount: faq.length,
          dateModified: listicle?.updatedAt ? new Date(String(listicle.updatedAt)).toISOString() : data.updatedAt,
        })}
      />
      <JsonLd
        data={itemListSchema({
          name: `Places to visit in ${config.name}`,
          path: data.path,
          key: "places",
          items: data.places.map((p) => ({ name: p.name, path: p.path, image: p.image })),
        })}
      />
    </PageShell>
  );
}
