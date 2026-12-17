"use client";

import { useMemo, useState } from "react";
import { X, Clock, MapPin, Users, ArrowDownUp, Compass } from "lucide-react";
import TourCard from "@/src/utils/TourCard";
import type { TourPackage } from "@/src/utils/TourData";
import YatraBanner from "./YatraBanner";
import { EXPLORER_GROUP_COPY, type ExplorerGroup, type YatraBannerCopy } from "./copy";

/** Mirrors PackageBucket in config/packageSpokes.ts. */
type Group = ExplorerGroup;
type Sort = "popular" | "price-asc" | "price-desc";

/* Section ids and icons are code; the default titles and blurbs are copy (./copy.ts). */
const GROUP_META: Record<Group, { id: string; title: string; blurb: string; icon: typeof Clock }> = {
  duration: { id: "by-duration", ...EXPLORER_GROUP_COPY.duration, icon: Clock },
  city: { id: "by-city", ...EXPLORER_GROUP_COPY.city, icon: MapPin },
  traveller: { id: "by-traveller", ...EXPLORER_GROUP_COPY.traveller, icon: Users },
  route: { id: "by-route", ...EXPLORER_GROUP_COPY.route, icon: Compass },
  transport: { id: "by-transport", ...EXPLORER_GROUP_COPY.transport, icon: ArrowDownUp },
};

const GROUP_ORDER: Group[] = ["duration", "city", "traveller", "route", "transport"];

const LENGTH_BUCKETS = [
  { key: "short", label: "Up to 3 Days", test: (d: number) => d <= 3 },
  { key: "mid", label: "4 Days", test: (d: number) => d === 4 },
  { key: "long", label: "5+ Days", test: (d: number) => d >= 5 },
] as const;

type Tagged = TourPackage & { group: Group };

export default function PackageExplorer({
  duration,
  city,
  traveller,
  route = [],
  transport = [],
  groupCopy,
  banner,
}: {
  duration: TourPackage[];
  city: TourPackage[];
  traveller: TourPackage[];
  route?: TourPackage[];
  transport?: TourPackage[];
  /**
   * Per-group title/blurb overrides. The default copy describes the
   * Somnath–Dwarka hub; a hub whose groups mean something else (the Gir
   * triangle, say) passes its own wording rather than forking this component.
   */
  groupCopy?: Partial<Record<Group, { title?: string; blurb?: string }>>;
  /** Copy of the YatraBanner above the traveller section; its code defaults when omitted. */
  banner?: YatraBannerCopy;
}) {
  const groupMeta = useMemo(() => {
    if (!groupCopy) return GROUP_META;
    const merged = { ...GROUP_META };
    for (const g of GROUP_ORDER) {
      if (groupCopy[g]) merged[g] = { ...merged[g], ...groupCopy[g] };
    }
    return merged;
  }, [groupCopy]);

  const all = useMemo<Tagged[]>(
    () => [
      ...duration.map((p) => ({ ...p, group: "duration" as const })),
      ...city.map((p) => ({ ...p, group: "city" as const })),
      ...traveller.map((p) => ({ ...p, group: "traveller" as const })),
      ...route.map((p) => ({ ...p, group: "route" as const })),
      ...transport.map((p) => ({ ...p, group: "transport" as const })),
    ],
    [duration, city, traveller, route, transport],
  );

  const priceBounds = useMemo(() => {
    const prices = all.map((p) => p.price).filter((p) => p > 0);
    return {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    };
  }, [all]);

  const availableGroups = useMemo(
    () => GROUP_ORDER.filter((g) => all.some((p) => p.group === g)),
    [all],
  );
  const availableLengths = useMemo(
    () => LENGTH_BUCKETS.filter((b) => all.some((p) => b.test(p.days))),
    [all],
  );

  // ── filter state ──
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<Set<Group>>(new Set());
  const [lengths, setLengths] = useState<Set<string>>(new Set());
  const [maxPrice, setMaxPrice] = useState(priceBounds.max);
  const [sort, setSort] = useState<Sort>("popular");

  const toggle = <T,>(set: Set<T>, value: T) => {
    const next = new Set(set);
    next.has(value) ? next.delete(value) : next.add(value);
    return next;
  };

  const priceActive = maxPrice > 0 && maxPrice < priceBounds.max;
  const activeCount =
    (query ? 1 : 0) + groups.size + lengths.size + (priceActive ? 1 : 0) + (sort !== "popular" ? 1 : 0);

  const clearAll = () => {
    setQuery("");
    setGroups(new Set());
    setLengths(new Set());
    setMaxPrice(priceBounds.max);
    setSort("popular");
  };

  // ── apply filters ──
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = all.filter((p) => {
      if (groups.size && !groups.has(p.group)) return false;
      if (q && !(`${p.title} ${p.location} ${p.groupType}`.toLowerCase().includes(q))) return false;
      if (lengths.size) {
        const hit = LENGTH_BUCKETS.some((b) => lengths.has(b.key) && b.test(p.days));
        if (!hit) return false;
      }
      if (priceActive && p.price > maxPrice) return false;
      return true;
    });

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    else list = [...list].sort((a, b) => Number(b.popular) - Number(a.popular));

    return list;
  }, [all, groups, query, lengths, priceActive, maxPrice, sort]);

  const byGroup = (g: Group) => filtered.filter((p) => p.group === g);
  const orderedGroups = availableGroups.filter((g) => !groups.size || groups.has(g));

  const chip = (active: boolean) =>
    `inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-[14px] font-bold transition-colors ${
      active
        ? "border-[#1a2b49] bg-[#1a2b49] text-white"
        : "border-[#d9d6cf] bg-white text-[#1a1a1a] hover:border-[#1a2b49]"
    }`;

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-8 md:px-6">
      {/* ── EMI filter bar: category + length chips, sort ── */}
      <div className="flex flex-col gap-3 border-b border-[#eeece8] pb-5">
        {availableGroups.length > 1 && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            <button type="button" onClick={() => setGroups(new Set())} className={chip(groups.size === 0)}>
              All packages
            </button>
            {availableGroups.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={groups.has(g)}
                onClick={() => setGroups((s) => toggle(s, g))}
                className={chip(groups.has(g))}
              >
                {(() => { const l = groupMeta[g].title.replace(/^Choose by /i, ""); return l.charAt(0).toUpperCase() + l.slice(1); })()}
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {availableLengths.length > 1 &&
            availableLengths.map((b) => (
              <button
                key={b.key}
                type="button"
                aria-pressed={lengths.has(b.key)}
                onClick={() => setLengths((s) => toggle(s, b.key))}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors ${
 lengths.has(b.key)
                    ? "border-[#ff5b00] bg-[#fff1e8] text-[#c24400]"
                    : "border-[#e6e3dc] bg-white text-[#3f4451] hover:border-[#ff5b00]"
                }`}
              >
                <Clock size={14} aria-hidden="true" /> {b.label}
              </button>
            ))}
          <div className="ml-auto flex items-center gap-3">
            <p className="hidden text-[14px] text-[#63687a] sm:block">
              <span className="font-bold text-[#1a1a1a]">{filtered.length}</span> of {all.length} packages
            </p>
            <label className="sr-only" htmlFor="pkg-sort">Sort packages</label>
            <select
              id="pkg-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-9 rounded-full border border-[#d9d6cf] bg-white px-3.5 text-[13px] font-semibold text-[#1a1a1a] outline-none focus:border-[#1a2b49]"
            >
              <option value="popular">Most popular</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-[13px] font-bold text-[#1a1a1a] underline underline-offset-4"
              >
                <X size={14} aria-hidden="true" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl bg-[#f5f3ef] px-6 py-14 text-center">
          <p className="text-[18px] font-extrabold text-[#1a1a1a]">No packages match these filters</p>
          <p className="mt-1 text-[15px] text-[#63687a]">Clear a filter to see every plan.</p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-5 inline-flex h-11 items-center rounded-full bg-[#ff5b00] px-6 text-[15px] font-bold text-white hover:bg-[#eb5200]"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {orderedGroups.map((g) => {
            const items = byGroup(g);
            const meta = groupMeta[g];
            const showBanner = g === "traveller"; // banner sits above the traveller section

            if (!items.length && !showBanner) return null;

            return (
              <div key={g}>
                {showBanner && (
                  <div className="mb-12">
                    <YatraBanner copy={banner} />
                  </div>
                )}
                {items.length > 0 && (
                  <section id={meta.id} aria-labelledby={`${meta.id}-h`} className="scroll-mt-24">
                    <div className="mb-4">
                      <h2
                        id={`${meta.id}-h`}
                        className="text-[20px] font-[860] leading-[26px] text-[#1a2b49] md:text-[24px] md:leading-[30px]"
                      >
                        {meta.title}
                      </h2>
                      {meta.blurb ? (
                        <p className="mt-1 max-w-[760px] text-[15px] leading-[23px] text-[#63687a]">{meta.blurb}</p>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {items.map((pkg) => (
                        <TourCard key={pkg.id} pkg={pkg} />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
