/**
 * Tailwind-only styling for the CMS HTML body — no dependency on the global
 * `.BlogContent` rules. Arbitrary child selectors target the rendered tags so
 * this page owns its own typography.
 */
export const GUIDE_PROSE = [
  "max-w-none text-[16.5px] leading-8 text-gray-700",
  "[&>*:first-child]:mt-0",
  "[&_h2]:mt-11 [&_h2]:mb-3 [&_h2]:border-l-4 [&_h2]:border-orange-400 [&_h2]:pl-4 [&_h2]:text-[26px] [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-gray-900 [&_h2]:scroll-mt-28",
  "[&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-orange-600",
  "[&_p]:my-4 [&_p]:leading-8 [&_p]:text-gray-600",
  "[&_ul]:my-5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-1",
  "[&_ul>li]:relative [&_ul>li]:pl-6 [&_ul>li]:text-gray-700",
  "[&_ul>li]:before:absolute [&_ul>li]:before:left-1 [&_ul>li]:before:top-[0.72em] [&_ul>li]:before:h-[7px] [&_ul>li]:before:w-[7px] [&_ul>li]:before:rounded-full [&_ul>li]:before:bg-gradient-to-br [&_ul>li]:before:from-orange-500 [&_ul>li]:before:to-amber-400 [&_ul>li]:before:content-['']",
  "[&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:flex [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:marker:font-semibold [&_ol]:marker:text-orange-500",
  "[&_a]:font-medium [&_a]:text-orange-600 [&_a]:underline [&_a]:decoration-orange-300 [&_a]:underline-offset-2 hover:[&_a]:text-orange-700",
  "[&_strong]:font-semibold [&_strong]:text-gray-900",
  "[&_img]:my-7 [&_img]:w-full [&_img]:rounded-xl [&_img]:shadow-sm [&_img]:ring-1 [&_img]:ring-[#e6e3dc]",
  "[&_blockquote]:my-6 [&_blockquote]:rounded-r-xl [&_blockquote]:border-l-4 [&_blockquote]:border-orange-300 [&_blockquote]:bg-[#f8f7f4] [&_blockquote]:py-3 [&_blockquote]:pl-5 [&_blockquote]:pr-4 [&_blockquote]:italic [&_blockquote]:text-gray-700",
  "[&_table]:my-6 [&_table]:w-full [&_table]:table-auto [&_table]:border-separate [&_table]:border-spacing-0 [&_table]:overflow-hidden [&_table]:rounded-xl [&_table]:border [&_table]:border-[#e6e3dc] [&_table]:text-sm [&_table]:leading-snug",
  // Generated tables have no <thead>/<th>; the header is the first row of <tbody>.
  "[&_td]:border-b [&_td]:border-r [&_td]:border-[#e6e3dc] [&_td]:px-4 [&_td]:py-2 [&_td]:align-middle [&_td]:leading-snug [&_td]:text-gray-600 [&_td:last-child]:border-r-0 [&_tr:last-child_td]:border-b-0",
  // Header row (first row).
  "[&_tr:first-child_td]:bg-orange-100 [&_tr:first-child_td]:font-semibold [&_tr:first-child_td]:text-gray-900",
  // Zebra striping on the data rows only (skip the header row).
  "[&_tr:nth-child(odd)]:bg-[#f8f7f4]",
  "[&_td>p]:my-0 [&_td>p]:leading-snug",
].join(" ");
