import Reveal from "./Reveal";

/**
 * Section frame for destination pillars: eyebrow + h2 so heading order stays
 * h1 → h2 → h3. Shared by DestinationPillar (Somnath, Dwarka) and GirPillar so
 * the pillars read as one family rather than two designs.
 */
export default function DPSection({
  id,
  eyebrow,
  title,
  children,
  wide = false,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <section
      id={id}
      className="mx-auto w-full max-w-[1280px] scroll-mt-24 px-4 py-8 md:px-6 md:py-10"
      aria-labelledby={`${id}-h`}
    >
      <Reveal className="mb-5">
        <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">{eyebrow}</span>
        <h2
          id={`${id}-h`}
          className="mt-1 text-[22px] font-[860] leading-[28px] text-[#1a2b49] md:text-[28px] md:leading-[34px]"
        >
          {title}
        </h2>
      </Reveal>
      {children}
    </section>
  );
}
