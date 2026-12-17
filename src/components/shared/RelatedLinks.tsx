import Link from "next/link";
import Image from "@/src/components/shared/Img";
import { ArrowUpRight } from "lucide-react";
import { FLEET_IMAGE } from "@/src/config/fleetImages";
import { canonicalPath } from "@/src/lib/links";
import { r2Url } from "@/src/lib/imageHost";

export type RelatedLink = {
  target: string;
  anchor: string;
  type?: "hub" | "pillar" | "money" | "sibling" | "spoke";
};

// Short label per link type, so the cards read as a wayfinding grid.
const TYPE_LABEL: Record<NonNullable<RelatedLink["type"]>, string> = {
  hub: "Main package",
  pillar: "Travel guide",
  money: "Book & compare",
  sibling: "Plan your trip",
  spoke: "Read more",
};

/**
 * Resolve a real image for a link target from keywords in its path. Every
 * branch points at a file in /public or a fleet photo on R2, so the
 * thumbnails always load (no broken images).
 */
export function linkImage(target: string): string {
  const t = target.toLowerCase();
  const dest = (name: string) => r2Url(`somnath-dwarka/destinations/${name}.webp`);
  if (t.includes("kutch") || t.includes("rann")) return dest("kutch");
  if (t.includes("palitana") || t.includes("jain")) return dest("palitana");
  if (t.includes("diu")) return dest("diu");
  if (t.includes("saputara")) return dest("saputara");
  if (t.includes("porbandar")) return dest("porbandar");
  if (t.includes("ambaji")) return dest("ambaji");
  if (t.includes("ahmedabad") || t.includes("heritage")) return dest("ahmedabad");
  if (t.includes("taxi") || t.includes("cab")) return FLEET_IMAGE.ertiga;
  if (t.includes("statue") || t.includes("unity")) return "/images/home/StatueOfUnity.webp";
  // Junagadh-Girnar before Gir: "junagadh-girnar" contains "gir".
  if (t.includes("junagadh") || t.includes("girnar")) return "/images/junagadh-girnar/junagadh-girnar-hero.webp";
  if (t.includes("gir")) return "/images/gir/gir-hero.webp";
  if (t.includes("festival")) return "/images/festivals/festival-hero.webp";
  if (t.includes("hotel")) return "/images/hotels/hero.webp";
  if (t.includes("somnath") && t.includes("dwarka")) return "/images/home/HomeHero.webp";
  if (t.includes("somnath")) return "/images/home/SomnathLongImage.webp";
  if (t.includes("dwarka")) return "/images/home/DwarikaLongImage.webp";
  return "/images/CTA.webp";
}

/**
 * Related-links module (SOP §8). Enforces the per-page minimum at build/QA
 * time via lib/links.ts (up-to-pillar + into-money + ≥2 siblings). Renders
 * real <a href> links with rotated anchors and a photo thumbnail per card.
 */
export default function RelatedLinks({
  links,
  heading = "Related pages",
}: {
  links: RelatedLink[];
  heading?: string;
}) {
  if (!links?.length) return null;
  return (
    <nav className="mx-auto w-full max-w-[1280px] px-4 py-10 md:px-6 md:py-12" aria-labelledby="related-heading">
      <h2 id="related-heading" className="mb-5 text-[20px] font-[860] leading-[26px] tracking-[-0.01em] text-[#1a1a1a] md:text-[24px] md:leading-[30px]">
        {heading}
      </h2>
      {/* EMI "explore more" cards: photo on top, type eyebrow, bold title. */}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {links.map((l) => {
          const label = TYPE_LABEL[l.type ?? "spoke"];
          return (
            <li key={l.target + l.anchor}>
              <Link
                href={canonicalPath(l.target)}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white transition-shadow hover:shadow-[0_10px_28px_rgba(26,43,73,0.12)]"
              >
                <span className="relative block aspect-[16/9] overflow-hidden bg-[#f5f3ef]">
                  <Image src={linkImage(l.target)} alt="" fill sizes="(max-width: 640px) 50vw, 300px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                </span>
                <span className="flex flex-1 flex-col p-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#63687a]">{label}</span>
                  <span className="mt-1 line-clamp-2 text-[15px] font-extrabold leading-[20px] text-[#1a2b49] first-letter:uppercase group-hover:underline">
                    {l.anchor}
                  </span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-[13px] font-bold text-[#1a1a1a]">
                    Open <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
