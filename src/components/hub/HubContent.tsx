import Link from "next/link";
import {
  Route,
  Clock,
  CalendarClock,
  Wallet,
  Sparkles,
  ShieldAlert,
  Info,
  Car,
  ArrowRight,
  Check,
  AlertTriangle,
  Camera,
  Plane,
  TrainFront,
  Sun,
  Accessibility,
  Shirt,
} from "lucide-react";
import { s, list } from "@/src/lib/cms";
import { packagePath } from "@/src/lib/content";
import type {
  DurationRow,
  StartCityRow,
  ConstraintRow,
  ItineraryDay,
  PriceTierRow,
  VehicleRow,
  PointBlock,
  NoteRow,
} from "@/src/models/hubModel";
import { getDatasetItem } from "@/src/lib/datasets/store";
import { PACKAGE_HUB_SECTIONS_DATASET } from "@/src/lib/cms-groups/destinations";
import { HUB_SECTION_LABEL_DEFAULTS } from "./content";

type Doc = Record<string, unknown>;

/**
 * Renders the money-circuit hub's long-form sales content from the CMS doc.
 * Every block is admin-editable (hubModel + contentSchemas) and hides when its
 * field is empty, so nothing here is hardcoded copy — the words come from admin.
 * The section headings are this hub's site_package_hub_sections item (./content.ts).
 */
export default async function HubContent({ hub }: { hub: Doc }) {
  const L = (await getDatasetItem(PACKAGE_HUB_SECTIONS_DATASET, s(hub, "slug"))) ?? HUB_SECTION_LABEL_DEFAULTS;
  const durationMatrix = list<DurationRow>(hub, "duration_matrix");
  const startCities = list<StartCityRow>(hub, "start_cities");
  const constraints = list<ConstraintRow>(hub, "constraint_table");
  const itinerary = list<ItineraryDay>(hub, "hourly_itinerary");
  const priceTiers = list<PriceTierRow>(hub, "price_tiers");
  const vehicles = list<VehicleRow>(hub, "vehicle_table");
  const exclusions = list<string>(hub, "exclusions");
  const whyChoose = list<PointBlock>(hub, "why_choose");
  const notForYou = list<PointBlock>(hub, "not_for_you");
  const practical = list<NoteRow>(hub, "practical_notes");

  const chooserIntro = s(hub, "chooser_intro");
  const chooserNote = s(hub, "chooser_note");
  const constraintIntro = s(hub, "constraint_intro");
  const constraintFootnote = s(hub, "constraint_footnote");
  const itineraryIntro = s(hub, "itinerary_intro");
  const itineraryFootnote = s(hub, "itinerary_footnote");
  const priceIntro = s(hub, "price_intro");
  const priceTierNote = s(hub, "price_tier_note");
  const vehicleNote = s(hub, "vehicle_note");
  const exclusionsNote = s(hub, "exclusions_note");
  const fraudAdvisory = s(hub, "fraud_advisory");
  const whyChooseIntro = s(hub, "why_choose_intro");

  const hasChooser = Boolean(chooserIntro) || durationMatrix.length > 0 || startCities.length > 0;
  const anything =
    hasChooser ||
    constraints.length ||
    itinerary.length ||
    priceTiers.length ||
    exclusions.length ||
    exclusionsNote ||
    fraudAdvisory ||
    whyChoose.length ||
    notForYou.length ||
    practical.length;

  if (!anything) return null;

  return (
    <div className="relative bg-white">

      <div className="relative mx-auto w-full max-w-[1280px] px-4 md:px-6">
        {/* ── By duration / start city chooser ── */}
        {hasChooser ? (
          <Section eyebrow={L.chooser.eyebrow} icon={<Route size={13} />} title={L.chooser.title} intro={chooserIntro}>
            {durationMatrix.length > 0 ? (
              <>
                <SubHeading>{L.chooser.byDuration}</SubHeading>
                <TableShell minW="720px">
                  <thead>
                    <HeadRow>
                      {L.chooser.durationColumns.map((h, i) => (
                        <Th key={i}>{h}</Th>
                      ))}
                    </HeadRow>
                  </thead>
                  <tbody>
                    {durationMatrix.map((r, i) => (
                      <BodyRow key={i} i={i}>
                        <Td className="font-bold text-[#1a2b49]">
                          {r.slug ? (
                            <Link href={packagePath(r.slug)} className="group inline-flex items-center gap-1 text-orange-700 hover:text-orange-800">
                              {r.plan}
                              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                            </Link>
                          ) : (
                            r.plan
                          )}
                        </Td>
                        <Td>{r.nights}</Td>
                        <Td className="font-semibold text-[#1a2b49]">{r.price_3star}</Td>
                        <Td>{r.price_4star}</Td>
                        <Td>{r.price_5star}</Td>
                        <Td className="text-gray-600">{r.best_for}</Td>
                      </BodyRow>
                    ))}
                  </tbody>
                </TableShell>
              </>
            ) : null}

            {startCities.length > 0 ? (
              <>
                <SubHeading className="mt-10">{L.chooser.byStartCity}</SubHeading>
                <TableShell minW="560px">
                  <thead>
                    <HeadRow>
                      {L.chooser.startCityColumns.map((h, i) => (
                        <Th key={i}>{h}</Th>
                      ))}
                    </HeadRow>
                  </thead>
                  <tbody>
                    {startCities.map((r, i) => (
                      <BodyRow key={i} i={i}>
                        <Td className="font-bold text-[#1a2b49]">
                          {r.slug ? (
                            <Link href={packagePath(r.slug)} className="group inline-flex items-center gap-1 text-orange-700 hover:text-orange-800">
                              {r.city}
                              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                            </Link>
                          ) : (
                            r.city
                          )}
                        </Td>
                        <Td className="text-gray-600">{r.road_reality}</Td>
                      </BodyRow>
                    ))}
                  </tbody>
                </TableShell>
              </>
            ) : null}

            {chooserNote ? <Note className="mt-6">{chooserNote}</Note> : null}
          </Section>
        ) : null}

        {/* ── The clock / constraint table (compact) ── */}
        {constraints.length > 0 ? (
          <Section eyebrow={L.constraints.eyebrow} icon={<Clock size={13} />} title={L.constraints.title} intro={constraintIntro}>
            <div className="overflow-hidden rounded-xl border border-[#e6e3dc] bg-white ">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]" style={{ minWidth: "640px" }}>
                  <thead>
                    <tr className="bg-[#f5f3ef] text-[#1a2b49]">
                      {L.constraints.columns.map((h, i) => (
                        <th key={i} className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {constraints.map((r, i) => (
                      <tr
                        key={i}
                        className={`border-t border-[#e6e3dc] align-top transition-colors hover:bg-[#f8f7f4] ${i % 2 ? "bg-[#f8f7f4]" : "bg-white"}`}
                      >
                        <td className="px-4 py-2.5 font-bold text-[#1a2b49]">{r.constraint}</td>
                        <td className="px-4 py-2.5 font-medium text-orange-700">{r.time}</td>
                        <td className="px-4 py-2.5 text-gray-500">{r.forces}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {constraintFootnote ? <Note className="mt-4">{constraintFootnote}</Note> : null}
          </Section>
        ) : null}

        {/* ── Hour-by-hour itinerary ── */}
        {itinerary.length > 0 ? (
          <Section eyebrow={L.itinerary.eyebrow} icon={<CalendarClock size={13} />} title={L.itinerary.title} intro={itineraryIntro}>
            <div className="grid gap-5 lg:grid-cols-2">
              {itinerary.map((day, i) => {
                const steps = Array.isArray(day.steps) ? day.steps : [];
                return (
                  <div key={i} className="overflow-hidden rounded-xl border border-[#e6e3dc] bg-white">
                    <div className="flex items-center gap-3 border-b border-[#eeece8] px-5 py-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#ff5b00] text-sm font-black text-white">
                        {i + 1}
                      </span>
                      <span className="text-[17px] font-extrabold text-[#1a1a1a]">{day.day}</span>
                    </div>
                    <ul className="p-2">
                      {steps.map((step, j) => (
                        <li key={j} className="flex gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[#f8f7f4]">
                          <span className="inline-flex h-fit shrink-0 items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 font-mono text-xs font-bold text-orange-700">
                            <Clock size={11} className="text-orange-500" />
                            {step.time}
                          </span>
                          <span className="text-[13.5px] leading-relaxed text-gray-700">{step.activity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            {itineraryFootnote ? <Note className="mt-6">{itineraryFootnote}</Note> : null}
          </Section>
        ) : null}

        {/* ── Price sheet ── */}
        {priceTiers.length > 0 || priceIntro ? (
          <Section eyebrow={L.price.eyebrow} icon={<Wallet size={13} />} title={L.price.title} intro={priceIntro}>
            {priceTiers.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-3">
                {priceTiers.map((t, i) => (
                  <div
                    key={i}
                    className="group relative overflow-hidden rounded-xl border border-[#e6e3dc] bg-white p-6 transition-transform duration-200 hover:-translate-y-1"
                  >
                                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#63687a]">{t.tier}</p>
                    {t.price ? (
                      <p className="mt-2 text-[28px] font-[860] leading-none text-[#1a1a1a]">
                        {t.price}
                      </p>
                    ) : null}
                    <p className="mb-4 text-[11px] font-medium text-gray-400">{L.price.perUnit}</p>
                    {t.hotels ? (
                      <div className="mb-2">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-[#63687a]">{L.price.hotelsLabel}</p>
                        <p className="text-sm font-medium text-gray-700">{t.hotels}</p>
                      </div>
                    ) : null}
                    {t.included ? (
                      <p className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                        <Check size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                        {t.included}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {priceTierNote ? (
              <Callout tone="amber" icon={<Info size={16} />} title={L.price.tierNoteTitle} className="mt-6">
                {priceTierNote}
              </Callout>
            ) : null}

            {/* Vehicle table */}
            {vehicles.length > 0 ? (
              <div className="mt-10">
                <SubHeading icon={<Car size={16} className="text-orange-500" />}>{L.price.vehicleHeading}</SubHeading>
                {vehicleNote ? <Note className="-mt-1 mb-4">{vehicleNote}</Note> : null}
                <TableShell minW="440px">
                  <thead>
                    <HeadRow>
                      {L.price.vehicleColumns.map((h, i) => (
                        <Th key={i}>{h}</Th>
                      ))}
                    </HeadRow>
                  </thead>
                  <tbody>
                    {vehicles.map((v, i) => (
                      <BodyRow key={i} i={i}>
                        <Td className="font-bold text-[#1a2b49]">{v.travellers}</Td>
                        <Td className="text-gray-700">{v.vehicle}</Td>
                      </BodyRow>
                    ))}
                  </tbody>
                </TableShell>
              </div>
            ) : null}

            {/* Exclusions */}
            {exclusions.length > 0 || exclusionsNote ? (
              <div className="mt-10">
                <SubHeading>{L.price.exclusionsHeading}</SubHeading>
                {exclusions.length > 0 ? (
                  <ul className="flex flex-wrap gap-2.5">
                    {exclusions.map((e, i) => (
                      <li
                        key={i}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-600 shadow-sm"
                      >
                        <span className="text-gray-300">✕</span>
                        {e}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {exclusionsNote ? <Note className="mt-4">{exclusionsNote}</Note> : null}
              </div>
            ) : null}

            {/* Fraud advisory */}
            {fraudAdvisory ? (
              <Callout tone="red" icon={<AlertTriangle size={16} />} title={L.price.fraudTitle} className="mt-6">
                {fraudAdvisory}
              </Callout>
            ) : null}
          </Section>
        ) : null}

        {/* ── Why choose us ── */}
        {whyChoose.length > 0 ? (
          <Section eyebrow={L.whyChoose.eyebrow} icon={<Sparkles size={13} />} title={L.whyChoose.title} intro={whyChooseIntro}>
            <div className="grid gap-5 md:grid-cols-2">
              {whyChoose.map((p, i) => (
                <div
                  key={i}
                  className="group rounded-xl border border-[#e6e3dc] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e6e3dc]"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fff1e8] text-[#c24400]">
                      <Check size={16} strokeWidth={3} />
                    </span>
                    <div>
                      {p.heading ? <p className="font-playfair text-[17px] font-bold text-[#1a2b49]">{p.heading}</p> : null}
                      <p className="mt-1 text-[14px] leading-relaxed text-gray-600">{p.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        ) : null}

        {/* ── Not for you if ── */}
        {notForYou.length > 0 ? (
          <Section eyebrow={L.notForYou.eyebrow} icon={<ShieldAlert size={13} />} title={L.notForYou.title}>
            <div className="grid gap-4 md:grid-cols-2">
              {notForYou.map((p, i) => (
                <div key={i} className="flex gap-3.5 rounded-xl border border-rose-100 bg-[#f8f7f4] p-5 shadow-sm">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">✕</span>
                  <div>
                    {p.heading ? <p className="font-semibold text-[#1a2b49]">{p.heading}</p> : null}
                    <p className="mt-0.5 text-[14px] leading-relaxed text-gray-600">{p.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        ) : null}

        {/* ── Practical notes ── */}
        {practical.length > 0 ? (
          <Section eyebrow={L.practical.eyebrow} icon={<Info size={13} />} title={L.practical.title}>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {practical.map((n, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#e6e3dc] bg-white p-5 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    {noteIcon(n.label)}
                  </span>
                  <p className="font-playfair text-[16px] font-bold text-[#1a2b49]">{n.label}</p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-gray-600">{n.text}</p>
                </div>
              ))}
            </div>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------ atoms ------------------------------ */

function Section({
  eyebrow,
  icon,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  icon?: React.ReactNode;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-[#eeece8] py-10 first:border-t-0 md:py-14">
      <div className="max-w-[880px]">
        {eyebrow ? (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-[#c24400]">
            {icon}
            {eyebrow}
          </span>
        ) : null}
        <h2 className="mt-1 text-[22px] font-[860] leading-[28px] text-[#1a2b49] md:text-[28px] md:leading-[34px]">
          {title}
        </h2>
        {intro ? <p className="mt-3 text-[16px] leading-[26px] text-[#3f4451]">{intro}</p> : null}
      </div>
      <div className="mt-6 md:mt-8">{children}</div>
    </section>
  );
}

function SubHeading({
  children,
  icon,
  className = "",
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <h3 className={`mb-3 flex items-center gap-2 text-[18px] font-extrabold text-[#1a1a1a] ${className}`}>
      {icon}
      {children}
    </h3>
  );
}

function Note({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[14px] italic leading-relaxed text-gray-500 ${className}`}>{children}</p>;
}

function Callout({
  children,
  title,
  icon,
  tone,
  className = "",
}: {
  children: React.ReactNode;
  title: string;
  icon: React.ReactNode;
  tone: "amber" | "red";
  className?: string;
}) {
  const tones = {
    amber: "border-[#e6e3dc] bg-[#f8f7f4] text-amber-700",
    red: "border-rose-200 bg-[#f8f7f4] text-rose-700",
  };
  return (
    <div className={`rounded-xl border p-5 sm:p-6 ${tones[tone]} ${className}`}>
      <p className="mb-1.5 flex items-center gap-2 text-sm font-bold">
        {icon}
        {title}
      </p>
      <p className="text-[14px] leading-relaxed text-gray-600">{children}</p>
    </div>
  );
}

function TableShell({ children, minW }: { children: React.ReactNode; minW: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#e6e3dc] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm" style={{ minWidth: minW }}>
          {children}
        </table>
      </div>
    </div>
  );
}

function HeadRow({ children }: { children: React.ReactNode }) {
  return <tr className="bg-[#f5f3ef] text-[#1a2b49]">{children}</tr>;
}

function BodyRow({ children, i }: { children: React.ReactNode; i: number }) {
  return (
    <tr className={`border-t border-[#e6e3dc] align-top transition-colors hover:bg-[#f8f7f4] ${i % 2 ? "bg-[#f8f7f4]" : "bg-white"}`}>
      {children}
    </tr>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider">{children}</th>;
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-5 py-4 ${className}`}>{children}</td>;
}

/** Pick a themed icon for a practical-note label. */
function noteIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes("dress")) return <Shirt size={18} />;
  if (l.includes("photo")) return <Camera size={18} />;
  if (l.includes("time") || l.includes("window") || l.includes("best") || l.includes("season")) return <Sun size={18} />;
  if (l.includes("rail") || l.includes("train")) return <TrainFront size={18} />;
  if (l.includes("air") || l.includes("flight")) return <Plane size={18} />;
  if (l.includes("access")) return <Accessibility size={18} />;
  return <Info size={18} />;
}
