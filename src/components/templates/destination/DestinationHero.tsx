"use client";

import dynamic from "next/dynamic";
import { Fragment, useState } from "react";
import Image from "@/src/components/shared/Img";
import { ArrowRight, MapPin } from "lucide-react";
import type { DestinationMeta } from "@/src/lib/seed/destinationMeta";
import type { HeroLabels } from "./content";
import { ICONS } from "./icons";

const CommonEnquiryForm = dynamic(() => import("@/src/utils/CommanEnquiryForm"), { ssr: false });

/**
 * Destination guide header in the Experience My India pattern: the H1 with
 * its suffix ("Travel Guide") in grey, a deity/tagline line, the answer-first
 * paragraph, fact chips, a stats row and one action, with the photo beside it.
 */
export default function DestinationHero({
  meta,
  destination,
  h1,
  labels,
}: {
  meta: DestinationMeta;
  destination: string;
  h1: string;
  answerFirst: string;
  /** CMS copy with {destination} already filled in by the server parent. */
  labels: HeroLabels;
}) {
  const [open, setOpen] = useState(false);
  const suffix = labels.titleSuffix;
  const title = suffix && h1.endsWith(` ${suffix}`) ? h1.slice(0, -(suffix.length + 1)) : h1;
  const showSuffix = title !== h1;

  return (
    <>
      <CommonEnquiryForm open={open} onClose={() => setOpen(false)} defaultService={labels.enquiryService} />

      <section id="destination-hero" className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10">
          <div className="min-w-0">
            <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">
              {title}
              {showSuffix ? <span className="text-[#63687a]"> {suffix}</span> : null}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#63687a]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1a1a1a]">
                <MapPin size={14} aria-hidden="true" /> {destination}, Gujarat
              </span>
              {meta.deity ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{meta.deity}</span>
                </>
              ) : null}
            </p>

            {/* answer_first is shown in the verified summary card right below, so the
                hero leads with the tagline instead of repeating it. */}
            {meta.tagline ? <p className="mt-4 text-[16px] leading-[26px] text-[#3f4451]">{meta.tagline}</p> : null}

            {meta.chips.length ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {meta.chips.map(({ icon, label }) => {
                  const Icon = ICONS[icon];
                  return (
                    <li
                      key={label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e3dc] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#3f4451]"
                    >
                      {Icon ? <Icon size={14} className="text-[#c24400]" aria-hidden="true" /> : null}
                      {label}
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {meta.stats.length ? (
              <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-[#e6e3dc] py-3.5">
                {meta.stats.map((s, i) => (
                  <Fragment key={s.label}>
                    {i > 0 ? <span aria-hidden="true" className="hidden w-px self-stretch bg-[#e6e3dc] sm:block" /> : null}
                    <div>
                      <dd className="text-[20px] font-[860] leading-tight text-[#1a1a1a]">{s.value}</dd>
                      <dt className="text-[12px] font-semibold text-[#63687a]">{s.label}</dt>
                    </div>
                  </Fragment>
                ))}
              </dl>
            ) : null}

            <div className="mt-5">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff5b00] px-6 text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200]"
              >
                {labels.ctaLabel} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <figure className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#1a2b49]">
            {meta.heroImage ? (
              <Image src={meta.heroImage} alt={labels.imageAlt} fill priority sizes="(min-width: 1024px) 460px, 100vw" className="object-cover" />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: `radial-gradient(ellipse at 50% 20%, ${meta.accent}66 0%, transparent 60%), #1a2b49` }}
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white">
              <span className="block text-[17px] font-extrabold">{destination}</span>
              <span className="mt-0.5 flex items-center gap-1 text-[13px] text-white/85"><MapPin size={13} aria-hidden="true" /> Gujarat, India</span>
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
