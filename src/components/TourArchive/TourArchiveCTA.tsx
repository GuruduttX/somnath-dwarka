"use client";

import { rich, type RichBold } from "@/src/lib/pages/rich";
import QuoteBand from "@/src/components/emi/QuoteBand";
import { TOUR_ARCHIVE_CTA_COPY, type TourArchiveCtaCopy } from "./copy";

const WhiteBold: RichBold = ({ children }) => <strong className="font-bold text-white">{children}</strong>;

/**
 * The closing call to action of each package hub, as the Experience My India
 * navy band. The words come from `copy` (each hub's CMS-editable PageDef
 * passes it down). The photo chip, price chip and rating badge are not shown:
 * the rating is not verified and the price lives on the package cards.
 */
export default function TourArchiveCTA({ copy = TOUR_ARCHIVE_CTA_COPY }: { copy?: TourArchiveCtaCopy }) {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-10 md:px-6">
      <QuoteBand
        id="cta"
        eyebrow={copy.badge}
        heading={
          <>
            {copy.headingLead} {copy.headingHighlight}
          </>
        }
        text={rich(copy.text, undefined, WhiteBold)}
        primaryLabel={copy.expertLabel}
        service="Tour Package"
        secondary="whatsapp"
        secondaryLabel={copy.whatsappLabel}
      />
    </div>
  );
}
