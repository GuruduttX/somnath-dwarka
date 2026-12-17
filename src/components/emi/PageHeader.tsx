import { Fragment, type ReactNode } from "react";
import Image from "@/src/components/shared/Img";
import { MapPin } from "lucide-react";

export type HeaderFact = { value: ReactNode; label: ReactNode };
export type HeaderImage = { src: string; alt: string; caption?: ReactNode; sub?: ReactNode };

/**
 * The Experience My India page header: an optional eyebrow, a bold navy H1
 * (pass `titleSoft` for the grey second phrase), a meta line, the lead
 * paragraph, chips, a facts row and the actions, with one photo beside it on
 * wide screens. Server-safe: it holds no state, so client heroes can use it
 * too and pass their own buttons in `actions`.
 */
export default function PageHeader({
  eyebrow,
  title,
  titleSoft,
  meta,
  lead,
  chips,
  facts,
  actions,
  image,
  aside,
  imagePriority = true,
  children,
  id = "hero",
  as: Heading = "h1",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  titleSoft?: ReactNode;
  meta?: ReactNode;
  lead?: ReactNode;
  chips?: ReactNode[];
  facts?: HeaderFact[];
  actions?: ReactNode;
  image?: HeaderImage | null;
  /** Right-hand column content when there is no photo (a summary card). */
  aside?: ReactNode;
  imagePriority?: boolean;
  children?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6">
      <div className={image || aside ? "grid gap-6 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-10" : "max-w-[880px]"}>
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1 text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">{eyebrow}</p>
          ) : null}
          <Heading className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">
            {title}
            {titleSoft ? <span className="text-[#63687a]"> {titleSoft}</span> : null}
          </Heading>
          {meta ? (
            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#63687a]">{meta}</div>
          ) : null}
          {lead ? <div className="mt-4 text-[16px] leading-[26px] text-[#3f4451]">{lead}</div> : null}

          {chips && chips.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {chips.map((chip, i) => (
                <li
                  key={i}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e3dc] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#3f4451]"
                >
                  {chip}
                </li>
              ))}
            </ul>
          ) : null}

          {facts && facts.length ? (
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-y border-[#e6e3dc] py-3.5">
              {facts.map((f, i) => (
                <Fragment key={i}>
                  {i > 0 ? <span aria-hidden="true" className="hidden w-px self-stretch bg-[#e6e3dc] sm:block" /> : null}
                  <div className="flex flex-col-reverse">
                    <dt className="text-[12px] font-semibold text-[#63687a]">{f.label}</dt>
                    <dd className="text-[20px] font-[860] leading-tight text-[#1a1a1a]">{f.value}</dd>
                  </div>
                </Fragment>
              ))}
            </dl>
          ) : null}

          {actions ? <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div> : null}
          {children}
        </div>

        {image ? (
          <figure className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#e6e3dc]">
            <Image src={image.src} alt={image.alt} fill priority={imagePriority} sizes="(min-width: 1024px) 460px, 100vw" className="object-cover" />
            {image.caption ? (
              <>
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="block text-[17px] font-extrabold">{image.caption}</span>
                  {image.sub ? (
                    <span className="mt-0.5 flex items-center gap-1 text-[13px] text-white/85">
                      <MapPin size={13} aria-hidden="true" /> {image.sub}
                    </span>
                  ) : null}
                </figcaption>
              </>
            ) : null}
          </figure>
        ) : aside ? (
          <div className="min-w-0">{aside}</div>
        ) : null}
      </div>
    </section>
  );
}

/** Orange primary action as a link. */
export const primaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#ff5b00] px-6 text-[15px] font-bold text-white transition-colors hover:bg-[#eb5200]";
/** White outlined secondary action. */
export const secondaryBtn =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#dcdfe4] bg-white px-6 text-[15px] font-bold text-[#1a1a1a] transition-colors hover:bg-[#f5f3ef]";
