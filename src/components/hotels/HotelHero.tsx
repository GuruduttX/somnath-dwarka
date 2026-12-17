"use client";

import { MapPin, Waves, BedDouble, BadgeCheck, MessageCircle, ArrowRight } from "lucide-react";
import { rich, type RichBold } from "@/src/lib/pages/rich";
import type { HotelsPageCopy } from "@/src/app/hotels/content";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

const HERO_IMG = "/images/hotels/hero.webp";

/** Icons by position; the labels are CMS copy (page "hotels", hero.chips). */
const CHIP_ICONS = [MapPin, Waves, BedDouble, BadgeCheck];

const Bold: RichBold = ({ children }) => <strong className="font-bold text-[#1a1a1a]">{children}</strong>;

/** The /hotels/ hero in the EMI header pattern. Copy comes from the parent server page (CMS page "hotels", field hero). */
export default function HotelHero({ copy }: { copy: HotelsPageCopy["hero"] }) {
  const contact = useContact();
  return (
    <PageHeader
      id="hotels-hero"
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
      facts={copy.stats.map((s) => ({ value: s.value, label: s.label }))}
      actions={
        <>
          <EnquireButton service="Hotel Booking">
            {copy.primaryCta} <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
          <a href={waLink(contact, copy.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
            <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {copy.whatsappCta}
          </a>
        </>
      }
      image={{ src: HERO_IMG, alt: copy.imageAlt, caption: copy.floatTitle, sub: copy.locationTitle }}
    />
  );
}
