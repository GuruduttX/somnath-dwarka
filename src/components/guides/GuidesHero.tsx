import { BookOpen, Sparkles, MapPin, Compass, Star, Camera, ArrowRight } from "lucide-react";
import { rich } from "@/src/lib/pages/rich";
import { fillVars } from "@/src/components/templates/copy";
import type { GuidesHeroCopy } from "@/src/app/guides/content";
import PageHeader, { primaryBtn } from "@/src/components/emi/PageHeader";

/** Icon keys the CMS copy may use for the chips. */
const CHIP_ICONS = { compass: Compass, pin: MapPin, camera: Camera, star: Star, book: BookOpen, sparkles: Sparkles } as const;
const chipIcon = (k: string) => CHIP_ICONS[k as keyof typeof CHIP_ICONS] ?? Compass;

const Bold = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-bold text-[#1a1a1a]">{children}</strong>
);

/** The /guides/ hero in the EMI header pattern. Copy is the "guides" page's `hero`, passed in by the server page. */
export default function GuidesHero({ count, copy }: { count: number; copy: GuidesHeroCopy }) {
  return (
    <PageHeader
      id="guides-hero"
      eyebrow={copy.eyebrow}
      title={copy.h1.before}
      titleSoft={copy.h1.highlight}
      lead={rich(copy.intro, undefined, Bold)}
      chips={copy.chips.map((c) => {
        const Icon = chipIcon(c.icon);
        return (
          <>
            <Icon size={14} className="text-[#c24400]" aria-hidden="true" /> {c.label}
          </>
        );
      })}
      actions={
        <a href="#all-guides" className={primaryBtn}>
          {count > 0 ? fillVars(copy.browseCta, { count }) : copy.browseCtaEmpty} <ArrowRight size={16} aria-hidden="true" />
        </a>
      }
      image={copy.image ? { src: copy.image, alt: copy.imageAlt, caption: copy.imageCaption, sub: copy.imageSubcaption } : null}
    />
  );
}
