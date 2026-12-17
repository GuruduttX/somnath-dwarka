"use client";

import { Star, MapPin, BedDouble, MessageCircle, ArrowRight } from "lucide-react";
import type { HotelCityCopy } from "@/src/app/hotels/content";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

interface Tier {
  tier: string;
  area: string;
  typical_range: string;
}

interface Props {
  city: string;
  h1: string;
  nearTemple: string;
  image: string;
  tiers: Tier[];
  count: number;
  rating: number;
  /** CMS copy (page "hotel-city", field hero) with {city}/{nearTemple} filled in by the server page. */
  copy: HotelCityCopy["hero"];
}

/** A city's hotel page header in the EMI pattern: H1, chips, the tier price row, actions and the photo. */
export default function HotelCityHero({ city, h1, nearTemple, image, tiers, count, rating, copy }: Props) {
  const contact = useContact();
  const icon = "text-[#c24400]";
  return (
    <PageHeader
      id="hotel-city-hero"
      eyebrow={copy.eyebrow}
      title={h1}
      chips={[
        <>
          <MapPin size={14} className={icon} aria-hidden="true" /> {copy.nearPrefix} {nearTemple}
        </>,
        rating > 0 ? (
          <>
            <Star size={14} className="fill-[#ff5b00] text-[#ff5b00]" aria-hidden="true" /> {rating.toFixed(1)} {copy.ratingSuffix}
          </>
        ) : null,
        <>
          <BedDouble size={14} className={icon} aria-hidden="true" /> {count} {copy.countSuffix}
        </>,
      ].filter(Boolean)}
      facts={tiers.map((t) => ({
        value: t.typical_range,
        label: (
          <>
            {t.tier} · {copy.perNight} {t.area}
          </>
        ),
      }))}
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
      image={image ? { src: image, alt: copy.imageAlt, caption: city, sub: "Gujarat, India" } : null}
    />
  );
}
