import { Fragment, type ReactNode } from "react";
import { ArrowRight, MapPin, MessageCircle } from "lucide-react";
import Image from "@/src/components/shared/Img";
import { waLink } from "@/src/lib/contact";
import { getContact } from "@/src/lib/pages/siteSettings";

/**
 * The shared header of a package hub, in the Experience My India hub pattern:
 * a bold H1 (the highlighted phrase in grey), the intro paragraph, a row of
 * route facts and two actions, with one photo beside it. Hubs pass their own
 * copy; `headline` and `description` take nodes because both carry inline
 * markup.
 */
export type HubHeroStat = { value: string; label: string };

export default async function PackageHubHero({
  headline,
  description,
  mobileImage,
  stats,
  waMessage,
  browseHref = "#by-duration",
  browseLabel = "Browse Packages",
  whatsappLabel = "Chat on WhatsApp",
}: {
  headline: ReactNode;
  description: ReactNode;
  mobileImage: { src: string; alt: string; title: string; region: string };
  stats: HubHeroStat[];
  waMessage: string;
  browseHref?: string;
  browseLabel?: string;
  whatsappLabel?: string;
}) {
  const contact = await getContact();
  return (
    <section id="hero" className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10">
        <div className="min-w-0">
          <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">
            {headline}
          </h1>
          <div className="mt-4 text-[16px] leading-[26px] text-[#3f4451]">{description}</div>

          {stats.length ? (
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-[#e6e3dc] py-3.5">
              {stats.map((stat, i) => (
                <Fragment key={stat.label}>
                  {i > 0 ? <span aria-hidden="true" className="hidden w-px self-stretch bg-[#e6e3dc] sm:block" /> : null}
                  <div>
                    <dd className="text-[20px] font-[860] leading-tight text-[#1a1a1a]">{stat.value}</dd>
                    <dt className="text-[12px] font-semibold text-[#63687a]">{stat.label}</dt>
                  </div>
                </Fragment>
              ))}
            </dl>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <a
              href={browseHref}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff5b00] px-6 text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200]"
            >
              {browseLabel} <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              href={waLink(contact, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#dcdfe4] px-6 text-[15px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]"
            >
              <MessageCircle size={17} className="text-[#25a85a]" aria-hidden="true" /> {whatsappLabel}
            </a>
          </div>
        </div>

        <figure className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-[#e6e3dc] lg:block">
          <Image src={mobileImage.src} alt={mobileImage.alt} fill priority sizes="440px" className="object-cover" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white">
            <span className="block text-[17px] font-extrabold">{mobileImage.title}</span>
            <span className="mt-0.5 flex items-center gap-1 text-[13px] text-white/85">
              <MapPin size={13} aria-hidden="true" /> {mobileImage.region}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
