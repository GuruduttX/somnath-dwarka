"use client";

import { CalendarDays, Flame, Users, MessageCircle, ArrowRight } from "lucide-react";
import { rich, type RichBold } from "@/src/lib/pages/rich";
import type { FESTIVALS_PAGE_DEFAULTS } from "@/src/app/festivals/content";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

const HERO_IMG = "/images/festivals/festival-hero.webp";

/** Chip icons by position; the labels are CMS copy (festivals page, hero.chips). */
const CHIP_ICONS = [Flame, Users, CalendarDays];

const Bold: RichBold = ({ children }) => <strong className="font-bold text-[#1a1a1a]">{children}</strong>;

/** The /festivals/ hero in the EMI header pattern. Copy comes from the parent server page (CMS page "festivals", field hero). */
export default function FestivalsHero({ count, copy }: { count: number; copy: (typeof FESTIVALS_PAGE_DEFAULTS)["hero"] }) {
  const contact = useContact();
  return (
    <PageHeader
      id="festivals-hero"
      eyebrow={copy.badge}
      title={copy.h1Start}
      titleSoft={copy.h1Highlight}
      lead={rich(copy.intro, undefined, Bold)}
      chips={copy.chips.map((label, i) => {
        const Icon = CHIP_ICONS[i % CHIP_ICONS.length];
        return (
          <>
            <Icon size={14} className="text-[#c24400]" aria-hidden="true" /> {label}
          </>
        );
      })}
      actions={
        <>
          <EnquireButton service="Tour Package">
            {copy.primaryCta} <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
          <a href={waLink(contact, copy.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
            <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {copy.whatsappCta}
          </a>
        </>
      }
      image={{ src: HERO_IMG, alt: copy.imageAlt, caption: copy.floatTitle, sub: copy.floatText }}
    >
      <p className="mt-3 text-[13px] text-[#63687a]">
        {count} festival {count === 1 ? "guide" : "guides"} · {copy.countNote}
      </p>
    </PageHeader>
  );
}
