"use client";

import Link from "next/link";
import Image from "@/src/components/shared/Img";
import { motion } from "framer-motion";
import { MapPin, ArrowRight, Wallet, Building2, Crown, Star } from "lucide-react";

interface Tier {
  tier: string;
  area: string;
  typical_range?: string;
}

interface HotelCity {
  slug: string;
  city: string;
  near_temple: string;
  tiers?: Tier[];
  h1?: string;
  /** Card photo (the site_hotels item's card_image). */
  card_image?: string;
}

/** Card labels: CMS copy (page "hotels", field cards), passed down by the server page. {city} is filled per card. */
export interface HotelCardLabels {
  handpicked: string;
  nearPrefix: string;
  tiersLabel: string;
  ctaTrust: string;
  ctaDharamshala: string;
  ctaDefault: string;
}

function getCtaText(slug: string, city: string, labels: HotelCardLabels) {
  const t = slug.includes("trust") ? labels.ctaTrust : slug.includes("dharamshala") ? labels.ctaDharamshala : labels.ctaDefault;
  return t.split("{city}").join(city);
}

// Icon + accent per comfort tier.
function tierMeta(tier: string) {
  const t = tier.toLowerCase();
  if (t.includes("budget")) return { Icon: Wallet, cls: "text-emerald-600 bg-emerald-50 ring-emerald-100" };
  if (t.includes("premium") || t.includes("luxury")) return { Icon: Crown, cls: "text-orange-600 bg-orange-50 ring-[#e6e3dc]" };
  return { Icon: Building2, cls: "text-amber-600 bg-amber-50 ring-[#e6e3dc]" };
}

/** Each card opens its city's hotel page (/hotels/{slug}/), the spoke under this hub; that page carries the enquiry form. */
export function HotelCityCards({ hotels, labels }: { hotels: HotelCity[]; labels: HotelCardLabels }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {hotels.map((h, idx) => (
        <motion.div
          key={h.slug}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: idx * 0.08 }}
          viewport={{ once: true }}
        >
          <Link
            href={`/hotels/${h.slug}/`}
            className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white text-left shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-all duration-300 hover:-translate-y-1 hover:border-[#e6e3dc] "
          >
            {/* Image banner */}
            <div className="relative m-2 h-40 overflow-hidden rounded-xl bg-[#f8f7f4]">
              <Image
                src={h.card_image || "/images/hotels/hero.webp"}
                alt={h.h1 || `Hotels in ${h.city} near ${h.near_temple}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-[600ms] group-hover:scale-105"
              />

              {/* handpicked pill */}
              <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 shadow-sm ring-1 ring-black/5 backdrop-blur-sm">
                <Star size={11} className="fill-[#ff8f4d] text-[#ff8f4d]" />
                <span className="text-[11px] font-bold text-[#1a2b49]">{labels.handpicked}</span>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
              <h3 className="text-[17px] font-extrabold leading-snug tracking-[-0.01em] text-[#1a2b49]">
                {h.h1 || `Hotels in ${h.city}`}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[#63687a]">
                <MapPin size={13} className="shrink-0 text-orange-500" />
                <span className="truncate">{labels.nearPrefix} {h.near_temple}</span>
              </p>

              <div className="my-3.5 h-px bg-[#f8f7f4]" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#63687a]">{labels.tiersLabel}</span>

              <div className="mt-2.5 space-y-1.5">
                {(h.tiers ?? []).slice(0, 2).map(({ tier, area }) => {
                  const { Icon, cls } = tierMeta(tier);
                  return (
                    <div key={tier} className="flex items-center gap-2.5 rounded-xl bg-[#f8f7f4] p-2 transition-colors group-hover:bg-[#fff6f0]">
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${cls}`}>
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 leading-tight">
                        <p className="text-[13px] font-bold text-[#1a2b49]">{tier}</p>
                        <p className="truncate text-[11.5px] text-[#63687a]">{area}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CTA row */}
              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <span className="text-[13px] font-bold text-orange-700 transition-colors group-hover:text-[#ff5b00]">
                  {getCtaText(h.slug, h.city, labels)}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 transition-colors group-hover:bg-orange-500 group-hover:text-white">
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
