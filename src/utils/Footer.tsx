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
  <h2 className="mb-4 text-[16px] font-bold leading-[22px] text-[#1a1a1a]">{text}</h2>
);

const linkClass =
  "text-[14px] leading-[20px] text-[#3f4451] transition-colors duration-150 hover:text-[#1a1a1a] hover:underline underline-offset-4";

/**
 * Footer in the Experience My India pattern: a navy "talk to a specialist"
 * band, then a white grid of link columns with bold 16px headings and a thin
 * bottom bar. Words and links are CMS-editable (page "site-chrome"), passed in
 * by the root layout.
 */
export default function Footer({ content }: { content: SiteChrome["footer"] }) {
  const contact = useContact();
  const c = content;
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <footer className="relative">
      <CommonEnquiryForm open={isFormOpen} onClose={() => setIsFormOpen(false)} defaultService="Tour Package" />

      {/* content-visibility on the footer's content (not the <footer>, which
          holds the fixed-position modal above): skipped until it scrolls near. */}
      <div className="cv-section">

      {/* CTA strip: a light warm-grey panel, so it does not repeat the navy
          QuoteBand most pages already show above the footer. */}
      <div className="px-4 md:px-6">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-5 rounded-xl bg-[#f5f3ef] px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">{c.blessing}</p>
            <h2 className="mt-1 text-balance text-[22px] font-[860] leading-[28px] text-[#1a2b49] md:text-[26px] md:leading-[32px]">{c.heading}</h2>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <button
              onClick={() => setIsFormOpen(true)}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ff5b00] px-7 text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200] sm:w-auto"
            >
              {c.ctaLabel}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <a
              href={waLink(contact)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#dcdfe4] bg-white px-7 text-[15px] font-bold text-[#1a1a1a] transition-colors hover:bg-white/70 sm:w-auto"
            >
              {c.whatsappLabel}
            </a>
          </div>
        </div>
      </div>

      {/* Link grid */}
      <div className="mt-12 border-t border-[#eeece8] bg-white">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-x-10 gap-y-10 px-4 py-12 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.1fr_1fr_1.6fr]">
          {/* Talk to a specialist */}
          <div>
            {sectionLabel(c.reachUsLabel)}
            <ul className="space-y-3">
              {[
                { Icon: Phone, text: contact.phoneDisplay, href: `tel:${contact.phone}` },
                { Icon: Mail, text: contact.email, href: `mailto:${contact.email}` },
                { Icon: MapPin, text: REGISTERED_ADDRESS || c.addressFallback },
              ].map(({ Icon, text, href }) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[#1a1a1a]" />
                  {href ? (
                    <a href={href} className={linkClass}>{text}</a>
                  ) : (
                    <span className="text-[14px] leading-[20px] text-[#3f4451]">{text}</span>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13px] text-[#63687a]">
              GSTIN <span className="font-semibold text-[#1a1a1a]">{OPERATOR.gstin}</span>
            </p>
            <div className="mt-5 flex items-center gap-2">
              {c.socials.map(({ href, label }) => {
                const Icon = SOCIAL_ICONS[label as keyof typeof SOCIAL_ICONS] ?? ArrowUpRight;
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dcdfe4] text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]"
                  >
                    <Icon size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Tour packages */}
          <div>
            {sectionLabel(c.yatrasLabel)}
            <ul className="space-y-3">
              {c.tourPackages.map((p) => (
                <li key={p.label}>
                  <Link href={p.href} className={linkClass}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore */}
          <div className="sm:col-span-2 lg:col-span-1">
            {sectionLabel(c.exploreLabel)}
            <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {c.quickLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[#eeece8]">
          <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-4 py-5 pb-24 sm:flex-row sm:pb-5 md:px-6">
            <p className="text-center text-[13px] text-[#63687a] sm:text-left">
              © {new Date().getFullYear()} {BRAND.name} · Operated by {OPERATOR.parent} · Made by{" "}
              <a href={c.creditHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-[#1a1a1a]">
                {c.creditLabel}
              </a>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              {c.bottomLinks.map((l) => (
                <Link key={l.label} href={l.href} className="whitespace-nowrap text-[13px] text-[#63687a] hover:text-[#1a1a1a] hover:underline">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
