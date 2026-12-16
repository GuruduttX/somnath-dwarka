"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_CONTACT, type Contact } from "@/src/lib/contact";
import type { CtaBandCopy, EnquiryPopupCopy } from "@/src/lib/cms-groups/site";

/*
  Carries the CMS values that client components need (read once on the server
  by the root layout): contact details and the copy of the two site-wide
  client blocks, the enquiry popup and the CTA band.
*/

interface SiteContent {
  contact: Contact;
  enquiryPopup: EnquiryPopupCopy;
  ctaBand: CtaBandCopy;
}

const Context = createContext<SiteContent | null>(null);

export default function SiteContentProvider({ value, children }: { value: SiteContent; children: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useContact = (): Contact => useContext(Context)?.contact ?? DEFAULT_CONTACT;

export function useSiteContent(): SiteContent {
  const value = useContext(Context);
  if (!value) throw new Error("SiteContentProvider is missing (it is set up in app/layout.tsx).");
  return value;
}
