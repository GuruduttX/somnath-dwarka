import Link from "next/link";

/**
 * Section heading in the Experience My India pattern: a bold 24px title, a
 * one-line grey subtitle, and an underlined "All …" link on the right.
 */
export default function SectionHead({
  title,
  subtitle,
  href,
  linkLabel,
  as: Tag = "h2",
  id,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  href?: string;
  linkLabel?: string;
  as?: "h2" | "h3";
  id?: string;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 md:mb-5">
      <div className="min-w-0">
        <Tag id={id} className="text-[20px] font-[860] leading-[26px] tracking-[-0.01em] text-[#1a1a1a] md:text-[24px] md:leading-[30px]">
          {title}
        </Tag>
        {subtitle ? <p className="mt-1 text-[14px] leading-[20px] text-[#63687a] md:text-[15px]">{subtitle}</p> : null}
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="-my-3 shrink-0 py-3 text-[14px] font-bold text-[#1a1a1a] underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          {linkLabel}
        </Link>
      ) : null}
    </div>
  );
}
