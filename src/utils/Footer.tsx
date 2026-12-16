"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight, MapPin, Phone, Mail } from "lucide-react";
import { FaInstagram, FaYoutube } from "react-icons/fa6";
import { BRAND, OPERATOR, REGISTERED_ADDRESS } from "@/src/config/site";
import type { SiteChrome } from "@/src/lib/cms-groups/site";
import { waLink } from "@/src/lib/contact";
import { useContact } from "@/src/components/shared/SiteContentProvider";

const SOCIAL_ICONS = { Instagram: FaInstagram, YouTube: FaYoutube } as const;

const CommonEnquiryForm = dynamic(() => import("./CommanEnquiryForm"), { ssr: false });

const sectionLabel = (text: string) => (
  <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-600">
    {text}
  </p>
);

const linkClass =
  "group inline-flex items-center gap-2 text-[13.5px] leading-snug text-gray-600 transition-colors duration-200 hover:text-orange-600";
const bullet = (
  <span className="text-[9px] text-orange-300 transition-colors duration-200 group-hover:text-orange-500">
    ✦
  </span>
);

/** The footer's words and links are CMS-editable (page "site-chrome"), passed in by the root layout. */
export default function Footer({ content }: { content: SiteChrome["footer"] }) {
  const contact = useContact();
  const c = content;
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <footer className="relative border-t border-orange-100 bg-gradient-to-b from-orange-50/70 via-white to-white">
      <CommonEnquiryForm open={isFormOpen} onClose={() => setIsFormOpen(false)} defaultService="Tour Package" />

      {/* content-visibility on the footer's content (not the <footer>, which
          holds the fixed-position modal above): the browser skips laying it out
          until it scrolls near. That also stops its Devanagari line from
          fetching Poppins' 40 KB Devanagari subset during first load. */}
      <div className="cv-section">

      {/* ─── CTA BAND ─── */}
      <div className="border-b border-orange-100/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 sm:flex-row md:px-10">
          <div className="text-center sm:text-left">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-orange-500">
              {c.blessing}
            </p>
            <h2 className="text-2xl font-bold leading-tight text-gray-900 md:text-3xl">
              {c.heading}
            </h2>
          </div>

          <button
            onClick={() => setIsFormOpen(true)}
            className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-7 py-3 text-[14px] font-semibold text-white shadow-md shadow-orange-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/30 sm:w-auto"
          >
            {c.ctaLabel}
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      {/* ─── MAIN GRID ─── */}
      <div className="mx-auto max-w-7xl px-5 py-9 md:px-10">
        <div className="grid grid-cols-1 gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">

          {/* COL 1 — Contact */}
          <div>
            {sectionLabel(c.reachUsLabel)}
            <div className="mb-5 flex flex-col gap-3">
              {/* Home SOP §17: phone, GSTIN, registered address and email on
                  every page. The address falls back to the service locality
                  until the registered address is confirmed in site config. */}
              {[
                { Icon: Phone, text: contact.phoneDisplay, href: `tel:${contact.phone}` },
                { Icon: MapPin, text: REGISTERED_ADDRESS || c.addressFallback },
                { Icon: Mail, text: contact.email, href: `mailto:${contact.email}` },
              ].map(({ Icon, text, href }) => (
                <div key={text} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                    <Icon size={14} />
                  </span>
                  {href ? (
                    <a href={href} className="mt-1 text-[13px] leading-snug text-gray-600 hover:text-orange-600">
                      {text}
                    </a>
                  ) : (
                    <span className="mt-1 text-[13px] leading-snug text-gray-600">{text}</span>
                  )}
                </div>
              ))}
              <p className="text-[12.5px] leading-snug text-gray-500">
                GSTIN: <span className="font-semibold text-gray-700">{OPERATOR.gstin}</span>
              </p>
            </div>

            {/* Socials */}
            <div className="mb-3 flex items-center gap-2">
              {c.socials.map(({ href, label }) => {
                const Icon = SOCIAL_ICONS[label as keyof typeof SOCIAL_ICONS] ?? ArrowUpRight;
                return (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-200 bg-white text-orange-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-500 hover:text-white">
                  <Icon size={15} />
                </a>
                );
              })}
            </div>

            {/* WhatsApp */}
            <a href={waLink(contact)} target="_blank" rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2.5 text-[13px] font-semibold text-green-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-green-100 sm:w-auto">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              {c.whatsappLabel}
            </a>
          </div>

          {/* COL 2 — Sacred Yatras */}
          <div>
            {sectionLabel(c.yatrasLabel)}
            <ul className="flex flex-col gap-2.5">
              {c.tourPackages.map((p) => (
                <li key={p.label}>
                  <Link href={p.href} className={linkClass}>
                    {bullet}
                    <span>{p.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 3+4 — Explore (two columns) */}
          <div className="sm:col-span-2">
            {sectionLabel(c.exploreLabel)}
            <ul className="grid grid-cols-1 gap-x-8 gap-y-2.5 xs:grid-cols-2 sm:grid-cols-2">
              {c.quickLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {bullet}
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      {/* ─── BOTTOM BAR ─── */}
      <div className="border-t border-orange-100/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-4 sm:flex-row md:px-10">
          <p className="text-center text-[12.5px] text-gray-500 sm:text-left">
            © {new Date().getFullYear()} {BRAND.name} · Operated by {OPERATOR.parent} · All rights reserved
            {" · "}
            Made by{" "}
            <a
              href={c.creditHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 underline underline-offset-2 transition-colors duration-200 hover:text-orange-600"
            >
              {c.creditLabel}
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {c.bottomLinks.map((l) => (
              <Link key={l.label} href={l.href}
                className="whitespace-nowrap text-[12.5px] text-gray-500 transition-colors duration-200 hover:text-orange-600">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
