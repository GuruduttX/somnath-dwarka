"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { TourCardData } from "./TourData";
import Image from "@/src/components/shared/Img";
import Link from "next/link";

/**
 * next/image with a graceful fallback. Serves a small, responsive, lazy-loaded
 * WebP (via /_next/image) instead of the raw 300 KB+ originals the plain <img>
 * used to ship — those flooded the initial load and blocked the hero's LCP.
 * On a load error it swaps to `fallback` (mirrors the old onError behaviour).
 */
function CardImage({
  src,
  alt,
  fallback,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  fallback: string;
  sizes: string;
  className?: string;
}) {
  const [current, setCurrent] = useState(src);
  return (
    <Image
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      loading="lazy"
      className={className}
      onError={() => current !== fallback && setCurrent(fallback)}
    />
  );
}

const IMG_FALLBACK =
  "/images/home/HomeHero.webp";

// ─── Tour Card ───────────────────────────────────────────────────────────────
/** "5 days • 4 nights", or "1 day" for a day trip. */
export function durationLabel(days: number) {
  if (!days || days <= 1) return "1 day";
  const n = days - 1;
  return `${days} days • ${n} ${n === 1 ? "night" : "nights"}`;
}

/**
 * Package card in the Experience My India pattern: photo on top, location
 * eyebrow, a two-line bold title, then duration and "From ₹" on one row. The
 * whole card is one link to the package page, where the enquiry form lives.
 */
export default function TourCard({ pkg }: { pkg: TourCardData }) {
  const main = pkg.images[0];
  return (
    <Link
      href={pkg.href}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e3dc] bg-white transition-shadow duration-200 hover:shadow-[0_10px_28px_rgba(26,43,73,0.12)]"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-[#f5f3ef]">
        <CardImage
          src={main}
          alt={pkg.title}
          fallback={IMG_FALLBACK}
          sizes="(max-width: 640px) 85vw, 320px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {pkg.badge ? (
          <span className="absolute left-3 top-3 rounded-md bg-[#1a2b49] px-2 py-1 text-[11px] font-bold text-white">
            {pkg.badge}
          </span>
        ) : null}
        {pkg.images.length > 1 ? (
          <span className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1" aria-hidden="true">
            {pkg.images.slice(0, 5).map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-white" : "bg-white/55"}`} />
            ))}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-3">
        <p className="truncate text-[11px] font-bold uppercase tracking-[0.06em] text-[#63687a]">{pkg.location}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[44px] text-[16.5px] font-extrabold leading-[22px] tracking-[-0.01em] text-[#1a2b49] group-hover:underline group-hover:underline-offset-2">
          {pkg.title}
        </h3>
        {pkg.rating ? (
          <p className="mt-1.5 flex items-center gap-1 text-[13px] font-semibold text-[#1a1a1a]">
            <Star size={13} className="fill-[#ff8f4d] text-[#ff8f4d]" aria-hidden="true" />
            {pkg.rating.toFixed(1)}
            {pkg.reviews ? <span className="font-normal text-[#63687a]">({pkg.reviews})</span> : null}
          </p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="text-[13px] text-[#63687a]">{durationLabel(pkg.days)}</span>
          <span className="text-right text-[13px] text-[#63687a]">
            {pkg.price ? (
              <>
                From <span className="text-[17px] font-extrabold text-[#1a1a1a]">₹{pkg.price.toLocaleString("en-IN")}</span>
              </>
            ) : (
              <span className="font-bold text-[#1a1a1a]">Price on request</span>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}
