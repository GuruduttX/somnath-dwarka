"use client";

import QuoteBand from "@/src/components/emi/QuoteBand";
import { YATRA_BANNER_COPY, type YatraBannerCopy } from "./copy";

/**
 * Mid-list call to action inside the package explorer, in the Experience My
 * India navy band. The words come from `copy` (the hub's CMS-editable PageDef
 * passes it down). Its stats and trust chips are not shown: none of those
 * claims is verified yet.
 */
export default function YatraBanner({ copy = YATRA_BANNER_COPY }: { copy?: YatraBannerCopy }) {
  return (
    <QuoteBand
      heading={
        <>
          {copy.headingLead} {copy.headingHighlight}
          {copy.headingTail ? ` ${copy.headingTail}` : null}
        </>
      }
      text={copy.text}
      primaryLabel={copy.bookLabel}
      service="Tour Package"
      secondary="phone"
      secondaryLabel={copy.callLabel}
    />
  );
}
