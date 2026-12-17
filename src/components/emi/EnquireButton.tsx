"use client";

import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { primaryBtn, secondaryBtn } from "./PageHeader";

const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });

/** A button that opens the shared enquiry form, styled as an EMI action. */
export default function EnquireButton({
  children,
  service = "Tour Package",
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  service?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${variant === "primary" ? primaryBtn : secondaryBtn} ${className}`}>
        {children}
      </button>
      <CommonEnquiryForm open={open} onClose={() => setOpen(false)} defaultService={service} />
    </>
  );
}
