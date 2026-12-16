import Image from "@/src/components/shared/Img";
import { MapPin, Sparkles, Navigation, CalendarDays, Star, ClipboardList } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import TrackedLink from "@/src/components/Home/sop/TrackedLink";
import { getHomeCopy } from "@/src/app/content";
import { waLink } from "@/src/lib/contact";
import { getContact } from "@/src/lib/pages/siteSettings";

const CARD_SOMNATH = "/images/home/SomnathLongImage.webp";
const CARD_DWARKA = "/images/home/DwarikaLongImage.webp";
// Mobile-sized (880×587, ~80 KB) derivative of CTA.webp. This is the mobile LCP
// image, so it is served as a plain <img> (no /_next/image round-trip).
const SOMNATH_DWARKA_MOBILE = "/images/CTA-mobile.webp";
// A 660px (~45 KB) variant covers typical 1.75–2x phones (the slot is
// 100vw − 40px, max 440px); 3x phones still get the 880px file. React preloads
// this <img> in <head> itself (fetchPriority="high"), matching srcset + sizes.
const HERO_MOBILE_SRCSET =
  "/images/CTA-mobile-660.webp 660w, /images/CTA-mobile.webp 880w";
const HERO_MOBILE_SIZES = "(max-width: 480px) calc(100vw - 40px), 440px";

/**
 * Route facts shown under the CTA. These replaced a "4,800+ pilgrims / 12 yrs /
 * 4.9★" counter and stock-photo avatars: the home SOP forbids unverified
 * numbers, invented ratings and stock avatars, so the hero states only facts
 * about the route itself that the itinerary below backs up.
 */
const FACTS = [
  { value: "2N / 3D", label: "Core route" },
  { value: "≈ 233 km", label: "Dwarka to Somnath" },
  { value: "Private", label: "AC car, your group only" },
] as const;

/** Wraps each occurrence of `phrases` in `text` in the hero's bold-orange style. */
function highlight(text: string, phrases: readonly string[]) {
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return text.split(new RegExp(`(${escaped.join("|")})`)).map((part, i) =>
    phrases.includes(part) ? (
      <strong key={i} className="font-semibold text-orange-700">{part}</strong>
    ) : (
      part
    ),
  );
}

/**
 * Home §1 hero (home SOP). A server component: the only interactive pieces are
 * two links, so nothing here needs to hydrate before the LCP paint. The primary
 * action is WhatsApp, per the SOP; the secondary jumps to the in-page enquiry
 * form (the SOP asks for an anchored form, not a popup). The copy is
 * CMS-editable (src/app/content.ts, page id "home").
 */
export default async function HomeHero() {
  const contact = await getContact();
  const { hero, waText } = await getHomeCopy();
  // The headline sets "Dwarka" in the gradient italic, wherever an edit puts it.
  const at = hero.h1.indexOf("Dwarka");
  const headline =
    at === -1 ? (
      hero.h1
    ) : (
      <>
        {hero.h1.slice(0, at)}
        <span className="headline-grad italic">Dwarka</span>
        {hero.h1.slice(at + "Dwarka".length)}
      </>
    );
  return (
    <>
      <style>{`
        .font-playfair { font-family: 'Playfair Display', Georgia, serif; }
        .font-dm       { font-family: 'DM Sans', sans-serif; }

        /* Transform-only entrance: content is painted visibly on the first
           frame so it stays eligible as an LCP candidate. A prior opacity:0
           start made every hero element invisible at paint time, so Chrome
           recorded no LCP candidate at all (Lighthouse aborted with NO_LCP). */
        @keyframes heroUp { from { transform:translateY(22px); } to { transform:translateY(0); } }
        .h-anim { animation: heroUp .7s cubic-bezier(.22,.7,0,1) both; }
        .hd0{animation-delay:.05s}.hd1{animation-delay:.15s}.hd2{animation-delay:.27s}
        .hd3{animation-delay:.39s}.hd4{animation-delay:.51s}.hd5{animation-delay:.63s}.hd6{animation-delay:.75s}

        @keyframes floatA { 0%,100%{transform:translateY(0) rotate(-4deg)} 50%{transform:translateY(-14px) rotate(-4deg)} }
        @keyframes floatB { 0%,100%{transform:translateY(0) rotate(5deg)}  50%{transform:translateY(-10px) rotate(5deg)} }
        @keyframes floatChip { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
        .float-som  { animation: floatA 8s ease-in-out infinite; }
        .float-dwk  { animation: floatB 9s ease-in-out infinite; animation-delay:-2s; }
        .float-chip { animation: floatChip 6s ease-in-out infinite; }
        .float-chip2{ animation: floatChip 7s ease-in-out infinite; animation-delay:-3s; }
        .float-chip3{ animation: floatChip 5.5s ease-in-out infinite; animation-delay:-1.5s; }

        @keyframes spinSlow { to { transform: rotate(360deg); } }
        .sun-rays { animation: spinSlow 90s linear infinite; }
        .chakra-spin {
          animation: spinSlow 35s linear infinite;
          transform-box: fill-box;
          transform-origin: center;
        }

        @keyframes marching { to { stroke-dashoffset: -32; } }
        .journey-dash { stroke-dasharray: 2 6; animation: marching 1.6s linear infinite; }

        @keyframes pulseDot { 0%,100%{ transform:scale(1); opacity:.9 } 50%{ transform:scale(1.5); opacity:.35 } }
        .pin-pulse { animation: pulseDot 2.4s ease-in-out infinite; transform-origin:center; }

        @keyframes shine { 0%{ transform: translateX(-160%) skewX(-18deg) } 42%,100%{ transform: translateX(340%) skewX(-18deg) } }
        .headline-grad {
          background: linear-gradient(100deg,#EA580C 0%,#F97316 30%,#F59E0B 55%,#EA580C 80%);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text;
          color: transparent;
        }
        .btn-shine::after{
          content:""; position:absolute; top:0; bottom:0; left:0; width:45%;
          background: linear-gradient(90deg,transparent,rgba(255,255,255,.5),transparent);
          transform: translateX(-160%) skewX(-18deg);
          animation: shine 3.6s linear infinite;
          will-change: transform; pointer-events:none;
        }

        @media (prefers-reduced-motion: reduce) {
          .h-anim,.float-som,.float-dwk,.float-chip,.float-chip2,.float-chip3,
          .sun-rays,.chakra-spin,.journey-dash,.pin-pulse,.btn-shine::after {
            animation: none !important; opacity: 1 !important;
          }
        }
      `}</style>

      <section id="hero" className="font-dm relative flex flex-col overflow-hidden">

        {/* ── LIGHT WARM BACKGROUND ── */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#FFF9F2_0%,#FFEFE0_45%,#FFF6EC_100%)]" />
          {/* soft saffron glow top-left */}
          <div className="absolute -left-[8%] -top-[12%] h-[70%] w-[55%] bg-[radial-gradient(ellipse_at_35%_40%,rgba(251,146,60,0.30)_0%,transparent_62%)]" />
          {/* amber glow bottom-right */}
          <div className="absolute -right-[6%] bottom-[2%] h-[62%] w-[48%] bg-[radial-gradient(ellipse_at_70%_75%,rgba(245,158,11,0.22)_0%,transparent_62%)]" />
          {/* pink whisper */}
          <div className="absolute right-[20%] top-[6%] h-[38%] w-[30%] bg-[radial-gradient(ellipse_at_center,rgba(251,113,133,0.12)_0%,transparent_65%)]" />
          {/* dotted texture */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{ backgroundImage: "radial-gradient(circle,#EA580C 1px,transparent 1px)", backgroundSize: "26px 26px" }}
          />
        </div>

        {/* Om watermark — left, shifted down so it clears the navbar */}
        <div className="font-playfair pointer-events-none absolute left-[2%] top-[34%] z-[1] hidden select-none text-[255px] leading-none text-[#EA580C]/[0.06] lg:block" aria-hidden="true">ॐ</div>

        {/* Sudarshan Chakra watermark — right side, shifted down, faint (SVG) */}
        <svg
          className="chakra-spin pointer-events-none absolute -right-[2%] top-[38%] z-[1] hidden h-[300px] w-[300px] text-[#EA580C]/[0.09] lg:block xl:h-[360px] xl:w-[360px]"
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          {/* rim flames */}
          {Array.from({ length: 24 }).map((_, i) => (
            <polygon key={`f${i}`} points="100,2 96,14 104,14" fill="currentColor" stroke="none" transform={`rotate(${i * 15} 100 100)`} />
          ))}
          <circle cx="100" cy="100" r="86" strokeWidth="2" />
          <circle cx="100" cy="100" r="74" strokeWidth="1.2" />
          {/* spokes */}
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`s${i}`} x1="100" y1="26" x2="100" y2="74" strokeWidth="1.4" transform={`rotate(${i * 22.5} 100 100)`} />
          ))}
          <circle cx="100" cy="100" r="24" strokeWidth="1.6" />
          <circle cx="100" cy="100" r="9" fill="currentColor" stroke="none" />
        </svg>

        {/* ── HERO INNER ── */}
        <div className="relative z-[2] mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 px-5 pt-24 pb-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-14 lg:pt-28 lg:pb-6 xl:px-20">

          {/* ══ LEFT ══ */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">

            {/* Eyebrow */}
            <p className="h-anim hd1 text-[11px] mt-4 -mb-2 font-medium uppercase tracking-[0.2em] text-orange-600/70">
              Jyotirlinga Pilgrimage · Gujarat
            </p>

            {/* Mobile hero image */}
            <div className="h-anim hd2 relative mt-5 w-full max-w-[440px] overflow-hidden rounded-[26px] border-4 border-white shadow-[0_20px_50px_rgba(234,88,12,0.25)] sm:hidden [aspect-ratio:16/11]">
              {/* Mobile LCP image. Plain <img> to pre-sized files (not
                  /_next/image); React hoists a matching preload into <head>,
                  so it starts downloading with the document. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SOMNATH_DWARKA_MOBILE} srcSet={HERO_MOBILE_SRCSET} sizes={HERO_MOBILE_SIZES} alt="Somnath and Dwarka temples" width={880} height={587} fetchPriority="high" className="h-full w-full object-cover object-[center_35%]" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-8">
                <p className="text-sm font-semibold text-white">Somnath &amp; Dwarka Yatra</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/70"><MapPin size={10} /> Gujarat, India</p>
              </div>
            </div>

            {/* Headline */}
            <h1 className="font-playfair h-anim hd2 mt-5 text-[40px] font-black leading-[1.05] tracking-[-0.02em] text-[#3a2416] sm:text-5xl lg:text-6xl xl:text-[68px]">
              {headline}
            </h1>

            {/* Lead and price in one paragraph; key phrases and the price
                (with its occupancy basis) picked out in bold orange. */}
            <p className="speakable h-anim hd3 mt-5 max-w-[580px] text-[15px] leading-[1.8] text-[#6b4c38] lg:text-base">
              {highlight(hero.lead, hero.highlights)}{" "}
              <strong className="font-semibold text-orange-700">{hero.priceLine}</strong>{" "}
              {hero.priceTail}
            </p>

            {/* CTAs */}
            <div className="h-anim hd4 mt-7 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
              <TrackedLink
                href={waLink(contact, waText)}
                external
                event="whatsapp_click"
                label="home_hero"
                className="btn-shine group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-[#1FA855] px-5 py-3.5 text-[13.5px] font-semibold text-white shadow-[0_12px_30px_rgba(31,168,85,0.35)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:px-7 sm:text-sm"
              >
                <FaWhatsapp size={18} className="relative z-[1] shrink-0" aria-hidden="true" />
                <span className="relative z-[1] whitespace-nowrap">{hero.cta}</span>
              </TrackedLink>
              <a
                href="#enquire"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-orange-300 bg-white/85 px-5 py-3.5 text-[13.5px] font-semibold text-orange-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-400 hover:bg-white sm:px-7 sm:text-sm"
              >
                <ClipboardList size={15} className="shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Send an enquiry</span>
              </a>
            </div>

            {/* Route facts */}
            {/* Three equal columns on phones (labels may wrap) so the row never
                overflows; a left-aligned row from lg up. */}
            <ul className="h-anim hd6 mt-7 grid w-full grid-cols-3 divide-x divide-orange-200/70 border-t border-orange-200/60 pt-6 sm:w-auto lg:flex lg:justify-start">
              {FACTS.map(({ value, label }) => (
                <li key={label} className="min-w-0 px-1.5 text-center sm:px-6 lg:px-9 lg:text-left lg:first:pl-0 lg:last:pr-0">
                  <p className="font-playfair whitespace-nowrap text-[17px] font-bold leading-none text-orange-600 min-[400px]:text-xl sm:text-2xl">{value}</p>
                  <p className="mt-1.5 text-[9.5px] font-semibold uppercase leading-snug tracking-[0.08em] text-[#9a7358] sm:text-[10px] sm:tracking-[0.12em]">{label}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* ══ RIGHT — travel memory composition (desktop) ══ */}
          <div className="relative hidden h-[500px] w-full items-center justify-center lg:flex">

            {/* rotating sun-ray glow */}
            <div
              className="sun-rays pointer-events-none absolute h-[520px] w-[520px] rounded-full opacity-[0.5]"
              style={{ background: "conic-gradient(from 0deg,transparent 0deg,rgba(251,146,60,0.16) 12deg,transparent 24deg,rgba(245,158,11,0.14) 36deg,transparent 48deg,rgba(251,146,60,0.16) 60deg,transparent 72deg,rgba(245,158,11,0.14) 84deg,transparent 96deg,rgba(251,146,60,0.16) 108deg,transparent 120deg,rgba(245,158,11,0.14) 132deg,transparent 144deg,rgba(251,146,60,0.16) 156deg,transparent 168deg,rgba(245,158,11,0.14) 180deg,transparent 192deg,rgba(251,146,60,0.16) 204deg,transparent 216deg,rgba(245,158,11,0.14) 228deg,transparent 240deg,rgba(251,146,60,0.16) 252deg,transparent 264deg,rgba(245,158,11,0.14) 276deg,transparent 288deg,rgba(251,146,60,0.16) 300deg,transparent 312deg,rgba(245,158,11,0.14) 324deg,transparent 336deg,rgba(251,146,60,0.16) 348deg,transparent 360deg)", maskImage: "radial-gradient(circle,transparent 34%,black 42%,black 70%,transparent 78%)", WebkitMaskImage: "radial-gradient(circle,transparent 34%,black 42%,black 70%,transparent 78%)" }}
              aria-hidden="true"
            />
            {/* soft blob behind cards */}
            <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(251,146,60,0.28)_0%,transparent_68%)]" aria-hidden="true" />

            {/* journey path connecting the two temples */}
            <svg className="pointer-events-none absolute inset-0 z-[3] h-full w-full" viewBox="0 0 420 560" fill="none" aria-hidden="true">
              <path d="M120 150 C 60 260, 360 300, 300 420" stroke="#EA580C" strokeOpacity="0.5" strokeWidth="2.5" className="journey-dash" strokeLinecap="round" />
              {/* Somnath pin */}
              <circle cx="120" cy="150" r="12" fill="#EA580C" fillOpacity="0.18" className="pin-pulse" />
              <circle cx="120" cy="150" r="5" fill="#EA580C" />
              {/* Dwarka pin */}
              <circle cx="300" cy="420" r="12" fill="#F59E0B" fillOpacity="0.2" className="pin-pulse" />
              <circle cx="300" cy="420" r="5" fill="#F59E0B" />
            </svg>

            {/* Somnath polaroid */}
            <div className="float-som absolute left-[2%] top-[4%] z-[4] w-[224px] rounded-[22px] border-[6px] border-white bg-white shadow-[0_28px_60px_rgba(234,88,12,0.28)]">
              <div className="relative h-[268px] overflow-hidden rounded-[14px]">
                {/* Desktop-only polaroid (parent is `hidden lg:flex`). Left to
                    lazy-load: forcing eager/high priority made mobile preload
                    this 334 KB image even though it is display:none there,
                    starving the real mobile LCP image (huge LCP load delay). */}
                <Image src={CARD_SOMNATH} alt="Somnath Temple, Veraval" fill sizes="224px" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-700 backdrop-blur-sm">Jyotirlinga</div>
              </div>
              <div className="flex items-center justify-between px-2 pb-1 pt-2">
                <div>
                  <p className="text-[13px] font-bold text-[#3a2416]">Somnath Temple</p>
                  <p className="flex items-center gap-1 text-[10.5px] text-[#9a7358]"><MapPin size={9} className="text-orange-500" /> Veraval, Gujarat</p>
                </div>
                <Sparkles size={16} className="text-amber-400" />
              </div>
            </div>

            {/* Dwarka polaroid */}
            <div className="float-dwk absolute bottom-[3%] right-[1%] z-[5] w-[200px] rounded-[22px] border-[6px] border-white bg-white shadow-[0_28px_60px_rgba(245,158,11,0.3)]">
              <div className="relative h-[236px] overflow-hidden rounded-[14px]">
                <Image src={CARD_DWARKA} alt="Dwarkadhish Temple, Dwarka" fill sizes="200px" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700 backdrop-blur-sm">Char Dham</div>
              </div>
              <div className="flex items-center justify-between px-2 pb-1 pt-2">
                <div>
                  <p className="text-[13px] font-bold text-[#3a2416]">Dwarkadhish</p>
                  <p className="flex items-center gap-1 text-[10.5px] text-[#9a7358]"><MapPin size={9} className="text-orange-500" /> Dwarka, Gujarat</p>
                </div>
                <Star size={15} className="fill-amber-400 text-amber-400" />
              </div>
            </div>

            {/* Floating chip — route/distance */}
            <div className="float-chip absolute right-[0%] top-[6%] z-[6] flex items-center gap-2.5 rounded-2xl border border-orange-100 bg-white/95 px-3.5 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.12)] backdrop-blur">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#EA580C,#FB923C)]">
                <Navigation size={15} className="text-white" />
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#9a7358]">Dwarka → Somnath</p>
                <p className="text-[13px] font-bold text-[#3a2416]">≈ 233 km coastal drive</p>
              </div>
            </div>

            {/* Floating chip — duration */}
            <div className="float-chip2 absolute bottom-[8%] left-[0%] z-[6] flex items-center gap-2.5 rounded-2xl border border-orange-100 bg-white/95 px-3.5 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.12)] backdrop-blur">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#F59E0B,#FBBF24)]">
                <CalendarDays size={15} className="text-white" />
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#9a7358]">Core route</p>
                <p className="text-[13px] font-bold text-[#3a2416]">2 Nights · 3 Days</p>
              </div>
            </div>        
          </div>
        </div>

        {/* ── WAVE to white ── */}
        <div className="relative z-10 -mb-px w-full" aria-hidden="true">
          <svg viewBox="0 0 1440 110" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="block h-[60px] w-full sm:h-[80px] lg:h-[100px]">
            <path d="M0,20 C180,80 360,0 540,40 C720,80 900,10 1080,50 C1200,75 1340,30 1440,45 L1440,110 L0,110 Z" fill="rgba(234,88,12,0.10)" />
            <path d="M0,45 C120,10 300,70 480,48 C660,26 840,72 1020,52 C1160,36 1320,65 1440,55 L1440,110 L0,110 Z" fill="rgba(251,146,60,0.10)" />
            <path d="M0,65 C200,30 380,88 560,68 C740,48 920,85 1100,70 C1240,58 1360,75 1440,68 L1440,110 L0,110 Z" fill="white" />
          </svg>
        </div>

      </section>
    </>
  );
}
