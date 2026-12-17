/**
 * Site structure fixes: one URL per topic, every guide under a destination.
 *
 * The site grew two content trees side by side — topic spokes inside the
 * destination silos (/somnath/somnath-temple-timings/) and a flat blog
 * (/guides/somnath-temple-timings/) — so the same query had two to five URLs.
 * The silo URL is the one that stays: it sits under its pillar, its hub links
 * it and its breadcrumb names the destination. This file is the one source for:
 *
 *  - SPOKE_GUIDE_MERGES: a guide whose content now renders on the silo spoke
 *    for the same topic; /guides/{slug}/ 301s there.
 *  - GUIDE_REDIRECTS: guides with no page of their own any more (a second twin
 *    of a merged topic, or an old slug), 301 to the page that answers them.
 *  - PATH_REDIRECTS: non-guide twins (two spokes for one topic, or a /plan/
 *    stub of a guide) and their winning URL.
 *  - guideDestination(): which destination pillar a guide belongs to, so its
 *    breadcrumb and its pillar's guide list put it inside the silo.
 *  - moneyLinksFor(): the specific money page(s) a page funnels into, so
 *    package variants and hotel pages get links, not only the hub pages.
 */

/** guide slug → the silo spoke that now carries the guide's content. */
export const SPOKE_GUIDE_MERGES: Record<string, string> = {
  // Somnath
  "somnath-temple-timings": "/somnath/somnath-temple-timings/",
  "somnath-temple-vip-darshan": "/somnath/somnath-darshan/",
  "somnath-sound-and-light-show": "/somnath/somnath-light-and-sound-show/",
  "somnath-temple-dress-code": "/somnath/somnath-temple-dress-code/",
  "somnath-temple-history": "/somnath/somnath-temple-history/",
  "how-to-reach-somnath": "/somnath/how-to-reach-somnath/",
  "best-time-to-visit-somnath": "/somnath/best-time-to-visit-somnath/",
  "somnath-abhishek-puja-booking": "/somnath/somnath-rudrabhishek-pooja-booking/",
  // Dwarka
  "dwarkadhish-temple-aarti-timings": "/dwarka/dwarkadhish-temple-timings/",
  "dwarka-vip-darshan": "/dwarka/dwarkadhish-darshan/",
  "dwarka-history": "/dwarka/dwarkadhish-history/",
  "dwarka-temple-dress-code": "/dwarka/dwarkadhish-temple-dress-code/",
  "how-to-reach-dwarka": "/dwarka/how-to-reach-dwarka/",
  "best-time-to-visit-dwarka": "/dwarka/best-time-to-visit-dwarka/",
  "dwarkadhish-dhwaja-flag-ceremony": "/dwarka/dhwaja-flag-ceremony/",
  // Gir
  "best-time-to-visit-gir": "/gir/best-time-to-visit-gir/",
  "devalia-safari-park": "/gir/devalia-safari-park/",
  "gir-safari-booking-online": "/gir/gir-safari-booking/",
  "gir-safari-ticket-price": "/gir/gir-safari-timings-price/",
  "how-to-reach-gir": "/gir/how-to-reach-gir/",
  // Junagadh & Girnar
  "girnar-ropeway": "/junagadh-girnar/girnar-ropeway/",
  "girnar-steps-count": "/junagadh-girnar/girnar-steps-climb-guide/",
  "girnar-jain-temples": "/junagadh-girnar/jain-temples-girnar/",
  "uparkot-fort-junagadh": "/junagadh-girnar/uparkot-fort/",
  "dattatreya-temple-girnar": "/junagadh-girnar/dattatreya-temple/",
  "girnar-parikrama": "/junagadh-girnar/girnar-lili-parikrama/",
  "bhavnath-fair-mahashivratri": "/junagadh-girnar/bhavnath-mahadev-mela/",
  // Kutch
  "rann-utsav": "/kutch-rann/rann-utsav-tent-city/",
  // Festivals
  "janmashtami-2026-in-dwarka": "/festivals/janmashtami-dwarka/",
  "kartik-purnima-somnath": "/festivals/kartik-purnima-somnath/",
  "madhavpur-fair": "/festivals/madhavpur-ghed-fair/",
  "navratri-gujarat": "/festivals/navratri-garba-gujarat/",
  // Temples
  "virpur-jalaram-temple": "/temples/virpur-jalaram-temple/",
  "chotila-chamunda-temple": "/temples/chotila-chamunda-mata-temple/",
  "nishkalank-mahadev-temple": "/temples/nishkalank-mahadev-temple-koliyak/",
  "sarangpur-hanuman-temple": "/temples/salangpur-hanuman-temple/",
  // Heritage, wildlife and circuit hubs
  "laxmi-vilas-palace": "/heritage-tours-gujarat/vadodara-palaces-laxmi-vilas/",
  "blackbuck-national-park-velavadar": "/wildlife-nature-tours/velavadar-blackbuck-national-park/",
  "gandhi-circuit-gujarat": "/circuits/gandhi-circuit-gujarat/",
};

/** silo spoke path → the guide slug whose content it renders. */
export const SPOKE_GUIDE_FOR: Record<string, string> = Object.fromEntries(
  Object.entries(SPOKE_GUIDE_MERGES).map(([slug, path]) => [path, slug])
);

/**
 * guide slug → where it now answers, for guides without a page of their own.
 * Keys are matched without regard to case: two CMS guides carry capital
 * letters in their slug (places-to-visit-in-Somnath, places-to-visit-in-Dwarka).
 */
export const GUIDE_REDIRECTS: Record<string, string> = {
  // The second (or third) guide on a topic that merged into a spoke.
  "somnath-aarti-timings": "/somnath/somnath-temple-timings/",
  "dwarkadhish-temple-opening-closing-time": "/dwarka/dwarkadhish-temple-timings/",
  "gir-national-park-timings": "/gir/gir-safari-timings-price/",
  "rann-of-kutch-2026-27": "/kutch-rann/rann-utsav-tent-city/",
  "bet-dwarka-guide": "/dwarka/places/bet-dwarka/",
  "places-to-visit-in-bet-dwarka": "/dwarka/places/bet-dwarka/",
  "things-to-do-in-bet-dwarka": "/dwarka/places/bet-dwarka/",
  // Duplicates of the places hubs built in step 2.
  "places-to-visit-in-somnath": "/somnath/places/",
  "places-to-visit-in-dwarka": "/dwarka/places/",
  // A slug linked from guide bodies that never existed.
  "uparkot-fort-entry-fee": "/junagadh-girnar/uparkot-fort/",
};

/** Non-guide twin → the URL that answers the topic. */
export const PATH_REDIRECTS: Record<string, string> = {
  // Two spokes for one topic inside the same silo.
  "/somnath/somnath-aarti-timings/": "/somnath/somnath-temple-timings/",
  "/dwarka/dwarka-aarti-timings/": "/dwarka/dwarkadhish-temple-timings/",
  "/dwarka/dwarkadhish-vip-darshan/": "/dwarka/dwarkadhish-darshan/",
  "/festivals/kartik-purnima-somnath-fair/": "/festivals/kartik-purnima-somnath/",
  // The festival and the destination silo both had a Rann Utsav page.
  "/festivals/kutch-rann-utsav-festival/": "/kutch-rann/rann-utsav-tent-city/",
  // /plan/ stubs of a guide on the same question: the guide stays.
  "/plan/dwarka-to-somnath-distance/": "/guides/dwarka-to-somnath-distance/",
  "/plan/ahmedabad-to-dwarka-distance/": "/guides/ahmedabad-to-dwarka-distance/",
  "/plan/best-time-to-visit-gujarat/": "/guides/best-time-to-visit-gujarat/",
  // Day-plan stubs of the package that sells the same days.
  "/plan/3-day-somnath-dwarka-itinerary/": "/somnath-dwarka-tour-package/3-days-2-nights/",
  "/plan/4-day-somnath-dwarka-itinerary/": "/somnath-dwarka-tour-package/4-days-3-nights/",
};

const GUIDE_REDIRECTS_LC: Record<string, string> = Object.fromEntries(
  Object.entries(GUIDE_REDIRECTS).map(([k, v]) => [k.toLowerCase(), v])
);

/** Where a guide slug now answers, from this file (spoke merge or redirect), or null. */
export function structureGuideTarget(slug: string): string | null {
  return SPOKE_GUIDE_MERGES[slug] ?? GUIDE_REDIRECTS_LC[slug.toLowerCase()] ?? null;
}

/* ------------------------------------------------------------------ *
 * Destination silos for guides
 * ------------------------------------------------------------------ */

/** Destination pillars a guide can sit under, with the name its breadcrumb shows. */
export const GUIDE_PILLARS: Record<string, string> = {
  somnath: "Somnath",
  dwarka: "Dwarka",
  gir: "Gir",
  "junagadh-girnar": "Junagadh & Girnar",
  diu: "Diu",
  porbandar: "Porbandar",
  "kutch-rann": "Kutch & Rann",
  ahmedabad: "Ahmedabad",
  "statue-of-unity": "Statue of Unity",
  modhera: "Modhera",
  palitana: "Palitana",
  ambaji: "Ambaji",
  bhavnagar: "Bhavnagar",
  rajkot: "Rajkot",
  surat: "Surat",
  vadodara: "Vadodara",
  "pavagadh-champaner": "Pavagadh & Champaner",
};

/** First match wins, so the narrower names come before the ones they contain (girnar before gir). */
const PILLAR_RULES: [string, RegExp][] = [
  ["statue-of-unity", /statue-of-unity|kevadia|ekta-/],
  ["junagadh-girnar", /junagadh|girnar|uparkot|bhavnath|damodar|dattatreya|mahabat|willingdon|sakkarbaug|ashokan|darbar-hall|adi-kadi|navghan/],
  ["gir", /(^|-)gir(-|$)|sasan|devalia|lion|leopard|kankai|tulsishyam|banej|kamleshwar/],
  ["diu", /(^|-)diu(-|$)|nagoa|naida|gangeshwar|khukri|chakratirth|ghoghla|jallandhar/],
  ["porbandar", /porbandar|madhavpur|kirti-mandir|harsiddhi|sudama-temple/],
  ["kutch-rann", /kutch|(^|-)rann(-|$)|bhuj|dholavira|mandvi|kalo-dungar|dhordo/],
  ["palitana", /palitana|shatrunjay/],
  ["ambaji", /ambaji/],
  ["pavagadh-champaner", /pavagadh|champaner/],
  ["modhera", /modhera|rani-ki-vav|(^|-)patan(-|$)/],
  ["surat", /surat|dumas/],
  ["dwarka", /dwarka|dwarkadhish|beyt|nageshwar|gomti|okha|shivrajpur|rukmini|panchkui|sudama-setu/],
  ["somnath", /somnath|prabhas|veraval|triveni|bhalka|dehotsarg|chorwad|parshuram|digvijay/],
  ["ahmedabad", /ahmedabad|sabarmati|adalaj|science-city|kankaria/],
  ["vadodara", /vadodara|baroda|laxmi-vilas/],
  ["rajkot", /rajkot|gondal|virpur|khodaldham/],
  ["bhavnagar", /bhavnagar|velavadar|blackbuck|koliyak|bagdana/],
];

const pillarOf = (text: string): string | null => {
  for (const [pillar, re] of PILLAR_RULES) if (re.test(text)) return pillar;
  return null;
};

/**
 * The destination pillar a guide belongs to, read from its slug. A distance
 * guide ("x-to-y-distance") belongs to where the traveller is going (y). A
 * guide about Somnath and Dwarka together stays on the guides index, since
 * neither pillar owns it alone.
 */
export function guideDestination(slug: string): string | null {
  const s = slug.toLowerCase();
  const trip = /^(.+?)-to-(.+?)-(?:distance|by-train|by-road|route)$/.exec(s);
  if (trip) return pillarOf(trip[2]);
  if (/somnath/.test(s) && /dwarka/.test(s)) return null;
  return pillarOf(s);
}

export const isDistanceGuide = (slug: string) => /-to-.+-distance$/.test(slug);

/* ------------------------------------------------------------------ *
 * Money pages a page funnels into
 * ------------------------------------------------------------------ */

export type MoneyLink = { target: string; anchor: string };

const PACKAGES = "/somnath-dwarka-tour-package/";
const GIR_PACKAGES = "/somnath-dwarka-gir-tour-package/";

/** Each destination's own money page, then its hotel page where one exists. */
const DESTINATION_MONEY: Record<string, MoneyLink[]> = {
  somnath: [
    { target: `${PACKAGES}1-day-somnath/`, anchor: "1 day Somnath tour package" },
    { target: "/hotels/hotels-near-somnath-temple/", anchor: "hotels near Somnath temple" },
  ],
  dwarka: [
    { target: `${PACKAGES}1-day-dwarka/`, anchor: "1 day Dwarka tour package" },
    { target: "/hotels/hotels-near-dwarkadhish/", anchor: "hotels near Dwarkadhish temple" },
  ],
  gir: [
    { target: "/gir-tour-package/", anchor: "Gir tour packages" },
    { target: "/hotels/sasan-gir-hotels/", anchor: "Sasan Gir hotels and resorts" },
  ],
  "junagadh-girnar": [{ target: `${PACKAGES}with-junagadh-girnar/`, anchor: "Somnath Dwarka tour with Junagadh & Girnar" }],
  diu: [{ target: "/diu-tour-package/", anchor: "Diu tour packages" }],
  porbandar: [{ target: "/porbandar-tour-package/", anchor: "Porbandar tour packages" }],
  "kutch-rann": [
    { target: "/kutch-tour-package/", anchor: "Kutch tour packages" },
    { target: "/hotels/homestays-in-kutch/", anchor: "homestays in Kutch" },
  ],
  "statue-of-unity": [{ target: "/statue-of-unity-tour-package/", anchor: "Statue of Unity tour packages" }],
  ahmedabad: [{ target: "/ahmedabad-tour-package/", anchor: "Ahmedabad tour packages" }],
  palitana: [{ target: "/palitana-tour-package/", anchor: "Palitana tour packages" }],
  ambaji: [{ target: "/ambaji-tour-package/", anchor: "Ambaji tour packages" }],
};

const SD_DAYS: Record<number, string> = { 2: "2-days-1-night", 3: "3-days-2-nights", 4: "4-days-3-nights", 5: "5-days-4-nights", 6: "6-days-5-nights" };

/**
 * The specific money pages a guide or spoke should link into, most specific
 * first: a stay guide → that destination's hotel page; an n-day plan → the
 * n-day package; otherwise the destination's own package and hotel page.
 */
export function moneyLinksFor(slug: string, destination: string | null): MoneyLink[] {
  const s = slug.toLowerCase();
  const out: MoneyLink[] = [];
  const days = /(?:^|-)([2-6])-days?(?:-|$)/.exec(s);
  if (days && /gir/.test(s) && Number(days[1]) >= 3) {
    out.push({ target: `${GIR_PACKAGES}${days[1]}-days/`, anchor: `${days[1]} day Somnath Dwarka Gir package` });
  } else if (days && /somnath|dwarka/.test(s)) {
    const n = Number(days[1]);
    if (SD_DAYS[n]) out.push({ target: `${PACKAGES}${SD_DAYS[n]}/`, anchor: `${n} days Somnath Dwarka tour package` });
  }
  if (/hotel|stay|dharamshala|resort|guest-house/.test(s)) {
    const hotel = (DESTINATION_MONEY[destination ?? ""] ?? []).find((m) => m.target.startsWith("/hotels/"));
    out.push(hotel ?? { target: "/hotels/", anchor: "hotels in Somnath and Dwarka" });
  }
  if (/somnath/.test(s) && /dwarka/.test(s) && !out.length) {
    out.push({ target: PACKAGES, anchor: "Somnath Dwarka tour packages" });
  }
  out.push(...(DESTINATION_MONEY[destination ?? ""] ?? []));
  const seen = new Set<string>();
  return out.filter((m) => !seen.has(m.target) && seen.add(m.target)).slice(0, 3);
}

/** The money pages a destination pillar lists in its "plan and book" block. */
export const PILLAR_MONEY: Record<string, MoneyLink[]> = {
  somnath: [
    { target: `${PACKAGES}1-day-somnath/`, anchor: "1 day Somnath tour" },
    { target: `${PACKAGES}3-days-2-nights/`, anchor: "3 days Somnath Dwarka package" },
    { target: `${PACKAGES}4-days-3-nights/`, anchor: "4 days Somnath Dwarka package" },
    { target: "/hotels/hotels-near-somnath-temple/", anchor: "Hotels near Somnath temple" },
    { target: "/hotels/somnath-trust-guest-house-booking/", anchor: "Somnath Trust guest house booking" },
    { target: "/somnath-dwarka-taxi-service/somnath-to-dwarka-taxi/", anchor: "Somnath to Dwarka taxi" },
  ],
  dwarka: [
    { target: `${PACKAGES}1-day-dwarka/`, anchor: "1 day Dwarka tour" },
    { target: `${PACKAGES}3-days-2-nights/`, anchor: "3 days Somnath Dwarka package" },
    { target: `${PACKAGES}4-days-3-nights/`, anchor: "4 days Somnath Dwarka package" },
    { target: "/hotels/hotels-near-dwarkadhish/", anchor: "Hotels near Dwarkadhish temple" },
    { target: "/hotels/dwarka-guest-house-dharamshala/", anchor: "Dwarka guest houses and dharamshalas" },
    { target: "/somnath-dwarka-taxi-service/somnath-to-dwarka-taxi/", anchor: "Dwarka to Somnath taxi" },
  ],
  gir: [
    { target: "/gir-tour-package/", anchor: "Gir tour packages" },
    { target: "/gir-tour-package/2-day-safari/", anchor: "2 day Gir safari package" },
    { target: `${GIR_PACKAGES}4-days/`, anchor: "4 days Somnath Dwarka Gir package" },
    { target: "/hotels/sasan-gir-hotels/", anchor: "Sasan Gir hotels and resorts" },
  ],
  "junagadh-girnar": [
    { target: `${PACKAGES}with-junagadh-girnar/`, anchor: "Somnath Dwarka tour with Junagadh & Girnar" },
    { target: `${GIR_PACKAGES}with-junagadh-girnar/`, anchor: "Somnath Dwarka Gir tour with Junagadh" },
  ],
  diu: [
    { target: "/diu-tour-package/", anchor: "Diu tour packages" },
    { target: "/diu-tour-package/with-somnath/", anchor: "Diu tour with Somnath" },
    { target: `${PACKAGES}with-diu/`, anchor: "Somnath Dwarka tour with Diu" },
  ],
  porbandar: [
    { target: "/porbandar-tour-package/", anchor: "Porbandar tour packages" },
    { target: `${PACKAGES}with-porbandar/`, anchor: "Somnath Dwarka tour with Porbandar" },
  ],
  "kutch-rann": [
    { target: "/kutch-tour-package/", anchor: "Kutch tour packages" },
    { target: "/kutch-tour-package/rann-utsav/", anchor: "Rann Utsav package" },
    { target: "/hotels/homestays-in-kutch/", anchor: "Homestays in Kutch" },
  ],
  "statue-of-unity": [
    { target: "/statue-of-unity-tour-package/", anchor: "Statue of Unity tour packages" },
    { target: `${PACKAGES}with-statue-of-unity/`, anchor: "Somnath Dwarka tour with Statue of Unity" },
  ],
  ahmedabad: [
    { target: "/ahmedabad-tour-package/", anchor: "Ahmedabad tour packages" },
    { target: `${PACKAGES}from-ahmedabad/`, anchor: "Somnath Dwarka tour from Ahmedabad" },
  ],
  palitana: [{ target: "/palitana-tour-package/", anchor: "Palitana tour packages" }],
  ambaji: [{ target: "/ambaji-tour-package/", anchor: "Ambaji tour packages" }],
};

/* ── Money-side structure (package hubs and package pages) ─────────────── */

/** The Gujarat umbrella hub every destination package hub sits under (breadcrumb parent). */
export const GUJARAT_HUB = { name: "Gujarat tour packages", path: "/gujarat-tour-packages/" };

/**
 * Destination package hubs (/{slug}/) → the destination pillar they sell.
 * These hang under GUJARAT_HUB in the breadcrumb and carry that destination's
 * planning guides. The Somnath–Dwarka and Gir circuit hubs are the site's core
 * and stay top-level.
 */
export const HUB_DESTINATION: Record<string, string> = {
  "gir-tour-package": "gir",
  "diu-tour-package": "diu",
  "porbandar-tour-package": "porbandar",
  "kutch-tour-package": "kutch-rann",
  "palitana-tour-package": "palitana",
  "ambaji-tour-package": "ambaji",
  "ahmedabad-tour-package": "ahmedabad",
  "statue-of-unity-tour-package": "statue-of-unity",
};

/** Core package hubs → the destinations whose planning guides they carry. */
export const CORE_HUB_DESTINATIONS: Record<string, string[]> = {
  "/somnath-dwarka-tour-package/": ["somnath", "dwarka"],
  "/somnath-dwarka-gir-tour-package/": ["somnath", "dwarka", "gir"],
};

/**
 * The key planning pages of a destination (pillar, places, timings, reach,
 * best time) for the "Plan with our guides" block on package hubs. Pillars not
 * listed fall back to their pillar page plus their first published guides.
 */
export const PLAN_GUIDES_FOR: Record<string, MoneyLink[]> = {
  somnath: [
    { target: "/somnath/", anchor: "Somnath travel guide" },
    { target: "/somnath/places/", anchor: "Places to visit in Somnath" },
    { target: "/somnath/somnath-temple-timings/", anchor: "Somnath temple timings" },
    { target: "/somnath/how-to-reach-somnath/", anchor: "How to reach Somnath" },
    { target: "/somnath/best-time-to-visit-somnath/", anchor: "Best time to visit Somnath" },
  ],
  dwarka: [
    { target: "/dwarka/", anchor: "Dwarka travel guide" },
    { target: "/dwarka/places/", anchor: "Places to visit in Dwarka" },
    { target: "/dwarka/dwarkadhish-temple-timings/", anchor: "Dwarkadhish temple timings" },
    { target: "/dwarka/how-to-reach-dwarka/", anchor: "How to reach Dwarka" },
    { target: "/dwarka/best-time-to-visit-dwarka/", anchor: "Best time to visit Dwarka" },
  ],
  gir: [
    { target: "/gir/", anchor: "Gir travel guide" },
    { target: "/gir/places/", anchor: "Places to visit in Gir" },
    { target: "/gir/gir-safari-booking/", anchor: "Gir safari booking" },
    { target: "/gir/gir-safari-timings-price/", anchor: "Gir safari timings and price" },
    { target: "/gir/best-time-to-visit-gir/", anchor: "Best time to visit Gir" },
  ],
  "junagadh-girnar": [
    { target: "/junagadh-girnar/", anchor: "Junagadh & Girnar travel guide" },
    { target: "/junagadh-girnar/places/", anchor: "Places to visit in Junagadh" },
    { target: "/junagadh-girnar/girnar-ropeway/", anchor: "Girnar ropeway" },
    { target: "/junagadh-girnar/girnar-steps-climb-guide/", anchor: "Girnar steps climb guide" },
  ],
};

/** Where to stay, by stop: the hotel page a package's overnight stop links to. */
export const STAY_HOTELS: Record<string, MoneyLink> = {
  somnath: { target: "/hotels/hotels-in-somnath/", anchor: "Hotels in Somnath" },
  dwarka: { target: "/hotels/hotels-in-dwarka/", anchor: "Hotels in Dwarka" },
  gir: { target: "/hotels/sasan-gir-hotels/", anchor: "Sasan Gir hotels" },
  "kutch-rann": { target: "/hotels/homestays-in-kutch/", anchor: "Homestays in Kutch" },
};

/**
 * Place names a package's text may use for a destination pillar, longest
 * first so "Sasan Gir" wins over "Gir". Matched as whole words.
 */
export const PILLAR_ALIASES: [string, string][] = [
  ["statue of unity", "statue-of-unity"],
  ["sasan gir", "gir"],
  ["junagadh", "junagadh-girnar"],
  ["girnar", "junagadh-girnar"],
  ["porbandar", "porbandar"],
  ["somnath", "somnath"],
  ["dwarka", "dwarka"],
  ["kutch", "kutch-rann"],
  ["palitana", "palitana"],
  ["ambaji", "ambaji"],
  ["diu", "diu"],
  ["gir", "gir"],
];
