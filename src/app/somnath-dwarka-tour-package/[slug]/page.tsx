import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/src/lib/seo";
import PackageDetailTemplate from "@/src/components/TourPackage/PackageDetailTemplate";
import { getPackageBySlug, packagePath } from "@/src/lib/content";
import { SEED_PACKAGES } from "@/src/lib/seed/packages";
import { buildRelatedLinks } from "@/src/lib/links";
import { getDataset } from "@/src/lib/datasets/store";
import { SD_PACKAGES_DATASET } from "@/src/lib/cms-groups/packages";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { rich, type RichLink } from "@/src/lib/pages/rich";
import { PACKAGE_VARIANT_PAGE } from "./content";
import SpokeContent, { DecisionBlock, ProseSections, PriceMatrixTable } from "@/src/components/TourPackage/SpokeContent";
import { breakdownOf } from "@/src/utils/durationBreakdown";

export const revalidate = 3600;

type Params = { params: Promise<{ slug: string }> };
type PackageImage = { image: string; alt: string };

const FALLBACK_GALLERY: PackageImage[] = [
  {
    image: "/images/home/HomeHero.webp",
    alt: "Somnath Dwarka pilgrimage aarti experience",
  },
  {
    image: "/images/home/DwarikaLongImage.webp",
    alt: "Dwarkadhish Temple in Dwarka",
  },
  {
    image: "/images/home/SomnathLongImage.webp",
    alt: "Somnath Temple on the Gujarat coast",
  },
  {
    image: "/images/CTA.webp",
    alt: "Somnath Dwarka temple tour",
  },
  {
    image: "/images/home/HomeHero.webp",
    alt: "Sacred Gujarat travel experience",
  },
];

const HeadTermLink: RichLink = ({ href, children }) => (
  <Link href={href} className="font-bold text-[#1a1a1a] underline underline-offset-4">
    {children}
  </Link>
);

function asPackageImage(value: unknown): PackageImage | null {
  if (!value || typeof value !== "object") return null;
  const image = (value as { image?: unknown }).image;
  const alt = (value as { alt?: unknown }).alt;
  if (typeof image !== "string" || !image.trim()) return null;
  return {
    image,
    alt: typeof alt === "string" && alt.trim() ? alt : "Somnath Dwarka tour package",
  };
}


/** Normalise a CMS or seed record into one render shape. */
async function resolvePackage(slug: string) {
  const cms = (await getPackageBySlug(slug)) as Record<string, unknown> | null;
  if (cms) {
    const heroImage = asPackageImage(cms.heroImage);
    const childImages = Array.isArray(cms.childImages)
      ? cms.childImages.map(asPackageImage).filter((image): image is PackageImage => Boolean(image))
      : [];

    return {
      slug,
      title: String(cms.title || slug),
      h1: String(cms.h1 || cms.title || slug),
      title_tag: String(cms.title_tag || cms.title || slug),
      meta_description: String(cms.meta_description || cms.overview || ""),
      duration: String(cms.duration || ""),
      price_from: Number(cms.price_from || (cms as { price?: number }).price || 0),
      // The CMS price is the one the price card displays ("Starts from ₹X"), so
      // the Offer in the schema states exactly what the visitor already sees.
      // Seed fallbacks stay unpriced in schema.
      price_verified: Number(cms.price_from || (cms as { price?: number }).price || 0) > 0,
      answer_first: String(cms.answer_first || cms.overview || ""),
      highlights: ((cms.highlights as { description: string }[]) || []).map((h) => h.description),
      itinerary: ((cms.itinerary as { day: number; title: string; description: string; stops?: string[]; steps?: { time: string; activity: string }[]; dayDuration?: string; dayActivity?: string }[]) || []).map((d) => ({
        day: d.day,
        title: d.title,
        description: d.description,
        stops: d.stops,
        steps: Array.isArray(d.steps) ? d.steps.map((s) => ({ time: String(s.time || ""), activity: String(s.activity || "") })) : [],
        dayDuration: String(d.dayDuration || ""),
        dayActivity: String(d.dayActivity || ""),
      })),
      // The CMS "Duration breakdown" section. When an editor has filled it in it
      // drives the duration strip outright; when it is empty we fall back to
      // reading places off the itinerary text (see breakdownOf).
      durationbreakdown: ((cms.durationbreakdown as { id?: string; days?: number; place?: string }[]) || [])
        .filter((b) => b && String(b.place || "").trim())
        .map((b, i) => ({ id: String(b.id || `stop-${i}`), days: Number(b.days || 1), place: String(b.place) })),
      inclusions: ((cms.inclusions as { description: string }[]) || []).map((i) => i.description),
      exclusions: ((cms.exclusions as { description: string }[]) || []).map((e) => e.description),
      priceTiers: ((cms.priceTiers as { tier?: string; perNight?: number; total?: number; hotel?: string }[]) || [])
        .filter((t) => t && (t.tier || t.perNight || t.total))
        .map((t) => ({
          tier: String(t.tier || ""),
          perNight: Number(t.perNight || 0),
          total: Number(t.total || 0),
          hotel: String(t.hotel || ""),
        })),
      faq: ((cms.faqs as { question: string; answer: string }[]) || []).map((f) => ({ question: f.question, answer: f.answer })),
      // Social proof, straight from the CMS. Absent stays absent: the rating tile
      // and the testimonial rail both hide themselves rather than substitute a
      // placeholder, so nothing here is shown that a real customer did not give.
      rating: Number(cms.rating) || 0,
      reviews: Number(cms.reviews) || 0,
      testimonials: ((cms.testimonials as { name?: string; description?: string; rating?: string }[]) || [])
        .filter((t) => t && String(t.description || "").trim())
        .map((t) => ({
          name: String(t.name || ""),
          description: String(t.description || ""),
          rating: String(t.rating || ""),
        })),
      heroImage,
      childImages,
      noindex: Boolean(cms.noindex),
      transfer_included: Boolean(cms.isTransferIncluded),
      stay_included: Boolean(cms.isStayIncluded),
      breakfast_included: Boolean(cms.isBreakfastIncluded),
      sightseeing_included: Boolean(cms.isSightseeingIncluded),
      policies: [
        { title: "Refund", description: String(cms.refund || "") },
        { title: "Cancel", description: String(cms.cancel || "") },
        { title: "Confirmation", description: String(cms.confirmation || "") },
        { title: "Payment", description: String(cms.payment || "") },
      ].filter((p) => p.description.trim() !== ""),
      extras: readSpokeExtras(cms),
    };
  }
  // No CMS package item: the code package with its CMS edits (dataset site_packages).
  const seed = (await getDataset(SD_PACKAGES_DATASET)).find((p) => p.slug === slug);
  if (!seed) return null;
  return {
    ...seed,
    title_tag: seed.title,
    meta_description: seed.answer_first,
    // Seed packages carry no CMS breakdown; the itinerary fallback covers them.
    durationbreakdown: [] as { id: string; days: number; place: string }[],
    priceTiers: [] as { tier: string; perNight: number; total: number; hotel: string }[],
    heroImage: FALLBACK_GALLERY[0],
    childImages: FALLBACK_GALLERY.slice(1),
    noindex: false,
    transfer_included: true,
    stay_included: true,
    breakfast_included: true,
    sightseeing_included: true,
    policies: [],
    extras: readSpokeExtras({}),
  };
}

/** The long-form docx/JSON sections stored on the package doc (seed-managed canon). */
type SpokeExtras = {
  decision: { title: string; intro: string; headers: string[]; rows: string[][]; note: string } | null;
  sections: { h2: string; body: string[] }[];
  priceMatrix: { headers: string[]; rows: string[][] } | null;
  whyChoose: { title: string; points: string[] } | null;
  notForYou: { title: string; items: string[] } | null;
  priceNotes: string[];
  finalCta: string;
};

function readSpokeExtras(cms: Record<string, unknown>): SpokeExtras {
  const asStrArr = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x)).filter(Boolean) : []);
  const d = cms.decision as { title?: string; intro?: string; headers?: unknown; rows?: unknown; note?: string } | undefined;
  const decision =
    d && (d.intro || (Array.isArray(d.rows) && d.rows.length))
      ? {
          title: String(d.title || ""),
          intro: String(d.intro || ""),
          headers: asStrArr(d.headers),
          rows: Array.isArray(d.rows) ? d.rows.map((r) => asStrArr(r)) : [],
          note: String(d.note || ""),
        }
      : null;
  const wc = cms.whyChoose as { title?: string; points?: unknown } | undefined;
  const whyChoose = wc && Array.isArray(wc.points) && wc.points.length
    ? { title: String(wc.title || "Why choose Experience My India"), points: asStrArr(wc.points) }
    : null;
  const nf = cms.notForYou as { title?: string; items?: unknown } | undefined;
  const notForYou = nf && Array.isArray(nf.items) && nf.items.length
    ? { title: String(nf.title || "This plan is not for you if"), items: asStrArr(nf.items) }
    : null;
  const sections = (Array.isArray(cms.sections) ? cms.sections : [])
    .map((s) => {
      const sec = s as { h2?: string; body?: unknown };
      return { h2: String(sec.h2 || ""), body: asStrArr(sec.body) };
    })
    .filter((s) => s.h2 && s.body.length);

  const pm = cms.priceMatrix as { headers?: unknown; rows?: unknown } | undefined;
  const priceMatrix =
    pm && Array.isArray(pm.rows) && pm.rows.length
      ? { headers: asStrArr(pm.headers), rows: pm.rows.map((r) => asStrArr(r)) }
      : null;

  return {
    decision,
    sections,
    priceMatrix,
    whyChoose,
    notForYou,
    priceNotes: asStrArr(cms.priceNotes),
    finalCta: String(cms.finalCta || ""),
  };
}

/* Prerenders the code packages; a CMS package item with another slug renders on first visit. */
export async function generateStaticParams() {
  return SEED_PACKAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await resolvePackage(slug);
  if (!pkg) return {};
  return buildMetadata({
    title: pkg.title_tag,
    description: pkg.meta_description,
    path: packagePath(slug),
    noindex: pkg.noindex,
  });
}

export default async function PackageVariantPage({ params }: Params) {
  const { slug } = await params;
  const pkg = await resolvePackage(slug);
  if (!pkg) notFound();
  const [copy, seeds] = await Promise.all([getPageContent(PACKAGE_VARIANT_PAGE), getDataset(SD_PACKAGES_DATASET)]);
  const { labels, flagship } = copy;

  const breakdown = breakdownOf(pkg.durationbreakdown, pkg.itinerary);

  const related = buildRelatedLinks({
    self: packagePath(slug),
    hub: true,
    pillar: { target: "/somnath-dwarka-tour-package/", anchor: "all Somnath Dwarka packages" },
    money: "taxi",
    siblings: seeds.filter((s) => s.slug !== slug)
      .slice(0, 3)
      .map((s) => ({ target: packagePath(s.slug), anchor: s.h1, type: "sibling" as const })),
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Tour packages", path: "/somnath-dwarka-tour-package/" },
    { name: pkg.h1, path: packagePath(slug) },
  ];

  // Same EMI tour-page layout as every other package (PackageDetailTemplate);
  // this route adds its long-form docx sections through the template's slots.
  return (
    <PackageDetailTemplate
      pkg={{ ...pkg, body: "", routePlaces: undefined, location: "Dwarka, Somnath · Gujarat" }}
      path={packagePath(slug)}
      crumbs={crumbs}
      related={related}
      breakdown={breakdown}
      overviewHeading={flagship.overviewHeading}
      assurance={flagship.assurance}
      labels={labels}
      intro={flagship.headTermLine ? <p>{rich(flagship.headTermLine, HeadTermLink)}</p> : null}
      beforeItinerary={
        pkg.extras.decision || pkg.extras.sections.length ? (
          <>
            {pkg.extras.decision ? <DecisionBlock decision={pkg.extras.decision} /> : null}
            <ProseSections sections={pkg.extras.sections} />
          </>
        ) : null
      }
      pricing={
        pkg.extras.priceMatrix ? (
          <PriceMatrixTable matrix={pkg.extras.priceMatrix} />
        ) : pkg.priceTiers?.length ? (
          <section aria-labelledby="price-tiers-h">
            <h2 id="price-tiers-h" className="text-[20px] font-[860] leading-[26px] text-[#1a1a1a] md:text-[22px]">
              {flagship.priceTiersHeading}
            </h2>
            <p className="mt-1 text-[14px] text-[#63687a]">{flagship.priceTiersNote}</p>
            <div className="hide-scrollbar mt-4 overflow-x-auto rounded-xl border border-[#e6e3dc]">
              <table className="w-full min-w-[520px] text-left text-[14px]">
                <thead className="bg-[#f5f3ef] text-[#1a1a1a]">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 font-bold">Tier</th>
                    <th className="px-4 py-3 font-bold">Per person, per night</th>
                    <th className="px-4 py-3 font-bold">Total per person</th>
                    <th className="px-4 py-3 font-bold">Hotels</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e6e3dc]">
                  {pkg.priceTiers.map((t, i) => (
                    <tr key={i} className="align-top">
                      <td className="whitespace-nowrap px-4 py-3 font-bold text-[#1a1a1a]">{t.tier}</td>
                      <td className="px-4 py-3 text-[#3f4451]">{t.perNight ? `₹${t.perNight.toLocaleString("en-IN")}` : "—"}</td>
                      <td className="px-4 py-3 font-bold text-[#1a1a1a]">{t.total ? `₹${t.total.toLocaleString("en-IN")}` : "—"}</td>
                      <td className="px-4 py-3 text-[#3f4451]">{t.hotel || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null
      }
      afterMain={
        <>
          <SpokeContent extras={pkg.extras} />
          {pkg.extras.finalCta ? (
            <div className="mx-auto max-w-[1280px] px-4 pb-4 md:px-6">
              <p className="max-w-[880px] text-[16px] leading-[26px] text-[#3f4451]">{pkg.extras.finalCta}</p>
            </div>
          ) : null}
        </>
      }
      mapPlaces={breakdown.map((b) => b.place)}
      touristType="Pilgrims"
      reviews={(pkg.testimonials ?? []).map((t) => ({
        author: t.name,
        rating: Number(t.rating),
        body: t.description,
      }))}
    />
  );
}
