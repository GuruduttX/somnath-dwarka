import Link from "next/link";
import Section from "@/src/components/shared/Section";
import { getGuidesFor, guidePath } from "@/src/lib/content";
import { GUIDE_PILLARS, PLAN_GUIDES_FOR, type MoneyLink } from "@/src/config/structure";

/*
  "Plan with our guides" on package hubs (money → info). A hub that only links
  its own variants is a closed box; linking the destination's planning pages
  (pillar, places, timings, how to reach, best time) ties the money page to
  its topic cluster and sends buyers who still have questions to the answer.

  Guides whose slug reads commercial (package, price, cost, taxi, hotel,
  booking, n-day itinerary) are never listed here: those keywords belong to
  the money pages.
*/

// n-day itineraries are left out too: they compete with the n-day packages.
const COMMERCIAL = /(package|price|cost|budget|cheap|taxi|cab|hotel|booking|book-|resort|stay|itinerary|\d+-days?(-|$))/;

async function linksFor(destination: string): Promise<MoneyLink[]> {
  const curated = PLAN_GUIDES_FOR[destination];
  if (curated) return curated;
  const name = GUIDE_PILLARS[destination] ?? destination;
  const guides = (await getGuidesFor(destination)).filter((g) => !g.distance && !COMMERCIAL.test(g.slug)).slice(0, 4);
  return [
    { target: `/${destination}/`, anchor: `${name} travel guide` },
    ...guides.map((g) => ({ target: guidePath(g.slug), anchor: g.title })),
  ];
}

export default async function HubGuides({
  destinations,
  combined = false,
  title = "Plan it with our guides",
}: {
  destinations: string[];
  /** Also list the guides about the whole Somnath–Dwarka trip. */
  combined?: boolean;
  title?: string;
}) {
  const groups = await Promise.all(
    destinations.map(async (d) => ({ name: GUIDE_PILLARS[d] ?? d, links: await linksFor(d) })),
  );
  if (combined) {
    const trip = (await getGuidesFor("somnath-dwarka")).filter((g) => !COMMERCIAL.test(g.slug)).slice(0, 8);
    if (trip.length)
      groups.push({ name: "Somnath & Dwarka trip", links: trip.map((g) => ({ target: guidePath(g.slug), anchor: g.title })) });
  }
  const shown = groups.filter((g) => g.links.length);
  if (!shown.length) return null;

  return (
    <Section id="plan-guides" title={title} wide>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <div key={g.name} className="rounded-xl border border-[#e6e3dc] bg-white p-5">
            <h3 className="text-[16px] font-extrabold leading-[21px] text-[#1a2b49]">{g.name}</h3>
            <ul className="mt-3 space-y-1">
              {g.links.map((l) => (
                <li key={l.target}>
                  <Link
                    href={l.target}
                    className="flex items-center justify-between gap-3 py-1.5 text-[14.5px] font-semibold leading-[20px] text-[#1a2b49] hover:text-[#ff5b00]"
                  >
                    <span>{l.anchor}</span>
                    <span aria-hidden="true" className="text-[#9aa0ad]">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
