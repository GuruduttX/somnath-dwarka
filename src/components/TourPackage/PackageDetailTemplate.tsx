import Link from "next/link";
import PageShell from "@/src/components/shared/PageShell";
import Faq from "@/src/components/shared/Faq";
import RelatedLinks, { linkImage, type RelatedLink } from "@/src/components/shared/RelatedLinks";
import JsonLd from "@/src/components/seo/JsonLd";
import { Check, Clock, MapPin, Route, ShieldCheck, Utensils, X, Car, BadgeCheck } from "lucide-react";
import { touristTripSchema, webPageSchema, type Crumb } from "@/src/lib/seo";
import PackageTestimonials from "@/src/components/TourPackage/PackageTestimonials";
import ItineraryRouteMap from "@/src/components/TourPackage/ItineraryRouteMap";
import { PACKAGE_DETAIL_LABELS, type PackageDetailLabels, type RatingTile } from "@/src/components/TourPackage/copy";
import Container from "@/src/components/emi/Container";
import Gallery from "@/src/components/emi/Gallery";
import BookingCard from "@/src/components/emi/BookingCard";
import LabelRow from "@/src/components/emi/LabelRow";
import ItineraryTimeline from "@/src/components/emi/ItineraryTimeline";
import WhyBook from "@/src/components/emi/WhyBook";
import { OPERATOR } from "@/src/config/site";
import TourPlaceLinks from "@/src/components/TourPackage/TourPlaceLinks";

export type PackageImage = { image: string; alt: string };

/**
 * One package variant, normalised from whichever source owns it — a CMS
 * package doc, a hub-spoke doc or a seed entry. Empty arrays hide their
 * section, so a half-filled CMS record still renders a coherent page instead
 * of an empty heading.
 */
export type PackageDetail = {
  slug: string;
  h1: string;
  duration: string;
  price_from: number;
  /** A price renders in schema only once an editor has verified it. */
  price_verified: boolean;
  answer_first: string;
  meta_description: string;
  highlights: string[];
  itinerary: { day: number; title: string; description: string; stops?: string[]; steps?: { time: string; activity: string }[] }[];
  inclusions: string[];
  exclusions: string[];
  faq: { question: string; answer: string }[];
  heroImage?: PackageImage | null;
  childImages?: PackageImage[];
  transfer_included: boolean;
  stay_included: boolean;
  breakfast_included: boolean;
  sightseeing_included: boolean;
  policies: { title: string; description: string }[];
  /** Free prose from the CMS `body` field, rendered as paragraphs. */
  body?: string;
  /** Where the trip goes, for packages with no day-wise itinerary yet. */
  routePlaces?: string[];
  /** The line under the H1, e.g. "Kutch, Gujarat". */
  location?: string;
};

/** "3 Nights / 4 Days" → "P4D"; falls back to the length of the day-wise plan. */
function isoDuration(pkg: PackageDetail) {
  const days = Number(pkg.duration?.match(/(\d+)\s*days?/i)?.[1]) || pkg.itinerary.length;
  return days ? `P${days}D` : undefined;
}

/** What the price includes, from the package flags, as one short line. */
function includedSummary(pkg: PackageDetail) {
  const parts = [
    pkg.transfer_included && "private car and driver",
    pkg.stay_included && "hotels",
    pkg.breakfast_included && "breakfast",
    pkg.sightseeing_included && "sightseeing",
  ].filter(Boolean) as string[];
  if (!parts.length) return "";
  const s = parts.join(", ");
  return s[0].toUpperCase() + s.slice(1);
}

/** Nights per stop from the duration breakdown, e.g. [{place: "Dwarka", nights: 2, from: 1}]. */
function stays(breakdown: { days: number; place: string }[]) {
  let day = 1;
  return breakdown
    .filter((b) => b.days > 0)
    .map((b) => {
      const from = day;
      day += b.days;
      return { place: b.place, nights: b.days, from, to: day - 1 };
    });
}

/**
 * The package-detail page in the Experience My India tour-page pattern:
 * title and meta line, a photo grid, the answer-first summary, an "About this
 * tour" fact grid, a numbered itinerary, then label | content rows
 * (highlights, description, where you stay, includes, price, policies), with
 * a sticky price and enquiry card on the right.
 *
 * Shared by every hub that sells variants — the Somnath–Dwarka core route,
 * the Gir triangle, the Gujarat umbrella and the destination hubs — so a card
 * anywhere on the site opens the same page.
 */
export default function PackageDetailTemplate({
  pkg,
  path,
  crumbs,
  related,
  breakdown,
  overviewHeading,
  assurance,
  labels = PACKAGE_DETAIL_LABELS,
  ratings,
  intro,
  beforeItinerary,
  pricing,
  afterMain,
  reviews,
  touristType,
  mapPlaces,
}: {
  pkg: PackageDetail;
  path: string;
  crumbs: Crumb[];
  related: RelatedLink[];
  /** Stops for the duration strip, derived by the caller from its own geography. */
  breakdown: { id: string; days: number; place: string }[];
  overviewHeading: string;
  /** What this hub promises to handle (shown in "About this tour"). */
  assurance: string;
  /** Section headings and price labels (the variant pages' CMS copy); code defaults when omitted. */
  labels?: PackageDetailLabels;
  /** Kept for existing callers; the EMI page shows "Why book with us" instead of stat tiles. */
  ratings?: RatingTile[];
  /** Extra line under the summary (e.g. the in-body link up to the head-term page). */
  intro?: React.ReactNode;
  /** Long-form blocks shown before the itinerary (decision table, prose sections). */
  beforeItinerary?: React.ReactNode;
  /** A full price table, shown after the itinerary. */
  pricing?: React.ReactNode;
  /** Blocks after the route map (why choose us, who it is not for, price notes). */
  afterMain?: React.ReactNode;
  /** Rated guest reviews for the TouristTrip schema. */
  reviews?: { author: string; rating: number; body: string }[];
  touristType?: string;
  /** Places for the route map when the package has no routePlaces of its own. */
  mapPlaces?: string[];
}) {
  void ratings;
  const paragraphs = (pkg.body ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const images = [pkg.heroImage, ...(pkg.childImages ?? [])]
    .filter((i): i is PackageImage => Boolean(i?.image))
    .map((i) => ({ src: i.image, alt: i.alt || pkg.h1 }));
  // A package with no photos yet still opens on a real photo of its region.
  if (!images.length) images.push({ src: linkImage(path), alt: pkg.h1 });
  const route = breakdown.map((b) => b.place).filter((p, i, a) => p && a.indexOf(p) === i);
  const routeLine = route.length ? route.join(" → ") : (pkg.routePlaces ?? []).join(" → ");
  const included = includedSummary(pkg);
  const stayList = stays(breakdown);
  const parent = crumbs.length > 1 ? crumbs[crumbs.length - 2] : null;

  const facts = [
    { Icon: Clock, label: "Duration", value: pkg.duration },
    routeLine ? { Icon: Route, label: "Route", value: routeLine } : null,
    included ? { Icon: Utensils, label: "Included", value: included } : null,
    { Icon: Car, label: "Travel style", value: "Private tour, your group only" },
    assurance ? { Icon: ShieldCheck, label: "We handle", value: assurance } : null,
  ].filter((f) => f && f.value) as { Icon: typeof Clock; label: string; value: string }[];

  return (
    <PageShell crumbs={crumbs}>
      <Container className="pt-3">
        {/* Title + meta line */}
        <h1 className="text-[26px] font-[860] leading-[32px] tracking-[-0.01em] text-[#1a2b49] md:text-[32px] md:leading-[40px]">
          {pkg.h1}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-[#63687a]">
          <span className="rounded-md bg-[#1a2b49] px-2 py-0.5 text-[12px] font-bold text-white">Private tour</span>
          <span aria-hidden="true">•</span>
          <span>Tour package</span>
          {pkg.location ? (
            <>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" /> {pkg.location}</span>
            </>
          ) : null}
        </div>

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px] lg:gap-10">
          {/* Main column */}
          <div className="min-w-0">
            <Gallery images={images} />

            {pkg.answer_first ? (
              <p className="mt-5 text-[16px] leading-[26px] text-[#1a1a1a]">{pkg.answer_first}</p>
            ) : null}
            {intro ? <div className="mt-2 text-[14px] leading-[22px] text-[#3f4451]">{intro}</div> : null}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-[#e6e3dc] py-3 text-[13px] text-[#63687a]">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck size={16} className="text-[#ff5b00]" aria-hidden="true" />
                <span className="font-bold text-[#1a1a1a]">Local operator</span> · Run by {OPERATOR.parent} · GSTIN {OPERATOR.gstin}
              </span>
              {parent ? (
                <Link href={parent.path} className="font-bold text-[#1a1a1a] underline underline-offset-4">
                  More in {parent.name}
                </Link>
              ) : null}
            </div>

            {/* About this tour */}
            <section aria-labelledby="about-tour-h" className="pt-7">
              <h2 id="about-tour-h" className="text-[20px] font-[860] leading-[26px] text-[#1a1a1a] md:text-[22px]">
                {overviewHeading || "About this tour"}
              </h2>
              <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {facts.map(({ Icon, label, value }) => (
                  <div key={label} className="flex gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ef] text-[#1a1a1a]">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[15px] font-bold text-[#1a1a1a]">{label}</dt>
                      <dd className="text-[14px] leading-[20px] text-[#63687a]">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            {beforeItinerary ? <div className="space-y-8 pt-9">{beforeItinerary}</div> : null}

            {/* Itinerary */}
            {pkg.itinerary?.length ? (
              <section id="itinerary" aria-labelledby="itinerary-h" className="scroll-mt-24 pt-9">
                <h2 id="itinerary-h" className="mb-5 text-[20px] font-[860] leading-[26px] text-[#1a1a1a] md:text-[22px]">
                  {labels.itineraryHeading}
                </h2>
                <ItineraryTimeline days={pkg.itinerary} />
                <p className="mt-5 text-[13px] text-[#63687a]">For reference only. The final plan is confirmed in your written quote.</p>
              </section>
            ) : null}

            {pricing ? <div className="pt-9">{pricing}</div> : null}

            {/* Label | content rows */}
            <div className="mt-9 border-b border-[#e6e3dc]">
              {pkg.highlights?.length ? (
                <LabelRow label={labels.highlightsHeading}>
                  <ul className="list-disc space-y-1.5 pl-5 marker:text-[#1a1a1a]">
                    {pkg.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </LabelRow>
              ) : null}

              {paragraphs.length ? (
                <LabelRow label="Full description">
                  <div className="space-y-3">
                    {paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </LabelRow>
              ) : null}

              {stayList.length ? (
                <LabelRow label="Where you stay">
                  <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                    {stayList.map((st) => (
                      <li key={st.place + st.from}>
                        <span className="block font-bold text-[#1a1a1a]">{st.place}</span>
                        <span className="text-[13px] text-[#63687a]">
                          {st.nights} {st.nights === 1 ? "night" : "nights"} · {st.from === st.to ? `Day ${st.from}` : `Days ${st.from}–${st.to}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </LabelRow>
              ) : null}

              <TourPlaceLinks
                self={path}
                text={[
                  pkg.h1,
                  ...(pkg.routePlaces ?? []),
                  ...(mapPlaces ?? []),
                  ...breakdown.map((b) => b.place),
                  ...pkg.itinerary.flatMap((d) => [
                    d.title,
                    d.description,
                    ...(d.stops ?? []),
                    ...(d.steps ?? []).map((st) => st.activity),
                  ]),
                ]}
              />

              {pkg.inclusions?.length || pkg.exclusions?.length ? (
                <LabelRow label="Includes" id="inclusions">
                  {pkg.inclusions?.length ? (
                    <ul className="space-y-1.5">
                      {pkg.inclusions.map((x, i) => (
                        <li key={i} className="flex gap-2">
                          <Check size={17} className="mt-[3px] shrink-0 text-[#1f8a4c]" aria-hidden="true" />
                          <span>{x}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {pkg.exclusions?.length ? (
                    <>
                      <p className="mb-1.5 mt-4 font-bold text-[#1a1a1a]">Not included</p>
                      <ul className="space-y-1.5">
                        {pkg.exclusions.map((x, i) => (
                          <li key={i} className="flex gap-2">
                            <X size={17} className="mt-[3px] shrink-0 text-[#c24400]" aria-hidden="true" />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </LabelRow>
              ) : null}

              <LabelRow label="Price">
                <p>
                  {pkg.price_from ? (
                    <>
                      From <strong className="text-[#1a1a1a]">₹{pkg.price_from.toLocaleString("en-IN")}</strong> per person.{" "}
                    </>
                  ) : null}
                  We quote this trip in INR after confirming your dates, hotel category and group size. The written quote names every
                  hotel and inclusion, and nothing is charged until you approve it.
                </p>
              </LabelRow>

              {pkg.policies?.length ? (
                <LabelRow label="Policies">
                  <div className="space-y-3">
                    {pkg.policies.map((p, i) => (
                      <div key={i}>
                        <p className="font-bold text-[#1a1a1a]">{p.title}</p>
                        <p>{p.description}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3">
                    <Link href="/cancellation-refund/" className="font-bold text-[#1a1a1a] underline underline-offset-4">
                      Read the full cancellation policy
                    </Link>
                  </p>
                </LabelRow>
              ) : (
                <LabelRow label="Cancellation policy">
                  <p>
                    No payment is taken until you approve the itinerary.{" "}
                    <Link href="/cancellation-refund/" className="font-bold text-[#1a1a1a] underline underline-offset-4">
                      Read the full cancellation policy
                    </Link>
                  </p>
                </LabelRow>
              )}
            </div>

            <Faq items={pkg.faq} heading={labels.faqHeading} embedded />
          </div>

          {/* Sticky booking card */}
          <aside className="lg:sticky lg:top-[88px] lg:self-start">
            <BookingCard price={pkg.price_from || undefined} context={pkg.h1} />
          </aside>
        </div>
      </Container>

      {/* Day-wise route map */}
      <div className="cv-section mt-10">
        <ItineraryRouteMap
          title={pkg.h1}
          days={pkg.itinerary.map((d) => ({
            day: d.day,
            title: d.title,
            description: d.description,
            stops: d.stops ?? [],
            steps: d.steps ?? [],
          }))}
          fallbackPlaces={breakdown.map((b) => b.place)}
          places={pkg.routePlaces ?? mapPlaces}
        />
      </div>

      {afterMain}

      <div className="cv-section"><PackageTestimonials PackageData={pkg} /></div>
      <Container className="mt-10">
        <WhyBook />
      </Container>
      <div className="cv-section"><RelatedLinks links={related} heading="Explore more with us" /></div>

      {/* WebPage → the package. BreadcrumbList comes from PageShell and
          FAQPage from <Faq>, so neither is repeated here. */}
      <JsonLd
        data={[
          webPageSchema({
            name: pkg.h1,
            description: pkg.meta_description || pkg.answer_first,
            path,
            crumbs,
            primaryImage: pkg.heroImage?.image,
            mainEntityId: `${path}#trip`,
          }),
          touristTripSchema({
            name: pkg.h1,
            description: pkg.meta_description || pkg.answer_first,
            path,
            price: pkg.price_verified ? pkg.price_from : undefined,
            images: images.map((i) => i.src),
            itinerary: pkg.itinerary.length
              ? pkg.itinerary.map((d) => ({ name: `Day ${d.day}: ${d.title}`, description: d.description }))
              : pkg.routePlaces,
            duration: isoDuration(pkg),
            touristType,
            sku: `SDTP-${pkg.slug}`,
            reviews,
          }),
        ]}
      />
    </PageShell>
  );
}
