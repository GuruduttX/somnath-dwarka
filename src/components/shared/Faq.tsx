import { ChevronDown } from "lucide-react";
import { faqSchema } from "@/src/lib/seo";
import JsonLd from "@/src/components/seo/JsonLd";

export type FaqItem = { question: string; answer: string };

/**
 * FAQ accordion (SOP §1, §6) — uses native <details>/<summary> so the answer
 * text stays in the DOM (CSS-toggled), is always crawlable, keyboard-operable
 * and needs no JS. Emits FAQPage JSON-LD from the same data.
 *
 * Two-column card layout with a centered eyebrow + heading + subheading.
 */
export default function Faq({
  items,
  heading = "Frequently asked questions",
  eyebrow,
  subheading,
  withSchema = true,
  embedded = false,
}: {
  items: FaqItem[];
  heading?: string;
  /** Kept for existing callers; the EMI layout has no eyebrow pill. */
  eyebrow?: string;
  subheading?: string;
  withSchema?: boolean;
  /** Inside a detail page's main column: no page container of its own. */
  embedded?: boolean;
}) {
  if (!items?.length) return null;
  void eyebrow;
  return (
    <section
      id="faq"
      className={embedded ? "scroll-mt-24 pt-8" : "mx-auto w-full max-w-[1280px] scroll-mt-24 px-4 py-10 md:px-6 md:py-12"}
      aria-labelledby="faq-heading"
    >
      <div className={embedded ? "" : "max-w-[880px]"}>
        <h2 id="faq-heading" className="text-[20px] font-[860] leading-[26px] tracking-[-0.01em] text-[#1a1a1a] md:text-[24px] md:leading-[30px]">
          {heading}
        </h2>
        {subheading ? <p className="mt-1 text-[15px] leading-[22px] text-[#63687a]">{subheading}</p> : null}

        {/* EMI accordion rows: hairlines, bold question, chevron. Native
            <details> keeps every answer in the HTML for crawlers. */}
        <div className="mt-4 border-b border-[#e6e3dc]">
          {items.map((f, i) => (
            <details key={i} className="group border-t border-[#e6e3dc]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[16px] font-bold leading-snug text-[#1a1a1a] md:text-[17px]">{f.question}</span>
                <ChevronDown size={20} aria-hidden="true" className="shrink-0 text-[#1a1a1a] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <div className="pb-5 pr-8 text-[15px] leading-[24px] text-[#3f4451]">{f.answer}</div>
            </details>
          ))}
        </div>
      </div>

      {withSchema ? <JsonLd data={faqSchema(items)} /> : null}
    </section>
  );
}
