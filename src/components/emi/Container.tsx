/** The one page container every EMI-pattern section uses: 1280px, 16/24px gutters. */
export default function Container({
  children,
  className = "",
  as: Tag = "div",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "header" | "article";
  id?: string;
}) {
  return (
    <Tag id={id} className={`mx-auto w-full max-w-[1280px] px-4 md:px-6 ${className}`}>
      {children}
    </Tag>
  );
}
