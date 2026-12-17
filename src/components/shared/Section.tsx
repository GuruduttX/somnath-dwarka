/**
 * Section wrapper with an anchor id (SOP §6 TOC jump-links) and a consistent
 * h2 so heading order stays h1 → h2 → h3 with no skips (SOP §4).
 */
export default function Section({
  id,
  title,
  children,
  className = "",
  wide = false,
  full = false,
}: {
  id?: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
  /** Widen the content column from max-w-5xl to max-w-7xl (e.g. multi-card grids). */
  wide?: boolean;
  /** Drop the max-width cap entirely and use the wider gutters the package showcase uses. */
  full?: boolean;
}) {
  const width = full
    ? "mx-auto w-full max-w-[1280px] px-4 md:px-6"
    : "max-w-[1280px] px-4 md:px-6";
  // EMI grid: every section starts on the same 1280px left edge; prose-width
  // sections keep a readable ~880px column inside it instead of being centred.

  return (
    <section
      id={id}
      className={`${width} mx-auto py-8 scroll-mt-24 ${className}`}
      aria-labelledby={id ? `${id}-h` : undefined}
    >
      {title ? (
        <h2 id={id ? `${id}-h` : undefined} className="mb-4 text-[20px] font-[860] leading-[26px] tracking-[-0.01em] text-[#1a1a1a] md:text-[24px] md:leading-[30px]">
          {title}
        </h2>
      ) : null}
      {full || wide ? children : <div className="max-w-[880px]">{children}</div>}
    </section>
  );
}
