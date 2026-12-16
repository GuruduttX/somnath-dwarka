import { CONTACT } from "@/src/config/site";
import { DEFAULT_CONTACT, telLink, waLink, type Contact } from "@/src/lib/contact";
import { mergeContent } from "./content";
import { readStoredContent } from "./store";
import type { PageDef } from "./types";

/*
  The site's phone, WhatsApp number and email. An edit here changes every
  link, visible number and JSON-LD on the site (through getContact() /
  useContact()), and the tokens CMS-edited page copy and custom pages use:
    {{whatsapp}}      7300620809
    {{whatsappUrl}}   https://wa.me/917300620809
    {{phone}}         +91 7300620809
    {{phoneDisplay}}  +91 73006 20809
    {{phoneE164}}     +917300620809
    {{phoneUrl}}      tel:+917300620809
    {{email}}         info@experiencemyindia.com
  Until a field is edited, the values in src/config/site.ts (and its
  NEXT_PUBLIC_* env overrides) are used.
*/

const digitsOf = (v: string) => v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");

/** The 10-digit number in `v`, or null when `v` is not one. */
const mobile = (v: string) => {
  const d = digitsOf(v);
  return /^\d{10}$/.test(d) ? d : null;
};

export const SITE_SETTINGS_DEFAULTS = {
  /** 10-digit Indian mobile number used for WhatsApp, without +91. */
  whatsappNumber: digitsOf(CONTACT.whatsapp),
  /** 10-digit number used for calls. Blank = same as the WhatsApp number. */
  phoneNumber: "",
  /** Contact email shown on the pages. */
  email: CONTACT.email as string,
};

export type SiteSettings = typeof SITE_SETTINGS_DEFAULTS;

export const SITE_SETTINGS_DEF: PageDef<SiteSettings> = {
  id: "site-settings",
  title: "Site settings (phone, WhatsApp number, email)",
  group: "Site-wide",
  path: "/",
  scope: "layout",
  notes:
    "The contact details used across the whole site: header, footer, sticky bar, contact page, buttons, popups, enquiry emails and schema. " +
    "whatsappNumber = 10-digit WhatsApp number without +91. phoneNumber = 10-digit number for calls; leave blank to use whatsappNumber. " +
    "email = contact email. A number that is not 10 digits is ignored and the built-in one is used. " +
    "Tokens for page copy: {{whatsapp}}, {{whatsappUrl}}, {{phone}}, {{phoneDisplay}}, {{phoneE164}}, {{phoneUrl}}, {{email}}. " +
    "A number typed directly into other page copy stays as typed.",
  defaults: SITE_SETTINGS_DEFAULTS,
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const stored = await readStoredContent(SITE_SETTINGS_DEF.id);
  return stored ? mergeContent(SITE_SETTINGS_DEFAULTS, stored) : SITE_SETTINGS_DEFAULTS;
}

export function resolveContact(s: SiteSettings): Contact {
  const wa = mobile(s.whatsappNumber);
  const waEdited = wa !== null && wa !== digitsOf(CONTACT.whatsapp);
  const call = mobile(s.phoneNumber) ?? (waEdited ? wa : null);
  const callEdited = call !== null && call !== digitsOf(CONTACT.phone);
  return {
    phone: callEdited ? `+91${call}` : DEFAULT_CONTACT.phone,
    phoneDisplay: callEdited ? `+91 ${call.slice(0, 5)} ${call.slice(5)}` : DEFAULT_CONTACT.phoneDisplay,
    whatsapp: waEdited ? `91${wa}` : DEFAULT_CONTACT.whatsapp,
    email: s.email.trim() || DEFAULT_CONTACT.email,
  };
}

export async function getContact(): Promise<Contact> {
  return resolveContact(await getSiteSettings());
}

export function settingsTokens(s: SiteSettings): Record<string, string> {
  const c = resolveContact(s);
  return {
    whatsapp: digitsOf(c.whatsapp),
    whatsappUrl: waLink(c),
    phone: `+91 ${digitsOf(c.phone)}`,
    phoneDisplay: c.phoneDisplay,
    phoneE164: c.phone,
    phoneUrl: telLink(c),
    email: c.email,
  };
}
