import type { Metadata } from "next";
import Navbar from "@/src/utils/Navbar";
import HomeFaqSection from "@/src/components/Home/HomeFaqSection";
import {
  breadcrumbSchema,
  buildMetadata,
  faqSchema,
  itemListSchema,
  touristTripSchema,
  videoObjectSchema,
  webPageSchema,
} from "@/src/lib/seo";
import { BRAND, EXPERIENCE_VIDEO } from "@/src/config/site";
import JsonLd from "@/src/components/seo/JsonLd";
import { getTestimonialReviews } from "@/src/lib/testimonials";
import { getHomeCopy } from "@/src/app/content";
import { getPublishedPackages } from "@/src/lib/content";
import { mapAdminPackagesToTourCards, type TourCardData } from "@/src/utils/TourData";

import { PlanEssentials } from "@/src/components/Home/v6/sections";
import { DataAndResearch, FestivalsTeaser } from "@/src/components/Home/v6/cmsSections";
import HeroCarousel, { type HeroSlide } from "@/src/components/emi/HeroCarousel";
import Container from "@/src/components/emi/Container";
import WhyBook from "@/src/components/emi/WhyBook";
import {
  HomeQuickTiles,
  HubTiles,
  InterestTiles,
  PackageRail,
  PlacesTiles,
} from "@/src/components/Home/emi/HomeDiscovery";
import {
  AtAGlance,
  BestTime,
  CommonConcerns,
  DayWiseItinerary,
  EnquireSection,
  HomeReviews,
  HowToReach,
  Inclusions,
  NamedHotels,
  PriceJustification,
  PricingTiers,
  WhyDifferent,
} from "@/src/components/Home/sop/SopSections";
import ExperienceVideo from "@/src/components/Home/sop/ExperienceVideo";
import { DestinationDirectory, SiteDirectory } from "@/src/components/Home/emi/HomeSiteDirectory";

/**
 * Home page, built to the "Somnath Dwarka Tour Package, Planned by a Local
 * Guide" SOP. The SOP's sections run first, in its scroll order (§1–§16); the
 * site's discovery sections (package explorer, hubs, interests, festivals)
 * follow the FAQ so every hub stays one click from home without interrupting
 * the price → itinerary → enquiry read.
 *
 * Removed from this page because they stated unverified numbers ("4,800+
 * pilgrims", "4.9★", "12+ years", "10,000+") or placeholder testimonials, both
 * of which the SOP forbids: HomeTrustBuildingSection, WhyChooseUs,
 * TestimonialCard, TravelCTA, BookDarshanCTA, FinalCTA. PopularTourPackages was
 * a second copy of the package explorer. The components still exist.
 */
/**
 * Home owns the head term "Somnath Dwarka Tour Package" — it is the only page
 * whose title and H1 are the bare phrase. The /somnath-dwarka-tour-package/
 * listing targets "compare … packages" and every spoke carries its own
 * qualifier (by car, from Ahmedabad, budget…), so the site no longer competes
 * with itself for the money query. The price comes from the home copy's
 * tiers so the title, the price cards and the Offer schema can never disagree.
 *
 * The title and description are CMS-editable (src/app/content.ts, page id
 * "home"); their {{priceFrom}} token is the cheapest tier price.
 */
export async function generateMetadata(): Promise<Metadata> {
  const copy = await getHomeCopy();
  return buildMetadata({ title: copy.meta.title, description: copy.meta.description, path: "/" });
}

/**
 * Refresh hourly, like the pillar. Without this the home page was built once
 * and frozen: a deploy whose build could not reach MongoDB kept an empty
 * package list until the next deploy.
 */
export const revalidate = 3600;

/** Hero slides (EMI home carousel). The first slide's headline is the page H1. */
const HERO_SLIDES: HeroSlide[] = [
  {
    image: "/images/home/HomeHero.webp",
    eyebrow: "Jyotirlinga pilgrimage · Gujarat",
    title: "Somnath Dwarka Tour Package",
    sub: "Private car, named hotels and real help with darshan and aarti timings, planned by a local team.",
    href: "/somnath-dwarka-tour-package/",
    cta: "See packages",
  },
  {
    image: "/images/reach/road.webp",
    eyebrow: "Coast road · about 233 km",
    title: "Dwarka to Somnath by Private Car",
    sub: "Fixed fares, verified drivers and a stop at Porbandar on the way.",
    href: "/somnath-dwarka-taxi-service/",
    cta: "Book a taxi",
  },
  {
    image: "/images/gir/gir-hero.webp",
    eyebrow: "Temples and lions",
    title: "Somnath, Dwarka and Gir Safari",
    sub: "Add a morning jeep safari in Asiatic lion country to the Jyotirlinga route.",
    href: "/somnath-dwarka-gir-tour-package/",
    cta: "Explore Gir tours",
  },
  {
    image: "/images/home/StatueOfUnity.webp",
    eyebrow: "Beyond Saurashtra",
    title: "Gujarat, Designed Around You",
    sub: "Kutch, Statue of Unity, Palitana and heritage circuits, private and tailor-made.",
    href: "/gujarat-tour-packages/",
    cta: "All Gujarat tours",
  },
];

/** Which package hub a card belongs to, from its URL. */
const hubOf = (href: string) => href.split("/").filter(Boolean)[0] ?? "";

/** The next 12 travel months, e.g. "October 2026", for the enquiry form. */
function upcomingMonths(count = 12): string[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() + i, 1).toLocaleString("en-IN", {
      month: "long",
      year: "numeric",
    })
  );
}

export default async function Home() {
  const copy = await getHomeCopy();
  // Guest reviews are a CMS dataset (site_testimonials); the same list feeds <HomeReviews> and the schema.
  const testimonialReviews = await getTestimonialReviews();
  // Packages come from the CMS only — deliberately no static fallback here, so
  // an empty collection renders empty package sections rather than demo data.
  const adminPackages = await getPublishedPackages();
  const packages = mapAdminPackagesToTourCards(adminPackages);
  // Only the fields TourCard and the showcase filters read; the full records
  // (overview, slug, duration…) were serialised into the page for nothing.
  const showcasePackages: TourCardData[] = packages.map((p) => ({
    id: p.id,
    title: p.title,
    location: p.location,
    groupType: p.groupType,
    days: p.days,
    price: p.price,
    inclusions: p.inclusions,
    images: p.images,
    href: p.href,
    badge: p.badge,
    rating: p.rating,
    reviews: p.reviews,
  }));
  const months = upcomingMonths();
  // Core route first (by days), then the Gir and Gujarat circuits.
  const byDays = (a: TourCardData, b: TourCardData) => a.days - b.days;
  const coreCards = showcasePackages.filter((p) => hubOf(p.href) === "somnath-dwarka-tour-package").sort(byDays).slice(0, 12);
  const wideCards = showcasePackages.filter((p) => hubOf(p.href) !== "somnath-dwarka-tour-package").slice(0, 12);
  const packageCounts: Record<string, number> = {};
  for (const p of showcasePackages) packageCounts[hubOf(p.href)] = (packageCounts[hubOf(p.href)] ?? 0) + 1;

  return (
    <>
      {/* No manual <link rel="preload"> for the hero: React emits one in <head>
          from the fetchPriority="high" <img srcSet> in HomeHero. A second,
          hand-written preload landed after the scripts and made Lighthouse
          model the LCP request as late (load delay 50 ms → 690 ms). */}
      <Navbar />
      <main id="main-content" className="home-sections">
        {/* EMI home pattern: hero carousel, hub tiles, answer-first intro, then
            rails of packages and photo tiles, every hub one click from home. */}
        <Container className="pt-4 md:pt-6">
          <HeroCarousel slides={HERO_SLIDES} h1={copy.hero.h1} />
        </Container>
        <HomeQuickTiles />

        <PackageRail
          title="Somnath Dwarka tour packages"
          subtitle="Private trips by duration, starting city and traveller type, priced per person."
          href="/somnath-dwarka-tour-package/"
          linkLabel="All packages"
          packages={coreCards}
        />
        <HubTiles packageCounts={packageCounts} />
        <PackageRail
          title="Somnath Dwarka Gir and Gujarat tours"
          subtitle="Add a lion safari, Diu's beaches or the whole state to the Jyotirlinga route."
          href="/somnath-dwarka-gir-tour-package/"
          linkLabel="All Gir tours"
          packages={wideCards}
        />
        <PlacesTiles />
        <InterestTiles />
        {/* Every destination pillar, so each one is reachable from home. */}
        <DestinationDirectory />

        {/* The head-term offer in full: price, itinerary, hotels, inclusions. */}
        <div className="mt-6">
          <div className="cv-section"><AtAGlance /></div>
          <div className="cv-section"><WhyDifferent /></div>
          <div className="cv-section"><PriceJustification /></div>
          <div className="cv-section"><PricingTiers /></div>
          <div className="cv-section"><DayWiseItinerary /></div>
          <div className="cv-section"><NamedHotels /></div>
          <div className="cv-section"><Inclusions /></div>
          <div className="cv-section"><HowToReach /></div>
          <div className="cv-section"><BestTime /></div>
          <div className="cv-section"><CommonConcerns /></div>
        </div>

        <div className="cv-section"><FestivalsTeaser /></div>
        <div className="cv-section"><PlanEssentials /></div>

        {/* §14 Enquiry form — anchored in the page, never a popup. */}
        <EnquireSection months={months} />

        {/* Guest reviews — the same list feeds the Review schema below. */}
        <div className="cv-section"><HomeReviews /></div>
        <ExperienceVideo />

        <Container className="mt-12">
          <WhyBook />
        </Container>
        <div className="cv-section"><DataAndResearch /></div>

        {/* §16 FAQ — last section on the page. */}
        {/* Every other top-level page: home links the whole site within a few clicks. */}
        <div className="cv-section"><SiteDirectory /></div>
        <div className="cv-section"><HomeFaqSection faqs={copy.faqs} /></div>
      </main>

      {/* One connected graph: WebPage → breadcrumb, the package (Product +
          TouristTrip, priced per tier, rated from the guest reviews shown in
          <HomeReviews>) → FAQ, plus the package carousel and, when real data
          exists, the video. Organization/WebSite/TravelAgency come from the
          layout. Home has no PageShell, so its BreadcrumbList is emitted here. */}
      <JsonLd
        data={[
          webPageSchema({
            name: copy.meta.title,
            description: copy.hero.lead,
            path: "/",
            speakable: true,
            primaryImage: BRAND.ogImage,
            mainEntityId: "/#trip",
            crumbs: [{ name: "Home", path: "/" }],
          }),
          breadcrumbSchema([{ name: "Home", path: "/" }]),
          touristTripSchema({
            id: "/#trip",
            name: "Somnath Dwarka Tour Package (2 Nights 3 Days)",
            description: `${copy.hero.lead} ${copy.hero.priceLine} ${copy.hero.priceTail}`,
            path: "/",
            tiers: copy.tiers.map((t) => ({ name: t.name, price: t.price, description: t.hotels })),
            images: [BRAND.ogImage, "/images/home/DwarikaLongImage.webp", "/images/home/SomnathLongImage.webp"],
            itinerary: copy.routeStops,
            duration: `P${copy.itinerary.length}D`,
            touristType: ["Pilgrims", "Families", "Senior citizens"],
            sku: "SDTP-2N3D",
            reviews: testimonialReviews.slice(0, 9),
          }),
          faqSchema(copy.faqs),
          itemListSchema({
            name: "Somnath Dwarka tour packages",
            path: "/",
            key: "packages",
            items: packages.map((p) => ({ name: p.title, path: p.href, image: p.images[0] })),
          }),
          EXPERIENCE_VIDEO
            ? videoObjectSchema({
                name: EXPERIENCE_VIDEO.title,
                description: EXPERIENCE_VIDEO.description,
                uploadDate: EXPERIENCE_VIDEO.uploadDate,
                youtubeId: EXPERIENCE_VIDEO.youtubeId,
                duration: EXPERIENCE_VIDEO.duration,
                transcript: EXPERIENCE_VIDEO.transcript,
                path: "/",
              })
            : null,
        ]}
      />
    </>
  );
}
