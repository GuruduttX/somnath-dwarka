"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MessageCircle, Phone } from "lucide-react";
import SideForm from "@/src/components/TourPackage/SideForm";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import { telLink, waLink } from "@/src/lib/contact";

const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });

/**
 * The sticky right-hand card of an EMI detail page: the price (or "Price on
 * request"), one orange action, WhatsApp, and the short call-back form under
 * a divider. `title` replaces the price line on guide pages ("Plan a trip to
 * Somnath").
 */
export default function BookingCard({
  price,
  priceNote = "per person, private tour",
  title,
  intro,
  context,
  service = "Tour Package",
}: {
  price?: number;
  priceNote?: string;
  title?: string;
  intro?: string;
  context: string;
  service?: string;
}) {
  const contact = useContact();
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-[#e6e3dc] bg-white p-5 shadow-[0_4px_20px_rgba(26,43,73,0.06)]">
      <CommonEnquiryForm open={open} onClose={() => setOpen(false)} defaultService={service} />
      {title ? (
        <>
          <p className="text-[18px] font-extrabold leading-snug text-[#1a1a1a]">{title}</p>
          {intro ? <p className="mt-1.5 text-[13.5px] leading-[20px] text-[#63687a]">{intro}</p> : null}
        </>
      ) : price ? (
        <>
          <p className="text-[13px] text-[#63687a]">From</p>
          <p className="text-[28px] font-[860] leading-none text-[#1a1a1a]">₹{price.toLocaleString("en-IN")}</p>
          <p className="mt-1 text-[13px] text-[#63687a]">{priceNote}</p>
        </>
      ) : (
        <>
          <p className="text-[24px] font-[860] leading-tight text-[#1a1a1a]">Price on request</p>
          <p className="mt-1 text-[13px] text-[#63687a]">Tailor-made quote from a specialist</p>
        </>
      )}

      <div className="mt-4 space-y-2.5">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#ff5b00] text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200]"
        >
          Request a quote
        </button>
        <a
          href={waLink(contact, `Hi, I'm interested in: ${context}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#dcdfe4] text-[15px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]"
        >
          <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> Ask on WhatsApp
        </a>
      </div>

      <div className="my-5 h-px bg-[#e6e3dc]" />
      <SideForm embedded />

      <div className="mt-5 border-t border-[#e6e3dc] pt-4 text-[13px] text-[#63687a]">
        <p className="font-bold text-[#1a1a1a]">Talk to a specialist</p>
        <a href={telLink(contact)} className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-[#c24400] hover:underline">
          <Phone size={14} aria-hidden="true" /> {contact.phoneDisplay}
        </a>
      </div>
    </div>
  );
}
