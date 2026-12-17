"use client";

import Link from "next/link";
import { Shield, Car, Hotel, UserCheck, ArrowRight, Phone, ChevronRight } from "lucide-react";
import { rich, type RichLink } from "@/src/lib/pages/rich";
import type { AboutPageContent } from "@/src/app/about/content";
import PageHeader, { primaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

/** Icons of the feature cards, by position; the words are CMS copy (page "about"). */
const FEATURE_ICONS = [Shield, Car, Hotel, UserCheck] as const;

const DescriptionLink: RichLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-[#1a1a1a] underline underline-offset-4">
    {children}
  </a>
);

/**
 * The /about/ header in the EMI pattern. The page renders without PageShell,
 * so it carries its own breadcrumb. The old pilgrim count, years and rating
 * figures are not shown: none of them is verified.
 */
export default function AboutHero({ content: c }: { content: AboutPageContent["hero"] }) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
        <ol className="flex items-center gap-1.5 text-[13px] text-[#63687a]">
          <li>
            <Link href="/" className="hover:text-[#1a1a1a] hover:underline">
              {c.breadcrumbHome}
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#c6cad2]">
            <ChevronRight size={13} />
          </li>
          <li aria-current="page" className="text-[#1a1a1a]">
            {c.breadcrumbCurrent}
          </li>
        </ol>
      </nav>

      <PageHeader
        id="about-hero"
        eyebrow={c.badge}
        title={c.titleLead}
        titleSoft={c.titleHighlight}
        lead={rich(c.description, DescriptionLink)}
        actions={
          <>
            <Link href="/somnath-dwarka-tour-package/" className={primaryBtn}>
              {c.exploreLabel} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <EnquireButton variant="secondary" service="Tour Package">
              <Phone size={16} aria-hidden="true" /> {c.talkLabel}
            </EnquireButton>
          </>
        }
        image={{ src: "/images/home/HomeHero.webp", alt: c.mainImageTitle, caption: c.mainImageTitle, sub: c.mainImageLocation }}
      >
        {c.features.length ? (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {c.features.map(({ label, desc }, i) => {
              const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
              return (
                <li key={label} className="flex gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#fff1e8] text-[#c24400]">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-extrabold text-[#1a1a1a]">{label}</span>
                    <span className="block text-[14px] leading-[21px] text-[#63687a]">{desc}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </PageHeader>
    </>
  );
}
