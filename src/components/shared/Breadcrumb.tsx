import Link from "next/link";
import type { Crumb } from "@/src/lib/seo";

/**
 * Breadcrumb rendered from the breadcrumb_parent chain (SOP §4, §8).
 * Pair with breadcrumbSchema() in JSON-LD on the same page.
 *
 * Plain gray text with no background — used both inline on content pages and
 * as the overlay just below the navbar on full-bleed hero pages (PageShell
 * `flushHero`).
 */
export default function Breadcrumb({
  crumbs,
  light = false,
  center = false,
  full = false,
}: {
  crumbs: Crumb[];
  light?: boolean;
  /** Centres the trail, for heroes whose content is centred too. */
  center?: boolean;
  /** Full-bleed gutters (matches full-width page content instead of max-w-7xl). */
  full?: boolean;
}) {
  if (!crumbs?.length) return null;

  // Container matches the page/hero grid so the crumb lines up with the content
  // and imagery below it rather than sitting inset. `full` widens the gutters to
  // match full-width pages (e.g. the guide detail layout).
  // EMI layout: one 1280px page container for every template, crumb first.
  const container = full
    ? "mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6"
    : "mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6";

  return (
    <nav aria-label="Breadcrumb" className={container}>
      <ol
        className={`flex flex-wrap items-center gap-1 text-[13px] ${center ? "justify-center" : ""} ${light ? "text-white/70" : "text-[#63687a]"}`}
      >
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.path} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className={`font-semibold ${light ? "text-white" : "text-[#1a1a1a]"}`}>
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.path} className={`transition-colors ${light ? "hover:text-amber-400 text-white/90" : "hover:text-[#1a1a1a] hover:underline"}`}>
                    {c.name}
                  </Link>
                  <span aria-hidden="true" className={light ? "text-white/30" : "text-[#c6cad2]"}>
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
