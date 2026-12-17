"use client";

import { MapPin, Sparkles, ArrowRight, MessageCircle, CalendarDays, Users } from "lucide-react";
import type { FESTIVAL_DETAIL_DEFAULTS } from "@/src/app/festivals/content";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

const FALLBACK = "/images/festivals/festival-hero.webp";

/** One festival's header in the EMI pattern: H1, city · deity, the answer, fact chips, actions and the photo. */
export default function FestivalDetailHero({
  image,
  festival,
  h1,
  answerFirst,
  deity,
  city,
  season,
  crowd,
  eventVenue,
  dateThisYear,
  copy,
}: {
  image: string;
  festival: string;
  h1: string;
  answerFirst: string;
  deity: string;
  city: string;
  season: string;
  crowd: string;
  eventVenue: string;
  dateThisYear: string;
  /** CMS copy (page "festival-detail", field hero) with {festival}/{city} already filled in by the server page. */
  copy: (typeof FESTIVAL_DETAIL_DEFAULTS)["hero"];
}) {
  const contact = useContact();
  const icon = "text-[#c24400]";
  return (
    <PageHeader
      id="festival-hero"
      title={h1}
      meta={
        <>
          <span className="inline-flex items-center gap-1 font-semibold text-[#1a1a1a]">
            <MapPin size={14} aria-hidden="true" /> {city}
          </span>
          {deity ? (
            <>
              <span aria-hidden="true">·</span> <span>{deity}</span>
            </>
          ) : null}
        </>
      }
      lead={answerFirst}
      chips={[
        season ? (
          <>
            <CalendarDays size={14} className={icon} aria-hidden="true" /> {season}
          </>
        ) : null,
        crowd ? (
          <>
            <Users size={14} className={icon} aria-hidden="true" /> {crowd} {copy.crowdSuffix}
          </>
        ) : null,
        eventVenue ? (
          <>
            <MapPin size={14} className={icon} aria-hidden="true" /> {eventVenue}
          </>
        ) : null,
        <>
          <Sparkles size={14} className={icon} aria-hidden="true" /> {dateThisYear ? dateThisYear : copy.datesPending}
        </>,
      ].filter(Boolean)}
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
      image={{ src: image || FALLBACK, alt: `${festival} at ${city}`, caption: festival, sub: city }}
    />
  );
}
