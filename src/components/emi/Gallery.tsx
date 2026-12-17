"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "@/src/components/shared/Img";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

export type GalleryImage = { src: string; alt: string };

/**
 * EMI detail-page gallery: one large photo and up to four smaller ones in a
 * grid, with "View all N photos" opening a full-screen viewer. On a phone it
 * shows the large photo only.
 */
export default function Gallery({ images, priority = true }: { images: GalleryImage[]; priority?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  const [main, ...rest] = images;
  const thumbs = rest.slice(0, 4);
  const grid = thumbs.length >= 4 ? "md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2" : thumbs.length >= 2 ? "md:grid-cols-[2fr_1fr] md:grid-rows-2" : "";

  return (
    <>
      <div className={`relative grid h-[260px] gap-2 overflow-hidden rounded-xl sm:h-[340px] md:h-[400px] ${grid}`}>
        <button type="button" onClick={() => setOpen(0)} className={`relative cursor-pointer overflow-hidden bg-[#e6e3dc] ${thumbs.length >= 2 ? "md:row-span-2" : ""}`}>
          <Image src={main.src} alt={main.alt} fill priority={priority} sizes="(max-width: 768px) 100vw, 560px" className="object-cover transition-transform duration-500 hover:scale-[1.03]" />
        </button>
        {thumbs.slice(0, thumbs.length >= 4 ? 4 : thumbs.length >= 2 ? 2 : 0).map((img, i) => (
          <button key={img.src + i} type="button" onClick={() => setOpen(i + 1)} className="relative hidden cursor-pointer overflow-hidden bg-[#e6e3dc] md:block">
            <Image src={img.src} alt={img.alt} fill sizes="280px" className="object-cover transition-transform duration-500 hover:scale-[1.04]" />
          </button>
        ))}
        {images.length > 1 ? (
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13px] font-bold text-[#1a1a1a] shadow-md hover:bg-[#f5f3ef]"
          >
            <Images size={15} aria-hidden="true" /> View all {images.length} photos
          </button>
        ) : null}
      </div>
      {open !== null ? <Viewer images={images} start={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

function Viewer({ images, start, onClose }: { images: GalleryImage[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const n = images.length;
  useEffect(() => {
    const { documentElement: html, body } = document;
    const prev = { h: html.style.overflow, b: body.style.overflow };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.classList.add("lightbox-open");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n);
      if (e.key === "ArrowRight") setI((x) => (x + 1) % n);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.b;
      body.classList.remove("lightbox-open");
      document.removeEventListener("keydown", onKey);
    };
  }, [n, onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/95" role="dialog" aria-modal="true" aria-label="Photos" onClick={onClose}>
      <div className="flex items-center justify-between px-5 py-4 text-white">
        <span className="text-[14px] font-semibold">{i + 1} / {n}</span>
        <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-2 hover:bg-white/10">
          <X size={22} />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i].src} alt={images[i].alt} className="max-h-[75vh] max-w-full rounded-lg object-contain" />
        {n > 1 ? (
          <>
            <button type="button" onClick={() => setI((x) => (x - 1 + n) % n)} aria-label="Previous photo" className="absolute left-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30">
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => setI((x) => (x + 1) % n)} aria-label="Next photo" className="absolute right-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30">
              <ChevronRight size={22} />
            </button>
          </>
        ) : null}
      </div>
      <p className="px-5 pb-6 pt-3 text-center text-[13px] text-white/75" onClick={(e) => e.stopPropagation()}>{images[i].alt}</p>
    </div>,
    document.body
  );
}
