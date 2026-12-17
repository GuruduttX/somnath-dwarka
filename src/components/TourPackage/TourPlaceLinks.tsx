import Link from "next/link";
import LabelRow from "@/src/components/emi/LabelRow";
import { getPlacesHub } from "@/src/lib/placeHubs";
import { GUIDE_PILLARS, PILLAR_ALIASES, STAY_HOTELS } from "@/src/config/structure";

/*
  "Places on this tour" on every package page: the sights, towns and stays the
  itinerary names, each linked to its own page (place spoke, destination
  pillar, hotel page). A package then passes link equity down to the guides it
  sells, the way an operator's tour page links its sights, instead of being a
  dead end that only links back to its hub.

  Nothing is written here: the names come from the package's own itinerary
  text, the targets from the published places hubs and pillars.
*/

const PLACE_DESTINATIONS = ["somnath", "dwarka", "gir", "junagadh-girnar"];
const GENERIC = /\s+(temple|mandir|jyotirlinga|museum|fort|beach|ghat|lake|palace|tirth|island)$/i;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (text: string, name: string) => new RegExp(`(^|[^a-z])${escape(name.toLowerCase())}([^a-z]|$)`).test(text);

type PlaceLink = { name: string; path: string };

export default async function TourPlaceLinks({ text, self }: { text: string[]; self: string }) {
  const haystack = text.join(" \n ").toLowerCase();
  if (!haystack.trim()) return null;

  // Destinations the package passes through, from the pillar aliases.
  const destinations: string[] = [];
  let rest = haystack;
  for (const [alias, slug] of PILLAR_ALIASES) {
    if (!has(rest, alias)) continue;
    if (!destinations.includes(slug)) destinations.push(slug);
    // Remove the matched alias so "sasan gir" is not also read as "gir".
    rest = rest.replace(new RegExp(escape(alias), "g"), " ");
  }

  // Sights: the published places of those destinations that the text names.
  const hubs = await Promise.all(
    PLACE_DESTINATIONS.filter((d) => destinations.includes(d)).map((d) => getPlacesHub(d)),
  );
  const pillarNames = new Set(Object.values(GUIDE_PILLARS).map((n) => n.toLowerCase()));
  const sights: PlaceLink[] = [];
  for (const hub of hubs) {
    for (const p of hub?.places ?? []) {
      const full = p.name.trim();
      const short = full.replace(GENERIC, "");
      const hit =
        has(haystack, full) || (short !== full && short.length >= 5 && !pillarNames.has(short.toLowerCase()) && has(haystack, short));
      if (hit && p.path !== self) sights.push({ name: full, path: p.path });
    }
  }

  const towns: PlaceLink[] = destinations.map((d) => ({ name: GUIDE_PILLARS[d] ?? d, path: `/${d}/` }));
  const stays: PlaceLink[] = destinations.filter((d) => STAY_HOTELS[d]).map((d) => ({ name: STAY_HOTELS[d].anchor, path: STAY_HOTELS[d].target }));

  if (!sights.length && !towns.length) return null;

  const chips = (items: PlaceLink[]) => (
    <ul className="flex flex-wrap gap-2">
      {items.map((it) => (
        <li key={it.path}>
          <Link
            href={it.path}
            className="inline-flex rounded-full border border-[#e6e3dc] bg-white px-3 py-1 text-[14px] font-semibold text-[#1a2b49] hover:border-[#c6cad2] hover:bg-[#f8f7f4]"
          >
            {it.name}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <LabelRow label="Places on this tour" id="tour-places">
      <div className="space-y-4">
        {sights.length ? (
          <div>
            <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#63687a]">Sights you visit</p>
            {chips(sights.slice(0, 14))}
          </div>
        ) : null}
        {towns.length ? (
          <div>
            <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#63687a]">Destination guides</p>
            {chips(towns)}
          </div>
        ) : null}
        {stays.length ? (
          <div>
            <p className="mb-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[#63687a]">Where to stay</p>
            {chips(stays)}
          </div>
        ) : null}
      </div>
    </LabelRow>
  );
}
