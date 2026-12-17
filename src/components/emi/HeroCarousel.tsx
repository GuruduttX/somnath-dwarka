"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "@/src/components/shared/Img";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export type HeroSlide = {
  image: string;
  eyebrow: string;
  title: string;
  sub: string;
  href: string;
  cta?: string;
};

/**
 * The EMI home hero: a large rounded photo slide with a dark wash, an
 * uppercase headline, one line of copy and a white button, auto-advancing
 * every 6 seconds. Every slide is in the HTML (only opacity changes), and the
 * first slide's headline is the page's H1, so search engines read it whatever
 * slide is showing.
 */
export default function HeroCarousel({ slides, h1 }: { slides: HeroSlide[]; h1: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;

  useEffect(() => {
    if (paused || count < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = setInterval(() => setActive((a) => (a + 1) % count), 6000);
    return () => clearInterval(t);
  }, [paused, count]);

  const go = (d: number) => setActive((a) => (a + d + count) % count);

  return (
    <div
      className="relative overflow-hidden rounded-xl bg-[#1a2b49]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="relative h-[340px] sm:h-[380px] md:h-[400px] lg:h-[440px] xl:h-[480px]">
        {slides.map((s, i) => {
          const on = i === active;
          const Title = i === 0 ? "h1" : "p";
          return (
            <div
              key={s.title}
              className={`absolute inset-0 transition-opacity duration-700 ${on ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={!on}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              <Image
                src={s.image}
                alt={s.title}
                fill
                sizes="(max-width: 1280px) 100vw, 1232px"
                priority={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                className="object-cover"
              />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/5" />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute inset-0 flex items-end pb-12 sm:items-center sm:pb-0">
                <div className="max-w-[640px] px-5 sm:px-12 lg:px-16">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/85 sm:text-[12px]">{s.eyebrow}</p>
                  <Title className="mt-2 text-[clamp(26px,5.5vw,52px)] font-[860] sm:mt-3 uppercase leading-[1.02] tracking-[-0.01em] text-white">
                    {i === 0 ? h1 : s.title}
                  </Title>
                  <p className="mt-2 max-w-[520px] text-[14px] font-semibold leading-[20px] text-white/90 sm:mt-3 sm:text-[16px] sm:leading-[22px]">{s.sub}</p>
                  <Link
                    href={s.href}
                    tabIndex={on ? 0 : -1}
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-[13px] sm:mt-6 sm:h-11 sm:px-5 sm:text-[14px] font-extrabold uppercase tracking-[0.04em] text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]"
                  >
                    {s.cta ?? "Explore"} <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#1a1a1a] shadow-md hover:bg-[#f5f3ef] lg:flex"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#1a1a1a] shadow-md hover:bg-[#f5f3ef] lg:flex"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-[6px] left-5 flex gap-1.5 sm:bottom-[10px] sm:left-12 lg:left-16">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === active}
                className={`box-content h-[3px] cursor-pointer rounded-full bg-clip-content py-[10px] transition-all ${i === active ? "w-8 bg-white" : "w-5 bg-white/45 hover:bg-white/70"}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
