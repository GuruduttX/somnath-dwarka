import PageShell from "@/src/components/shared/PageShell";
import Section from "@/src/components/shared/Section";
import JsonLd from "@/src/components/seo/JsonLd";
import { webPageSchema } from "@/src/lib/seo";

/** Plain-content policy/trust page (SOP §5 #16). */
export default function PolicyPage({
  title,
  path,
  intro,
  sections,
}: {
  title: string;
  path: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
}) {
  const crumbs = [{ name: "Home", path: "/" }, { name: title, path }];
  return (
    <PageShell crumbs={crumbs}>
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-3 md:px-6 [&>*]:max-w-[880px]">
        <h1 className="text-[28px] font-[860] leading-[34px] tracking-[-0.01em] text-[#1a2b49] md:text-[36px] md:leading-[44px]">{title}</h1>
        <p className="text-gray-600 mt-3">{intro}</p>
      </div>
      {sections.map((s) => (
        <Section key={s.heading} title={s.heading}>
          {s.body.map((p, i) => (
            <p key={i} className="text-gray-700 mb-3 leading-relaxed">
              {p}
            </p>
          ))}
        </Section>
      ))}

      <JsonLd data={webPageSchema({ name: title, description: intro, path, crumbs })} />
    </PageShell>
  );
}
