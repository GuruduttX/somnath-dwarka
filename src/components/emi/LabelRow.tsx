/**
 * The EMI detail-page row: a bold label on the left (a quarter of the width
 * on desktop), the content on the right, a hairline between rows. Used for
 * Highlights, Includes, Where you stay, How to reach and similar blocks.
 */
export default function LabelRow({
  label,
  children,
  id,
  as: Tag = "h2",
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  id?: string;
  as?: "h2" | "h3";
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-[#e6e3dc] py-6 md:grid md:grid-cols-[220px_1fr] md:gap-8 md:py-7">
      <Tag className="mb-3 text-[18px] font-extrabold leading-[24px] text-[#1a1a1a] md:mb-0">{label}</Tag>
      <div className="min-w-0 text-[15px] leading-[24px] text-[#3f4451]">{children}</div>
    </section>
  );
}
