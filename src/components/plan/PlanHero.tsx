"use client";

import { MapPin, Clock, CalendarDays, Route, MessageCircle, ArrowRight, Compass } from "lucide-react";
import { rich } from "@/src/lib/pages/rich";
import type { PlanHeroCopy } from "@/src/app/plan/content";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import PageHeader, { secondaryBtn } from "@/src/components/emi/PageHeader";
import EnquireButton from "@/src/components/emi/EnquireButton";

/** Icon keys the CMS copy may use for the fact chips. */
const FACT_ICONS = { route: Route, clock: Clock, calendar: CalendarDays, pin: MapPin, compass: Compass } as const;
const factIcon = (k: string) => FACT_ICONS[k as keyof typeof FACT_ICONS] ?? Route;

const Bold = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-bold text-[#1a1a1a]">{children}</strong>
);

/** The /plan/ hero in the EMI header pattern, with the "journey at a glance" card beside it. */
export default function PlanHero({ copy }: { copy: PlanHeroCopy }) {
  const contact = useContact();
  const stops = copy.card.stops;

  return (
    <PageHeader
      id="plan-hero"
      title={[copy.h1.before, copy.h1.highlight].filter(Boolean).join(" ")}
      titleSoft={copy.h1.after || undefined}
      lead={rich(copy.intro, undefined, Bold)}
      chips={copy.facts.map((f) => {
        const Icon = factIcon(f.icon);
        return (
          <>
            <Icon size={14} className="text-[#c24400]" aria-hidden="true" /> {f.label}
            {f.sub ? <span className="font-normal text-[#63687a]">· {f.sub}</span> : null}
          </>
        );
      })}
      actions={
        <>
          <EnquireButton service="Tour Package">
            {copy.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
          </EnquireButton>
          <a href={waLink(contact, copy.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>
            <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {copy.whatsappLabel}
          </a>
        </>
      }
      aside={
        <div className="rounded-xl border border-[#e6e3dc] bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[17px] font-extrabold text-[#1a1a1a]">{copy.card.title}</p>
              <p className="text-[13px] text-[#63687a]">{copy.card.subtitle}</p>
            </div>
            {copy.card.badge ? (
              <span className="shrink-0 rounded-full bg-[#1a2b49] px-2.5 py-1 text-[11px] font-bold text-white">{copy.card.badge}</span>
            ) : null}
          </div>
          <ol className="relative mt-5 space-y-4 border-l-2 border-[#ffd0b0] pl-5">
            {stops.map((s) => (
              <li key={s.name} className="relative">
                <span aria-hidden="true" className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#ff5b00]" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[15px] font-bold text-[#1a1a1a]">{s.name}</span>
                  <span className="text-[13px] text-[#63687a]">{s.d}</span>
                </div>
              </li>
            ))}
          </ol>
          {copy.card.days.length ? (
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#eeece8] pt-4">
              {copy.card.days.map((c) => (
                <div key={c.d} className="rounded-lg bg-[#f5f3ef] p-2.5 text-center">
                  <p className="text-[12px] font-bold text-[#1a2b49]">{c.d}</p>
                  <p className="mt-0.5 text-[12px] text-[#63687a]">{c.t}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      }
    />
  );
}
