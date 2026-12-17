import Link from "next/link";
import Section from "@/src/components/shared/Section";
import { getGuidesFor, guidePath } from "@/src/lib/content";
import { PILLAR_MONEY } from "@/src/config/structure";
import { SpokeList } from "./cms/blocks";

/*
  The link block every destination pillar carries (hub → spoke):
  - "Plan & book": the pillar's own money pages, so link equity from the
    pillar flows into specific packages, hotels and taxis.
  - "{Destination} travel guides": every published guide that belongs to this
    destination (src/config/structure.ts guideDestination), so no guide hangs
    off the site with only a link from the guides index.
  - "Distances & routes": the "x-to-{destination}" route guides, kept apart so
    the topic list stays readable.
*/

function GuideLinks({ id, title, items }: { id: string; title: string; items: { name: string; path: string }[] }) {
  if (!items.length) return null;
  return (
    <Section id={id} title={title} wide>
      <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <li key={it.path} className="border-b border-[#efede8]">
            <Link
              href={it.path}
              className="flex items-center justify-between gap-3 py-2.5 text-[15px] font-semibold leading-[21px] text-[#1a2b49] hover:text-[#ff5b00]"
            >
              <span>{it.name}</span>
              <span aria-hidden="true" className="text-[#9aa0ad]">&rarr;</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default async function PillarGuides({ destination, name }: { destination: string; name: string }) {
  const guides = await getGuidesFor(destination);
  const toItem = (g: { slug: string; title: string }) => ({ name: g.title, path: guidePath(g.slug) });
  const money = PILLAR_MONEY[destination] ?? [];

  return (
    <>
      <SpokeList
        id="plan-book"
        title={`Plan & book your ${name} trip`}
        cta="View options"
        items={money.map((m) => ({ name: m.anchor, path: m.target }))}
      />
      <GuideLinks id="travel-guides" title={`${name} travel guides`} items={guides.filter((g) => !g.distance).map(toItem)} />
      <GuideLinks
        id="distance-guides"
        title={`Distances & routes to ${name}`}
        items={guides.filter((g) => g.distance).map(toItem)}
      />
    </>
  );
}
