"use client";

import { ArrowRight, BadgeCheck, AlertCircle, Clock, MessageCircle } from "lucide-react";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

/** CMS copy of the hero (the "temple-topic-template" page), placeholders already filled by the server parent. */
export type TempleHeroLabels = {
  sessionsChip: string;
  verifiedChip: string;
  unverifiedChip: string;
  ctaLabel: string;
  whatsappLabel: string;
  whatsappMessage: string;
};

/** Temple topic header (timings, aarti, dress code…) in the EMI pattern. */
export default function TempleInfoHero({
  h1,
  answerFirst,
  kicker,
  verified,
  labels,
}: {
  h1: string;
  answerFirst: string;
  destination: string;
  kicker: string;
  verified: boolean;
  labels: TempleHeroLabels;
}) {
  const contact = useContact();
  return (
    <PageHeader
      eyebrow={kicker}
      title={h1}
      lead={answerFirst}
      chips={[
        <>
          <Clock size={14} className="text-[#c24400]" aria-hidden="true" /> {labels.sessionsChip}
        </>,
        verified ? (
          <>
            <BadgeCheck size={14} className="text-[#25a85a]" aria-hidden="true" /> {labels.verifiedChip}
          </>
        ) : (
          <>
            <AlertCircle size={14} className="text-[#c24400]" aria-hidden="true" /> {labels.unverifiedChip}
          </>
        ),
      ]}
      actions={
        <>
          <EnquireButton service="Tour Package">
            {labels.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
          <a href={waLink(contact, labels.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
            <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {labels.whatsappLabel}
          </a>
        </>
      }
    />
  );
}
