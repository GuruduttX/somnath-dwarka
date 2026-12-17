"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { telLink, waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";

const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });

/**
 * The Experience My India call-to-action band: a navy rounded panel with a
 * short heading, one line of copy, an orange "request a quote" action that
 * opens the enquiry form, and a WhatsApp or phone action beside it.
 */
export default function QuoteBand({
  eyebrow,
  heading,
  text,
  primaryLabel = "Request a quote",
  service = "Tour Package",
  secondary = "whatsapp",
  secondaryLabel,
  waMessage,
  id,
  className = "",
}: {
  eyebrow?: ReactNode;
  heading: ReactNode;
  text?: ReactNode;
  primaryLabel?: string;
  service?: string;
  secondary?: "whatsapp" | "phone" | "none";
  secondaryLabel?: string;
  waMessage?: string;
  id?: string;
  className?: string;
}) {
  const contact = useContact();
  const [open, setOpen] = useState(false);

  return (
    <>
      <CommonEnquiryForm open={open} onClose={() => setOpen(false)} defaultService={service} />
      <section id={id} className={`rounded-xl bg-[#1a2b49] px-6 py-8 text-white md:px-10 md:py-10 ${className}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[680px]">
            {eyebrow ? <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#ffb07f]">{eyebrow}</p> : null}
            <h2 className="mt-1 text-[22px] font-[860] leading-[28px] md:text-[28px] md:leading-[34px]">{heading}</h2>
            {text ? <div className="mt-2 text-[15px] leading-[24px] text-white/80 md:text-[16px]">{text}</div> : null}
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-12 items-center justify-center rounded-full bg-[#ff5b00] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200]"
            >
              {primaryLabel}
            </button>
            {secondary === "whatsapp" ? (
              <a
                href={waLink(contact, waMessage ?? "Hi, I want help planning a Somnath Dwarka trip.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white/10"
              >
                <MessageCircle size={17} aria-hidden="true" /> {secondaryLabel ?? "WhatsApp us"}
              </a>
            ) : secondary === "phone" ? (
              <a
                href={telLink(contact)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white/10"
              >
                <Phone size={16} aria-hidden="true" /> {secondaryLabel ?? contact.phoneDisplay}
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
