import Link from "next/link";
import { Scale, ArrowUpRight, ArrowRight, Sparkles } from "lucide-react";
import { getDataset } from "@/src/lib/datasets/store";
import { getPageCopy } from "@/src/lib/sectionCopy";
import { COMPARISONS_DATASET } from "@/src/lib/cms-groups/catalog";
import { COMPARE_PAGE } from "@/src/app/compare/content";

/**
 * "Compare & decide" section for the plan hub. Lists every /compare/ page as a
 * card so travellers weighing an option (which package, how many days, which
 * transport) can reach the honest side-by-side pages from one place.
 *
 * Reads the live site_comparisons dataset, so a comparison added through the
 * CMS appears here too — no second list to keep in sync. Its copy is the
 * planSection field of the "compare" page copy (src/app/compare/content.ts).
 */
export default async function CompareSection() {
  const [comparisons, { planSection: copy }] = await Promise.all([
    getDataset(COMPARISONS_DATASET),
    getPageCopy(COMPARE_PAGE),
  ]);
  if (!comparisons.length) return null;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-10">
        <div className="max-w-2xl">
          <span className="items-center gap-1.5 inline-flex text-[12px] font-bold uppercase tracking-[0.08em] text-[#c24400]">
            <Scale size={14} />
            {copy.badge}
          </span>
          <h2 className="text-[22px] font-[860] leading-[28px] md:text-[28px] md:leading-[34px] text-[#1a2b49] mt-5">
            {copy.headingStart} <span className="text-[#63687a]">{copy.headingHighlight}</span>
          </h2>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-gray-500">
            {copy.intro}
          </p>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {comparisons.map((c) => {
            const options = [c.optionA, c.optionB, c.optionC].filter(Boolean) as string[];
            return (
              <li key={c.slug}>
                <Link
                  href={`/compare/${c.slug}/`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 "
                >
                  {/* corner glow */}
                  <div
                    className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.16)_0%,transparent_70%)] transition-transform duration-500 group-hover:scale-150"
                    aria-hidden="true"
                  />

                  <div className="relative flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-[#e6e3dc] transition-colors group-hover:bg-orange-500 group-hover:text-white">
                      <Scale size={18} />
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="text-gray-300 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange-600"
                    />
                  </div>

                  {/* option-vs-option pills */}
                  <div className="relative mt-5 flex flex-wrap items-center gap-1.5">
                    {options.map((opt, i) => (
                      <span key={opt} className="inline-flex items-center gap-1.5">
                        {i > 0 ? (
                          <span className="text-[11px] font-black uppercase text-orange-400">vs</span>
                        ) : null}
                        <span className="rounded-lg border border-[#e6e3dc] bg-[#f8f7f4] px-2.5 py-1 text-[12px] font-bold text-[#1a2b49]">
                          {opt}
                        </span>
                      </span>
                    ))}
                  </div>

                  <p className="relative mt-4 flex-1 text-[13px] leading-relaxed text-gray-500 line-clamp-3">
                    {c.verdict}
                  </p>

                  <span className="relative mt-5 inline-flex items-center gap-1.5 border-t border-[#e6e3dc] pt-3 text-[11.5px] font-extrabold uppercase tracking-wider text-orange-600">
                    {copy.cardCta}
                    <ArrowRight size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 text-center">
          <Link
            href="/compare/"
            className="inline-flex items-center gap-2 rounded-full border border-[#e6e3dc] bg-white px-5 py-3 text-sm font-bold text-orange-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md"
          >
            <Sparkles size={15} className="text-orange-500" />
            {copy.allLink}
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
