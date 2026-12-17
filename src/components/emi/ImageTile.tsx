import Link from "next/link";
import Image from "@/src/components/shared/Img";

/**
 * Photo tile with a dark gradient and white text at the bottom, the EMI
 * "browse by category / places" tile. `count` is the small orange line under
 * the title (e.g. "16 tour packages").
 */
export default function ImageTile({
  href,
  image,
  title,
  sub,
  count,
  ratio = "aspect-[4/5]",
  size = "md",
  sizes = "(max-width: 640px) 50vw, 240px",
  priority = false,
}: {
  href: string;
  image: string;
  title: string;
  sub?: string;
  count?: string;
  ratio?: string;
  size?: "sm" | "md" | "lg";
  sizes?: string;
  priority?: boolean;
}) {
  const titleClass =
    size === "lg" ? "text-[20px] leading-[24px]" : size === "sm" ? "text-[15px] leading-[19px]" : "text-[17px] leading-[21px]";
  return (
    <Link href={href} className={`group relative block overflow-hidden rounded-xl bg-[#d9d6cf] ${ratio}`}>
      {image ? (
        <Image
          src={image}
          alt={title}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
      ) : null}
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 p-3 md:p-3.5">
        <span className={`block font-extrabold text-white ${titleClass}`}>{title}</span>
        {sub ? <span className="mt-0.5 line-clamp-2 block text-[12.5px] leading-[17px] text-white/85">{sub}</span> : null}
        {count ? <span className="mt-1 block text-[12px] font-bold text-[#ffb07f]">{count}</span> : null}
      </span>
    </Link>
  );
}
