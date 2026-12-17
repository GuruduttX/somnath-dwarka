import Link from "next/link";
import { MessageCircle, ClipboardList, MapPin, Route, Car } from "lucide-react";
import Container from "@/src/components/emi/Container";
import SectionHead from "@/src/components/emi/SectionHead";
import ImageTile from "@/src/components/emi/ImageTile";
import Rail from "@/src/components/emi/Rail";
import TourCard from "@/src/utils/TourCard";
import type { TourCardData } from "@/src/utils/TourData";
import { getPublishedHubs, getPublishedHubSpokes } from "@/src/lib/content";
import { destinationPath } from "@/src/lib/destinationRoutes";
import { s } from "@/src/lib/cms";
import { r2Url } from "@/src/lib/imageHost";
import { getHomeCopy } from "@/src/app/content";
import { getContact } from "@/src/lib/pages/siteSettings";
import { waLink } from "@/src/lib/contact";

const DEST_PHOTO = (name: string) => r2Url(`somnath-dwarka/destinations/${name}.webp`);

/* ------------------------------ quick tiles ------------------------------ */

const QUICK = [
  { href: "/somnath-dwarka-tour-package/", title: "Tour packages", sub: "Private trips, 1 to 6 days", image: "/images/home/somnath-cta.webp" },
  { href: "/somnath-dwarka-taxi-service/", title: "Taxi service", sub: "Car with driver, fixed fares", image: "/images/reach/road.webp" },
  { href: "/hotels/", title: "Hotels", sub: "Near the temples, every budget", image: "/images/hotels/hero.webp" },
  { href: "/temples/", title: "Temples", sub: "Jyotirlingas and shrines", image: "/images/places/dwarka/dwarkadhish-temple.webp" },
  { href: "/festivals/", title: "Festivals", sub: "Janmashtami, Shivratri, fairs", image: "/images/festivals/festival-hero.webp" },
  { href: "/plan/", title: "Plan & guides", sub: "Routes, timings, best time", image: "/images/places/dwarka/sudarshan-setu.webp" },
];

/** The row of six small photo tiles under the hero, one per money and plan hub. */
export function HomeQuickTiles() {
  return (
    <Container className="mt-5">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {QUICK.map((q) => (
          <li key={q.href}>
            <ImageTile href={q.href} image={q.image} title={q.title} sub={q.sub} ratio="aspect-[16/10]" size="sm" sizes="(max-width: 640px) 50vw, 200px" />
          </li>
        ))}
      </ul>
    </Container>
  );
}

/* --------------------------------- intro --------------------------------- */

/**
 * The answer-first intro under the tiles: the CMS lead (price, hotels, car) in
 * plain prose, with the route facts and the two actions beside it. It carries
 * the head-term copy the old hero held, so the page still answers the query in
 * its first screen of text.
 */
export async function HomeIntro() {
  const [{ hero, waText }, contact] = await Promise.all([getHomeCopy(), getContact()]);
  const facts = [
    { Icon: Route, label: "Core route", value: "2 nights / 3 days" },
    { Icon: MapPin, label: "Dwarka to Somnath", value: "about 233 km" },
    { Icon: Car, label: "Vehicle", value: "Private AC car, your group only" },
  ];
  return (
    <Container className="mt-10">
      <div className="grid gap-8 border-b border-[#e6e3dc] pb-10 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#c24400]">Jyotirlinga pilgrimage · Gujarat</p>
          <p className="mt-3 text-[17px] leading-[28px] text-[#1a1a1a] md:text-[18px] md:leading-[30px]">
            {hero.lead} <strong className="font-bold">{hero.priceLine}</strong> {hero.priceTail}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={waLink(contact, waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff5b00] px-6 text-[15px] font-bold text-white hover:bg-[#eb5200]"
            >
              <MessageCircle size={18} aria-hidden="true" /> {hero.cta}
            </a>
            <a
              href="#enquire"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#1a1a1a] px-6 text-[15px] font-bold text-[#1a1a1a] hover:bg-[#f5f3ef]"
            >
              <ClipboardList size={18} aria-hidden="true" /> Get a written quote
            </a>
          </div>
        </div>
        <dl className="divide-y divide-[#e6e3dc] self-start rounded-xl border border-[#e6e3dc]">
          {facts.map(({ Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3.5 px-4 py-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ef] text-[#1a1a1a]">
                <Icon size={18} aria-hidden="true" />
              </span>
              <div>
                <dt className="text-[13px] text-[#63687a]">{label}</dt>
                <dd className="text-[15px] font-bold text-[#1a1a1a]">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </Container>
  );
}

/* ------------------------------ package rails ----------------------------- */

/** A titled rail of package cards with an "All …" link, the EMI product row. */
export function PackageRail({
  title,
  subtitle,
  href,
  linkLabel,
  packages,
}: {
  title: string;
  subtitle?: string;
  href: string;
  linkLabel: string;
  packages: TourCardData[];
}) {
  if (!packages.length) return null;
  return (
    <Container as="section" className="md:mt-12">
      <SectionHead title={title} subtitle={subtitle} href={href} linkLabel={linkLabel} />
      <Rail label={title} itemClass="w-[78%] sm:w-[46%] md:w-[31%] lg:w-[23.6%]">
        {packages.map((p) => (
          <TourCard key={p.id} pkg={p} />
        ))}
      </Rail>
    </Container>
  );
}

/* ------------------------------ hub tiles -------------------------------- */

const CIRCUITS = [
  { slug: "somnath-dwarka-tour-package", title: "Somnath Dwarka", image: "/images/home/HomeHero.webp" },
  { slug: "somnath-dwarka-gir-tour-package", title: "Somnath Dwarka Gir", image: "/images/gir/gir-hero.webp" },
  { slug: "gujarat-tour-packages", title: "All Gujarat", image: "/images/home/StatueOfUnity.webp" },
];

const DEST_IMAGE: Record<string, string> = {
  "kutch-tour-package": DEST_PHOTO("kutch"),
  "statue-of-unity-tour-package": "/images/home/StatueOfUnity.webp",
  "gir-tour-package": "/images/gir/gir-hero.webp",
  "palitana-tour-package": DEST_PHOTO("palitana"),
  "saputara-tour-package": DEST_PHOTO("saputara"),
  "diu-tour-package": DEST_PHOTO("diu"),
  "ahmedabad-tour-package": DEST_PHOTO("ahmedabad"),
  "porbandar-tour-package": DEST_PHOTO("porbandar"),
  "ambaji-tour-package": DEST_PHOTO("ambaji"),
};

const DEST_ORDER = Object.keys(DEST_IMAGE);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * "Tour packages by destination": a rail of photo tiles, one per package hub
 * (circuits first, then single-destination hubs), each with its live count of
 * packages. Every package hub on the site is one click from home.
 */
export async function HubTiles({ packageCounts }: { packageCounts: Record<string, number> }) {
  const [hubs, spokes] = await Promise.all([getPublishedHubs(), getPublishedHubSpokes()]);
  const spokeCount: Record<string, number> = {};
  for (const sp of spokes as Array<Record<string, unknown>>) {
    const hub = String(sp.hub ?? "");
    spokeCount[hub] = (spokeCount[hub] ?? 0) + 1;
  }
  const rank = (slug: string) => {
    const i = DEST_ORDER.indexOf(slug);
    return i === -1 ? DEST_ORDER.length : i;
  };
  const destinations = (hubs as Array<Record<string, unknown>>)
    .filter((h) => s(h, "hub_kind") === "destination")
    .sort((a, b) => rank(String(a.slug)) - rank(String(b.slug)));

  const tiles = [
    ...CIRCUITS.map((c) => {
      const hub = (hubs as Array<Record<string, unknown>>).find((h) => h.slug === c.slug);
      const img = (hub?.hero_image as { url?: string } | undefined)?.url;
      const n = (packageCounts[c.slug] ?? 0) + (spokeCount[c.slug] ?? 0);
      return { href: `/${c.slug}/`, title: c.title, image: img || c.image, count: n ? plural(n, "tour package", "tour packages") : "Tour packages" };
    }),
    ...destinations.map((h) => {
      const slug = String(h.slug);
      const img = (h.hero_image as { url?: string } | undefined)?.url;
      const n = spokeCount[slug] ?? 0;
      return {
        href: destinationPath(slug),
        title: s(h, "title").replace(/ Tour Packages?$/i, ""),
        image: img || DEST_IMAGE[slug] || "",
        count: n ? plural(n + 1, "tour package", "tour packages") : "Tour packages",
      };
    }),
  ];

  return (
    <Container as="section" className="md:mt-12">
      <SectionHead
        title="Gujarat tour packages by destination"
        subtitle="Private tours with your own car, driver and named hotels."
        href="/gujarat-tour-packages/"
        linkLabel="All Gujarat tours"
      />
      <Rail label="Tour packages by destination" itemClass="w-[44%] sm:w-[30%] md:w-[23%] lg:w-[15.8%]">
        {tiles.map((t) => (
          <ImageTile key={t.href} href={t.href} image={t.image} title={t.title} count={t.count} ratio="aspect-[3/4]" size="lg" />
        ))}
      </Rail>
    </Container>
  );
}

/* ------------------------------ places tiles ------------------------------ */

const PLACES = [
  { href: "/somnath/places/somnath-temple/", title: "Somnath Temple", sub: "First of the 12 Jyotirlingas", image: "/images/places/somnath/somnath-temple.webp" },
  { href: "/dwarka/places/dwarkadhish-temple/", title: "Dwarkadhish Temple", sub: "Krishna's Jagat Mandir", image: "/images/places/dwarka/dwarkadhish-temple.webp" },
  { href: "/dwarka/places/nageshwar-jyotirlinga/", title: "Nageshwar Jyotirlinga", sub: "On the Dwarka to Okha road", image: "/images/places/dwarka/nageshwar-jyotirlinga.webp" },
  { href: "/dwarka/places/bet-dwarka/", title: "Bet Dwarka", sub: "Island temple, via Sudarshan Setu", image: "/images/places/dwarka/bet-dwarka.webp" },
  { href: "/somnath/places/triveni-sangam/", title: "Triveni Sangam", sub: "Where three rivers meet the sea", image: "/images/places/somnath/triveni-sangam.webp" },
  { href: "/somnath/places/bhalka-tirth/", title: "Bhalka Tirth", sub: "Where Krishna left the world", image: "/images/places/somnath/bhalka-tirth.webp" },
  { href: "/dwarka/places/shivrajpur-beach/", title: "Shivrajpur Beach", sub: "Blue Flag beach near Dwarka", image: "/images/places/dwarka/shivrajpur-beach.webp" },
  { href: "/dwarka/places/rukmini-temple/", title: "Rukmini Temple", sub: "2 km outside Dwarka town", image: "/images/places/dwarka/rukmini-temple.webp" },
];

/** "Places to visit": photo tiles of the main sights, linking the place guides and their hubs. */
export function PlacesTiles() {
  return (
    <Container as="section" className="md:mt-12">
      <SectionHead
        title="Places to visit in Somnath and Dwarka"
        subtitle="The temples, ghats and beaches every itinerary is built around."
        href="/dwarka/places/"
        linkLabel="All places"
      />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {PLACES.map((p) => (
          <li key={p.href}>
            <ImageTile href={p.href} image={p.image} title={p.title} sub={p.sub} ratio="aspect-[4/3]" />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[14px] text-[#3f4451]">
        More:{" "}
        <Link href="/somnath/places/" className="font-bold text-[#1a1a1a] underline underline-offset-4">places in Somnath</Link>
        {" · "}
        <Link href="/dwarka/places/" className="font-bold text-[#1a1a1a] underline underline-offset-4">places in Dwarka</Link>
        {" · "}
        <Link href="/gir/places/" className="font-bold text-[#1a1a1a] underline underline-offset-4">Gir</Link>
        {" · "}
        <Link href="/junagadh-girnar/places/" className="font-bold text-[#1a1a1a] underline underline-offset-4">Junagadh and Girnar</Link>
      </p>
    </Container>
  );
}

/* ----------------------------- interest tiles ----------------------------- */

const INTERESTS = [
  { href: "/temples/", title: "Temples of Gujarat", sub: "Dakor, Virpur, Salangpur, Chotila", image: "/images/temples/dwarka-timings.webp" },
  { href: "/heritage-tours-gujarat/", title: "Heritage tours", sub: "Rani ki Vav, Dholavira, Lothal", image: DEST_PHOTO("ahmedabad") },
  { href: "/wildlife-nature-tours/", title: "Wildlife & nature", sub: "Gir lions, Velavadar, Little Rann", image: "/images/gir/gir-hero.webp" },
  { href: "/junagadh-girnar/", title: "Junagadh & Girnar", sub: "Ropeway, Uparkot, Jain temples", image: "/images/junagadh-girnar/junagadh-girnar-hero.webp" },
  { href: "/kutch-rann/", title: "Rann of Kutch", sub: "White Rann, Rann Utsav, crafts", image: DEST_PHOTO("kutch") },
  { href: "/statue-of-unity/", title: "Statue of Unity", sub: "Tickets, gallery, safari park", image: "/images/home/StatueOfUnity.webp" },
];

/** "Browse by interest": the interest and destination guide hubs as photo tiles. */
export function InterestTiles() {
  return (
    <Container as="section" className="md:mt-12">
      <SectionHead title="Browse by interest" subtitle="From Jyotirlinga darshan to lion safaris: find your kind of Gujarat." href="/guides/" linkLabel="All guides" />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
        {INTERESTS.map((t) => (
          <li key={t.href}>
            <ImageTile href={t.href} image={t.image} title={t.title} sub={t.sub} ratio="aspect-[4/3] sm:aspect-[4/5]" />
          </li>
        ))}
      </ul>
    </Container>
  );
}
