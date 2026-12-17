"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Horizontal card rail with snap scrolling and round arrow buttons, as on
 * experiencemyindia.com. Children are the cards; `itemClass` sets each slot's
 * width so a rail shows 1.2 cards on a phone and 4-6 on a desktop.
 */
export default function Rail({
  children,
  itemClass = "w-[78%] sm:w-[46%] md:w-[31%] lg:w-[23.5%]",
  label,
}: {
  children: React.ReactNode[];
  itemClass?: string;
  label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  };

  useEffect(() => {
    sync();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const arrow =
    "absolute top-[38%] z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#eeece8] bg-white text-[#1a1a1a] transition-opacity hover:bg-[#f5f3ef] md:flex";

  return (
    <div className="relative">
      <div
        ref={ref}
        role="list"
        aria-label={label}
        className="hide-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-1 md:-mx-1 md:scroll-px-1 md:px-1"
      >
        {children.map((child, i) => (
          <div key={i} role="listitem" className={`shrink-0 snap-start ${itemClass}`}>
            {child}
          </div>
        ))}
      </div>
      <button type="button" aria-label="Previous" onClick={() => go(-1)} className={`${arrow} -left-4 ${edge.start ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <ChevronLeft size={20} />
      </button>
      <button type="button" aria-label="Next" onClick={() => go(1)} className={`${arrow} -right-4 ${edge.end ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
