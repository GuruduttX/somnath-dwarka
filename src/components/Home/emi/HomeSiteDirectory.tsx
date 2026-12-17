import { cache } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Container from "@/src/components/emi/Container";
import SectionHead from "@/src/components/emi/SectionHead";
import ImageTile from "@/src/components/emi/ImageTile";
import { linkImage } from "@/src/components/shared/RelatedLinks";
import { STATIC_ROUTES, type RouteType } from "@/src/config/routes";
import { getPublishedHubs, getPublishedPillars, getPublishedTrustPages, RESERVED_ROOT_SLUGS } from "@/src/lib/content";
import { publishedCustomPagesForSitemap } from "@/src/lib/customPages";
import { hiddenPagePaths } from "@/src/lib/pages/visibility";
import { s, type Doc } from "@/src/lib/cms";

/*
  Home → every top-level page. Each hub links all of its spokes, so linking
  every top-level page from here puts the whole site within a few clicks of
  the home page. The lists are built from the same sources as the sitemap
  (code routes, CMS hubs, pillars, trust pages, custom pages), so a page added
  in the CMS joins the home page on its own; anything not classified lands in
  the last group rather than being left out.
*/

type Item = { path: string; label: string };

/** Tour hubs that live in their own code folders rather than as CMS hubs. */
const CODE_TOUR_HUBS: Item[] = [
  { path: "/somnath-dwarka-tour-package/", label: "Somnath Dwarka tour packages" },
  { path: "/somnath-dwarka-gir-tour-package/", label: "Somnath Dwarka Gir tour packages" },
  { path: "/gujarat-tour-packages/", label: "Gujarat tour packages" },
];

const PLAN_TYPES: RouteType[] = ["cabHub", "hotelHub", "journey", "festival", "guide", "comparison", "tool"];

const FALLBACK_IMAGE = linkImage("/__none__/");

const SMALL_WORDS = new Set(["of", "and", "the", "to", "in"]);

/** Tidies CMS titles typed in caps: "Statue OF Unity" → "Statue of Unity", "DIU" → "Diu". */
const displayName = (name: string) =>
  name
    .split(" ")
    .map((w, i) => {
      if (w.length < 2 || w !== w.toUpperCase() || !/[A-Z]/.test(w)) return w;
      const lower = w.toLowerCase();
      return i > 0 && SMALL_WORDS.has(lower) ? lower : w.charAt(0) + lower.slice(1);
    })
    .join(" ");

const prettify = (path: string) => {
  const t = path.replace(/\//g, " ").trim().split("-").join(" ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const isTopLevel = (path: string) => /^\/[^/]+\/$/.test(path);

/** One read per render, shared by both sections. */
const directory = cache(async () => {
  const [hubs, pillars, trust, custom, hidden] = await Promise.all([
    getPublishedHubs(),
    getPublishedPillars(),
    getPublishedTrustPages(),
    publishedCustomPagesForSitemap(),
    hiddenPagePaths(),
  ]);
  const hiddenSet = new Set(hidden);
  const seen = new Set<string>(["/"]);
  const take = (list: Item[], it: Item) => {
    if (!isTopLevel(it.path) || seen.has(it.path) || hiddenSet.has(it.path)) return;
    seen.add(it.path);
    list.push(it);
  };
  const live = (d: Doc) => !d.noindex && typeof d.slug === "string" && !RESERVED_ROOT_SLUGS.has(String(d.slug));

  const destinations: Item[] = [];
  take(destinations, { path: "/somnath/", label: "Somnath" });
  take(destinations, { path: "/dwarka/", label: "Dwarka" });
  pillars.filter(live).forEach((d) =>
    take(destinations, { path: `/${d.slug}/`, label: displayName(s(d, "destination") || s(d, "title")) })
  );

  const tours: Item[] = [];
  CODE_TOUR_HUBS.forEach((it) => take(tours, it));
  const plan: Item[] = [];
  STATIC_ROUTES.filter((r) => PLAN_TYPES.includes(r.type) || r.path === "/temples/").forEach((r) =>
    take(plan, { path: r.path, label: r.label })
  );
  hubs.filter(live).forEach((d) => {
    const it = { path: `/${d.slug}/`, label: displayName(s(d, "title")) || prettify(`/${d.slug}/`) };
    const kind = s(d, "hub_kind");
    take(kind === "temples" || kind === "data" ? plan : tours, it);
  });

  const about: Item[] = [];
  STATIC_ROUTES.filter((r) => r.type === "trust").forEach((r) => take(about, { path: r.path, label: r.label }));
  trust.filter(live).forEach((d) =>
    take(about, { path: `/${d.slug}/`, label: displayName(s(d, "title")) || prettify(`/${d.slug}/`) })
  );

  // Anything else on the top level (custom pages, new code routes).
  const more: Item[] = [];
  custom.forEach((c) => take(more, { path: c.path, label: prettify(c.path) }));
  STATIC_ROUTES.forEach((r) => take(more, { path: r.path, label: r.label }));

  return { destinations, tours, plan, about, more };
});

function LinkCards({ title, items }: { title: string; items: Item[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h3 className="mb-3 text-[17px] font-extrabold text-[#1a2b49]">{title}</h3>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-1">
        {items.map((it) => (
          <li key={it.path}>
            <Link
              href={it.path}
              className="group flex h-full min-h-11 items-center justify-between gap-2 rounded-xl border border-[#e6e3dc] bg-white px-3 py-2 text-[13.5px] leading-[18px] font-semibold md:gap-3 md:px-4 md:py-3 md:text-[14.5px] text-[#1a1a1a] transition-colors hover:border-[#c6cad2] hover:bg-[#f8f7f4]"
            >
              <span>{it.label}</span>
              <ArrowRight size={15} aria-hidden="true" className="hidden shrink-0 text-[#63687a] group-hover:text-[#1a1a1a] sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every destination pillar: photo tiles where the site has the place's photo, text cards for the rest. */
export async function DestinationDirectory() {
  const { destinations } = await directory();
  const withPhoto = destinations.map((d) => ({ ...d, image: linkImage(d.path) })).filter((d) => d.image !== FALLBACK_IMAGE);
  const withoutPhoto = destinations.filter((d) => linkImage(d.path) === FALLBACK_IMAGE);
  return (
    <section className="md:mt-12" aria-labelledby="all-destinations">
      <Container>
        <SectionHead
          id="all-destinations"
          title="Explore Gujarat by destination"
          subtitle="Every travel guide on the site, from the temple towns to the Rann."
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
          {withPhoto.map((d) => (
            <li key={d.path}>
              <ImageTile href={d.path} image={d.image} title={d.label} sub="Travel guide" ratio="aspect-[4/3] sm:aspect-[4/5]" />
            </li>
          ))}
        </ul>
        {withoutPhoto.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {withoutPhoto.map((d) => (
              <li key={d.path}>
                <Link
                  href={d.path}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e3dc] bg-white px-4 py-2 text-[14px] font-semibold text-[#1a1a1a] hover:border-[#c6cad2] hover:bg-[#f8f7f4]"
                >
                  {d.label} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </Container>
    </section>
  );
}

/** Every other top-level page, grouped, so nothing on the site is out of reach of the home page. */
export async function SiteDirectory() {
  const { tours, plan, about, more } = await directory();
  return (
    <section className="md:mt-12" aria-labelledby="site-directory">
      <Container>
        <SectionHead
          id="site-directory"
          title="Everything on this site"
          subtitle="Tour packages, trip planning and the people behind them, all in one place."
        />
        <div className={`grid gap-8 md:grid-cols-2 ${more.length ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          <LinkCards title="Tour packages" items={tours} />
          <LinkCards title="Plan your trip" items={plan} />
          <LinkCards title="About us & help" items={about} />
          <LinkCards title="More pages" items={more} />
        </div>
      </Container>
    </section>
  );
}
