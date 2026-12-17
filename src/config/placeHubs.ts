/**
 * Places hubs — /{destination}/places/ — and the guide merges behind them.
 *
 * Hub & spoke rule: every place spoke (/{destination}/places/{place}/) has its
 * hub one level up. Four destinations carry place spokes, so four hubs live
 * here. This file is the one source for:
 *
 *  - PLACE_GUIDE_MERGES: a guide that covered the same place as a place spoke.
 *    Its content now renders on the place URL, and /guides/{slug}/ 301s there,
 *    so one URL answers one place (no twin pages splitting the same query).
 *  - each hub's copy, its area groups, its day plan and its FAQ, plus the
 *    listicle guide whose body joins the hub (and 301s to it).
 *
 * Facts here are limited to what the site already states (place blurbs,
 * best time, how to reach, key distances) or plain geography. Tokens in FAQ
 * answers ({best_time}, {how_to_reach}, {count}) are filled from the
 * destination's CMS record, so the hub never contradicts the pillar.
 */

import { structureGuideTarget } from "@/src/config/structure";

export type PlacesHubDestination = "somnath" | "dwarka" | "gir" | "junagadh-girnar";

/** guide slug → the place spoke that now carries its content. */
export const PLACE_GUIDE_MERGES: Record<string, string> = {
  // Somnath
  "triveni-sangam": "/somnath/places/triveni-sangam/",
  "bhalka-tirth": "/somnath/places/bhalka-tirth/",
  "prabhas-patan-museum-somnath": "/somnath/places/prabhas-patan-museum/",
  "ahilyabai-holkar-somnath-temple": "/somnath/places/old-somnath-ahilyabai-temple/",
  "dehotsarg-tirth-somnath": "/somnath/places/dehotsarg-tirth/",
  "somnath-beach": "/somnath/places/somnath-beach/",
  "panch-pandav-gufa-somnath": "/somnath/places/panchpandav-gufa/",
  // Dwarka
  "bet-dwarka": "/dwarka/places/bet-dwarka/",
  "nageshwar-jyotirlinga": "/dwarka/places/nageshwar-jyotirlinga/",
  "rukmini-devi-temple": "/dwarka/places/rukmini-temple/",
  "gomti-ghat": "/dwarka/places/gomti-ghat/",
  "sudama-setu": "/dwarka/places/sudama-setu/",
  "gopi-talav-dwarka": "/dwarka/places/gopi-talav/",
  "shivrajpur-beach": "/dwarka/places/shivrajpur-beach/",
  "dwarka-lighthouse": "/dwarka/places/dwarka-lighthouse/",
  "hanuman-dandi-bet-dwarka": "/dwarka/places/hanuman-dandi/",
  "okha-port-dwarka": "/dwarka/places/okha-port/",
  // Gir
  "kamleshwar-dam-gir": "/gir/places/kamleshwar-dam/",
  "tulsishyam-temple-hot-springs": "/gir/places/tulsishyam/",
  "kankai-mata-temple-gir": "/gir/places/kankai-mata-temple/",
  // Junagadh & Girnar
  "damodar-kund-junagadh": "/junagadh-girnar/places/damodar-kund/",
  "mahabat-maqbara-junagadh": "/junagadh-girnar/places/mahabat-maqbara/",
  "ashokan-rock-edicts-junagadh": "/junagadh-girnar/places/ashoka-rock-edict/",
};

/** place spoke path → the guide slug whose content it renders. */
export const PLACE_GUIDE_FOR: Record<string, string> = Object.fromEntries(
  Object.entries(PLACE_GUIDE_MERGES).map(([slug, path]) => [path, slug])
);

export const placesHubPath = (destination: string) => `/${destination}/places/`;

type HubGroup = {
  title: string;
  text: string;
  /** place spoke slugs, in visiting order */
  places: string[];
  /** places without a spoke yet, covered by a guide */
  guides?: { slug: string; name: string; blurb: string }[];
};

type DayPlan = { title: string; text: string; places: string[] };

export type PlacesHubConfig = {
  destination: string;
  /** display name in titles and crumbs */
  name: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  h1Soft: string;
  /** answer-first paragraph, 40–60 words */
  intro: string;
  groups: HubGroup[];
  days: DayPlan[];
  /** listicle guide whose body joins the hub and 301s to it */
  listicleGuide?: string;
  moreGuides: { slug: string; anchor: string }[];
  faq: { question: string; answer: string }[];
  /** the money page this hub funnels into */
  money: { target: string; anchor: string };
};

export const PLACES_HUBS: Record<PlacesHubDestination, PlacesHubConfig> = {
  dwarka: {
    destination: "dwarka",
    name: "Dwarka",
    metaTitle: "Places to Visit in Dwarka: Temples, Beaches & Bet Dwarka",
    metaDescription:
      "{count} places to visit in Dwarka: Dwarkadhish Temple, Gomti Ghat, Nageshwar, Bet Dwarka, Shivrajpur Beach and more, grouped by area with a two-day route.",
    eyebrow: "Dwarka sightseeing",
    h1: "Places to visit in Dwarka",
    h1Soft: "temples, ghats, beaches and Bet Dwarka",
    intro:
      "Dwarka's sights fall into three clusters. The temple town holds the Dwarkadhish Temple, Gomti Ghat, Sudama Setu, the lighthouse and ISKCON, with Rukmini Temple a short drive out. North on the Okha road lie Nageshwar Jyotirlinga, Gopi Talav and Shivrajpur Beach, and from Okha, Sudarshan Setu crosses to Bet Dwarka.",
    groups: [
      {
        title: "In and around the temple town",
        text: "Within Dwarka town, except Rukmini Temple, a short drive outside it.",
        places: ["dwarkadhish-temple", "gomti-ghat", "sudama-setu", "rukmini-temple", "dwarka-lighthouse", "iskcon-dwarka"],
      },
      {
        title: "On the road to Okha",
        text: "North of town on the Dwarka–Okha road, usually covered in one drive.",
        places: ["nageshwar-jyotirlinga", "gopi-talav", "shivrajpur-beach", "okha-port", "sudarshan-setu"],
      },
      {
        title: "Bet Dwarka island",
        text: "Reached from Okha across Sudarshan Setu or by ferry from the jetty.",
        places: ["bet-dwarka", "hanuman-dandi"],
      },
    ],
    days: [
      {
        title: "Day 1 · The temple town",
        text: "Darshan first, then the ghat and the bridge beside the temple, Rukmini Temple, and the lighthouse for sunset.",
        places: ["dwarkadhish-temple", "gomti-ghat", "sudama-setu", "rukmini-temple", "dwarka-lighthouse"],
      },
      {
        title: "Day 2 · North to Bet Dwarka",
        text: "Nageshwar and Gopi Talav on the way up, the island from Okha, and Shivrajpur Beach on the drive back.",
        places: ["nageshwar-jyotirlinga", "gopi-talav", "okha-port", "bet-dwarka", "hanuman-dandi", "shivrajpur-beach"],
      },
    ],
    listicleGuide: "best-places-to-visit-in-dwarka",
    moreGuides: [
      { slug: "places-to-visit-in-dwarka-in-one-day", anchor: "Dwarka in one day" },
      { slug: "things-to-do-in-dwarka", anchor: "Things to do in Dwarka" },
      { slug: "hidden-places-to-visit-in-dwarka", anchor: "Hidden places in Dwarka" },
      { slug: "places-to-visit-in-bet-dwarka", anchor: "Places to visit in Bet Dwarka" },
      { slug: "things-to-do-in-bet-dwarka", anchor: "Things to do in Bet Dwarka" },
      { slug: "places-to-visit-near-dwarka", anchor: "Places to visit near Dwarka" },
      { slug: "gita-mandir-dwarka", anchor: "Gita Mandir, Dwarka" },
      { slug: "rukmini-temple-story-dwarka", anchor: "The Rukmini Temple story" },
    ],
    faq: [
      {
        question: "What are the main places to visit in Dwarka?",
        answer:
          "The Dwarkadhish Temple is the centre of any visit. Most travellers add Gomti Ghat and Sudama Setu beside it, Rukmini Temple, Nageshwar Jyotirlinga on the Okha road and Bet Dwarka island. Shivrajpur Beach and the lighthouse suit a slower day.",
      },
      {
        question: "How many days do I need to see Dwarka?",
        answer:
          "Two days covers it comfortably: one for the temple town and Rukmini Temple, one for Nageshwar, Gopi Talav, Bet Dwarka and Shivrajpur Beach. With a single day, keep to the town temples and Nageshwar.",
      },
      {
        question: "How do I get to Bet Dwarka from Dwarka?",
        answer:
          "Drive north to Okha, about 30 km from Dwarka town, then cross to the island on Sudarshan Setu or by ferry from Okha jetty.",
      },
      {
        question: "Which Dwarka sights are inside the town?",
        answer:
          "The Dwarkadhish Temple, Gomti Ghat, Sudama Setu, the Dwarka lighthouse and ISKCON Dwarka are in the temple town. Rukmini Temple is a short drive outside it.",
      },
      {
        question: "When is the best time to visit Dwarka?",
        answer: "{best_time}",
      },
    ],
    money: { target: "/somnath-dwarka-tour-package/", anchor: "Somnath Dwarka tour packages" },
  },

  somnath: {
    destination: "somnath",
    name: "Somnath",
    metaTitle: "Places to Visit in Somnath: {count} Temples, Ghats & Sights",
    metaDescription:
      "{count} places to visit in Somnath: the jyotirlinga temple, Old Somnath, Triveni Sangam, Bhalka Tirth, Gita Mandir and more, with a one-day order to see them.",
    eyebrow: "Somnath sightseeing",
    h1: "Places to visit in Somnath",
    h1Soft: "temples, tirths and the sea shore",
    intro:
      "Most Somnath sights sit within a few kilometres of the jyotirlinga temple. Beside it are Old Somnath (the Ahilyabai Temple), the beach and the Prabhas Patan Museum. A short ride away, Triveni Sangam, Gita Mandir and Dehotsarg Tirth stand by the rivers, and Bhalka Tirth lies towards Veraval.",
    groups: [
      {
        title: "At the temple complex",
        text: "Beside or within walking distance of the Somnath Temple.",
        places: ["somnath-temple", "old-somnath-ahilyabai-temple", "somnath-beach", "prabhas-patan-museum", "panchpandav-gufa"],
      },
      {
        title: "Triveni Sangam and the river tirths",
        text: "A short ride from the temple, where the rivers meet the sea.",
        places: ["triveni-sangam", "gita-mandir", "dehotsarg-tirth"],
      },
      {
        title: "Towards Veraval",
        text: "On the road between Somnath and Veraval.",
        places: ["bhalka-tirth"],
      },
    ],
    days: [
      {
        title: "One day in Somnath",
        text: "Morning darshan and Old Somnath, the museum, the river tirths and Bhalka Tirth after lunch, then back to the temple for the evening aarti and the shore.",
        places: [
          "somnath-temple",
          "old-somnath-ahilyabai-temple",
          "prabhas-patan-museum",
          "triveni-sangam",
          "gita-mandir",
          "dehotsarg-tirth",
          "bhalka-tirth",
          "somnath-beach",
        ],
      },
    ],
    listicleGuide: "sightseeing-places-in-somnath",
    moreGuides: [
      { slug: "places-to-visit-in-somnath-in-one-day", anchor: "Somnath in one day" },
      { slug: "things-to-do-in-somnath", anchor: "Things to do in Somnath" },
      { slug: "hidden-places-to-visit-in-somnath", anchor: "Hidden places in Somnath" },
      { slug: "veraval-places-to-visit", anchor: "Places to visit in Veraval" },
      { slug: "places-to-visit-near-somnath-and-diu", anchor: "Places near Somnath and Diu" },
    ],
    faq: [
      {
        question: "What are the main places to visit in Somnath?",
        answer:
          "The Somnath jyotirlinga temple comes first, with Old Somnath (the Ahilyabai Temple) beside it. Triveni Sangam, Gita Mandir, Dehotsarg Tirth and Bhalka Tirth complete the pilgrim circuit, and the beach and the Prabhas Patan Museum fill the rest of the day.",
      },
      {
        question: "Can I see all of Somnath in one day?",
        answer:
          "Yes. The {count} places on this page fit into one unhurried day: darshan in the morning, the river tirths and Bhalka Tirth after lunch, and the temple again for the evening aarti.",
      },
      {
        question: "Which Somnath sights are linked to Lord Krishna?",
        answer:
          "In tradition, Bhalka Tirth is where Krishna was struck by the hunter's arrow and Dehotsarg Tirth marks his final departure. Gita Mandir nearby carries verses of the Bhagavad Gita.",
      },
      {
        question: "How do I reach Somnath?",
        answer: "{how_to_reach}",
      },
      {
        question: "When is the best time to visit Somnath?",
        answer: "{best_time}",
      },
    ],
    money: { target: "/somnath-dwarka-tour-package/", anchor: "Somnath Dwarka tour packages" },
  },

  gir: {
    destination: "gir",
    name: "Gir",
    metaTitle: "Places to Visit in Gir: Temples, Dams & Hot Springs",
    metaDescription:
      "Places to visit in Gir beyond the lion safari: Kamleshwar Dam, Tulsishyam's temple and hot springs, Kankai Mata Temple and the Devalia zone, with travel tips.",
    eyebrow: "Gir sightseeing",
    h1: "Places to visit in Gir",
    h1Soft: "beyond the lion safari",
    intro:
      "Gir is best known for the lion safari from Sasan, but the sanctuary holds places worth the detour: Kamleshwar Dam, the reservoir known for marsh crocodiles; Tulsishyam, with its Krishna temple and hot springs on the forest's edge; and Kankai Mata Temple, a shrine reached on a forest road.",
    groups: [
      {
        title: "Inside and around the sanctuary",
        text: "Sights within Gir or on its edge, reached by road from Sasan.",
        places: ["kamleshwar-dam", "tulsishyam", "kankai-mata-temple"],
        guides: [
          {
            slug: "gir-interpretation-zone",
            name: "Gir Interpretation Zone (Devalia)",
            blurb: "The fenced safari zone near Sasan, a shorter way to see Gir's wildlife.",
          },
          {
            slug: "banej-mahadev-gir-timings",
            name: "Banej Mahadev",
            blurb: "A Shiva shrine inside the forest, visited with a permit.",
          },
          {
            slug: "gir-jungle-trail",
            name: "Gir Jungle Trail",
            blurb: "The core lion safari through the sanctuary's forest routes.",
          },
        ],
      },
    ],
    days: [
      {
        title: "A night at Sasan",
        text: "A morning safari, then one of the nearby sights in the afternoon. A second night leaves time for Tulsishyam or Kankai Mata.",
        places: ["kamleshwar-dam", "tulsishyam", "kankai-mata-temple"],
      },
    ],
    listicleGuide: "places-to-visit-in-gir-national-park",
    moreGuides: [
      { slug: "places-to-visit-near-gir", anchor: "Places to visit near Gir" },
      { slug: "gir-safari-zones", anchor: "Gir safari zones explained" },
      { slug: "gir-national-park-timings", anchor: "Gir National Park timings" },
      { slug: "how-to-plan-gir-tour", anchor: "How to plan a Gir tour" },
      { slug: "best-safari-zone-in-gir-for-lion-sighting", anchor: "Best zone for lion sightings" },
    ],
    faq: [
      {
        question: "What are the best places to visit in Gir apart from the safari?",
        answer:
          "Kamleshwar Dam, Tulsishyam's temple and hot springs, and Kankai Mata Temple are the main sights inside or on the edge of the sanctuary. The Devalia interpretation zone near Sasan is a shorter, fenced safari option.",
      },
      {
        question: "When can I visit Gir?",
        answer: "{best_time}",
      },
      {
        question: "How do I reach Sasan Gir?",
        answer: "{how_to_reach}",
      },
      {
        question: "Can Gir be combined with Somnath and Dwarka?",
        answer:
          "Yes. Somnath is the shortest road hop to Sasan Gir, so most travellers add a night at Sasan to a Somnath and Dwarka trip for the safari.",
      },
    ],
    money: { target: "/somnath-dwarka-gir-tour-package/", anchor: "Somnath Dwarka Gir tour packages" },
  },

  "junagadh-girnar": {
    destination: "junagadh-girnar",
    name: "Junagadh & Girnar",
    metaTitle: "Places to Visit in Junagadh & Girnar: Forts, Tombs, Temples",
    metaDescription:
      "Places to visit in Junagadh and Girnar: Uparkot Fort, Mahabat Maqbara, the Ashoka rock edict, Damodar Kund and the Girnar temples, grouped for a two-day visit.",
    eyebrow: "Junagadh sightseeing",
    h1: "Places to visit in Junagadh",
    h1Soft: "and the Girnar foothills",
    intro:
      "Junagadh rewards two days. The old town holds Mahabat Maqbara, Uparkot Fort with its Buddhist caves, and the Darbar Hall Museum. On the road to Girnar stands the Ashoka rock edict, and at the foot of the mountain lies Damodar Kund, where pilgrims bathe before the climb to the summit temples.",
    groups: [
      {
        title: "In Junagadh town",
        text: "The old town's monuments and museums.",
        places: ["mahabat-maqbara"],
        guides: [
          { slug: "uparkot-fort-junagadh", name: "Uparkot Fort", blurb: "The ancient fort above Junagadh's old town." },
          {
            slug: "buddhist-caves-uparkot-junagadh",
            name: "Buddhist Caves of Uparkot",
            blurb: "Rock-cut caves within and near the Uparkot fort walls.",
          },
          { slug: "darbar-hall-museum-junagadh", name: "Darbar Hall Museum", blurb: "The Nawabs' durbar hall, now a museum of royal collections." },
          { slug: "sakkarbaug-zoo-junagadh", name: "Sakkarbaug Zoo", blurb: "Junagadh's zoo, known for its Asiatic lions." },
          { slug: "willingdon-dam-junagadh", name: "Willingdon Dam", blurb: "A reservoir close to the town; the guide covers season and timings." },
        ],
      },
      {
        title: "Towards Girnar",
        text: "On the Girnar road and at the foot of the climb.",
        places: ["ashoka-rock-edict", "damodar-kund"],
        guides: [
          { slug: "girnar-ropeway", name: "Girnar Ropeway", blurb: "The cable car up the lower part of the mountain." },
          { slug: "girnar-jain-temples", name: "Girnar Jain Temples", blurb: "The Neminath tirth and the Jain temples near the summit." },
          { slug: "dattatreya-temple-girnar", name: "Dattatreya Temple", blurb: "The Dattatreya shrine on one of Girnar's upper peaks." },
        ],
      },
    ],
    days: [
      {
        title: "Day 1 · The old town",
        text: "Uparkot Fort and its caves in the morning, then Mahabat Maqbara and the Darbar Hall Museum.",
        places: ["mahabat-maqbara"],
      },
      {
        title: "Day 2 · Girnar",
        text: "The Ashoka rock edict on the way out, Damodar Kund at the foot, then the climb or the ropeway.",
        places: ["ashoka-rock-edict", "damodar-kund"],
      },
    ],
    moreGuides: [
      { slug: "junagadh-in-one-day", anchor: "Junagadh in one day" },
      { slug: "places-to-visit-in-girnar", anchor: "Places to visit in Girnar" },
      { slug: "girnar-climb-tips", anchor: "Girnar climb tips" },
      { slug: "girnar-parikrama", anchor: "Girnar parikrama" },
      { slug: "best-time-to-visit-girnar", anchor: "Best time to visit Girnar" },
    ],
    faq: [
      {
        question: "What are the top places to visit in Junagadh?",
        answer:
          "Uparkot Fort, Mahabat Maqbara, the Ashoka rock edict and Girnar head most lists, with Damodar Kund, the Darbar Hall Museum and Sakkarbaug Zoo for a second day.",
      },
      {
        question: "How many days do I need for Junagadh and Girnar?",
        answer:
          "Two days is comfortable: one for the climb or the ropeway, one for Uparkot Fort, the Ashoka edict and the town.",
      },
      {
        question: "How do I reach Junagadh?",
        answer: "{how_to_reach}",
      },
      {
        question: "When is the best time to visit Junagadh and Girnar?",
        answer: "{best_time}",
      },
      {
        question: "Can Junagadh be combined with Somnath and Gir?",
        answer:
          "Yes. Junagadh sits between Gir and Somnath, so many travellers string all three together: a safari at Sasan, the Girnar climb and darshan at Somnath over four to five days.",
      },
    ],
    money: { target: "/somnath-dwarka-gir-tour-package/", anchor: "Somnath Dwarka Gir tour packages" },
  },
};

/** guide slug → hub path, for listicles whose body now lives on a hub. */
export const LISTICLE_GUIDE_MERGES: Record<string, string> = Object.fromEntries(
  Object.values(PLACES_HUBS)
    .filter((h) => h.listicleGuide)
    .map((h) => [h.listicleGuide as string, placesHubPath(h.destination)])
);

/**
 * Where a merged or retired guide now lives, or null when the guide stands on
 * its own: a place spoke, a places hub, or a silo spoke (src/config/structure.ts).
 */
export function guideMergeTarget(slug: string): string | null {
  return PLACE_GUIDE_MERGES[slug] ?? LISTICLE_GUIDE_MERGES[slug] ?? structureGuideTarget(slug);
}

export const isPlacesHubDestination = (d: string): d is PlacesHubDestination => d in PLACES_HUBS;

/**
 * A plain hub for a destination that gains place spokes before it gets copy of
 * its own here, so a new place spoke never sits without its hub. Built only
 * from the names already on the site; add the destination to PLACES_HUBS to
 * give it real copy.
 */
export function genericPlacesHub(destination: string, name: string, places: { slug: string; name: string }[]): PlacesHubConfig {
  const names = places.map((p) => p.name);
  const lead = names.length > 3 ? `${names.slice(0, 3).join(", ")} and more` : names.join(", ");
  return {
    destination,
    name,
    metaTitle: `Places to Visit in ${name}: {count} Sights to See`,
    metaDescription: `{count} places to visit in ${name}: ${lead}, with the best time to go, how to reach and key distances.`,
    eyebrow: `${name} sightseeing`,
    h1: `Places to visit in ${name}`,
    h1Soft: "",
    intro: `The places worth seeing in ${name}, each with its own page: ${names.join(", ")}.`,
    groups: [{ title: `All places in ${name}`, text: "", places: places.map((p) => p.slug) }],
    days: [],
    moreGuides: [],
    faq: [
      { question: `When is the best time to visit ${name}?`, answer: "{best_time}" },
      { question: `How do I reach ${name}?`, answer: "{how_to_reach}" },
    ],
    money: { target: "/somnath-dwarka-tour-package/", anchor: "Somnath Dwarka tour packages" },
  };
}
