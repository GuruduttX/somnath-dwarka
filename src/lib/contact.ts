import { CONTACT } from "@/src/config/site";

/**
 * The phone, WhatsApp number and email readers see. Values come from the CMS
 * page "site-settings" (lib/pages/siteSettings.ts) and fall back to CONTACT in
 * config/site.ts. Server components read them with getContact(), client
 * components with useContact(). Safe to import from either side.
 */
export interface Contact {
  /** For tel: links and schema, e.g. "+917300620809". */
  phone: string;
  /** For visible text, e.g. "+91 73006 20809". */
  phoneDisplay: string;
  /** For wa.me links: country code + number, digits only. */
  whatsapp: string;
  email: string;
}

export const DEFAULT_CONTACT: Contact = {
  phone: CONTACT.phone,
  phoneDisplay: CONTACT.phoneDisplay,
  whatsapp: CONTACT.whatsapp,
  email: CONTACT.email,
};

export const waLink = (contact: Contact, text?: string) =>
  `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const telLink = (contact: Contact) => `tel:${contact.phone}`;
