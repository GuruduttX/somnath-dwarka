"use client";

import { useSiteContent } from "@/src/components/shared/SiteContentProvider";
import { rich } from "@/src/lib/pages/rich";
import QuoteBand from "@/src/components/emi/QuoteBand";

const Strong = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-bold text-white">{children}</strong>
);

/**
 * The site-wide call-to-action band, in the Experience My India navy panel.
 * Words come from the CMS (page "cta-band"); a page can pass its own title and
 * subtitle. The photo, trust badge and highlight pills of the old orange band
 * are not shown.
 */
export default function CtaBand({
  context,
  title,
  subtitle,
  priceFrom,
}: {
  context: string;
  title?: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  /** "From ₹X" line — opt-in, pass only a confirmed figure. */
  priceFrom?: string;
}) {
  const { ctaBand: copy } = useSiteContent();

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 py-10 md:px-6">
      <QuoteBand
        id="cta-band"
        eyebrow={copy.badge}
        heading={
          title ? title : (
            <>
              {copy.titleLead} {copy.titleHighlight}
            </>
          )
        }
        text={
          <>
            {subtitle ? subtitle : rich(copy.subtitle, undefined, Strong)}
            {priceFrom ? <span className="mt-2 block font-bold text-white">From {priceFrom}</span> : null}
          </>
        }
        primaryLabel={copy.expertLabel}
        service={context}
        secondary="whatsapp"
        secondaryLabel={copy.whatsappLabel}
        waMessage={copy.whatsappMessage.replace("{context}", () => context)}
      />
    </div>
  );
}
