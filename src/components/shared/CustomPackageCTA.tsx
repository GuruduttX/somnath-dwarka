"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });

/**
 * Small "can't find what you're looking for?" row with an outlined button
 * that opens the enquiry form for a bespoke itinerary.
 */
export default function CustomPackageCTA({
  prompt = "Can't find what you're looking for?",
  label = "Request Custom Package",
}: {
  prompt?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-10 md:px-6">
        <div className="flex flex-col items-start gap-4 rounded-xl border border-[#e6e3dc] bg-[#f5f3ef] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[17px] font-extrabold text-[#1a1a1a]">{prompt}</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-11 items-center justify-center rounded-full border-2 border-[#ff5b00] bg-white px-6 text-[15px] font-bold text-[#ff5b00] transition-colors hover:bg-[#fff1e8]"
          >
            {label}
          </button>
        </div>
      </div>

      <CommonEnquiryForm open={open} onClose={() => setOpen(false)} defaultService="Custom Somnath Dwarka Package" />
    </>
  );
}
