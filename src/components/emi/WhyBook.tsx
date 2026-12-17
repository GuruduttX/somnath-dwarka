import { BadgeCheck, UserRound, ShieldCheck, Wallet } from "lucide-react";

const POINTS = [
  {
    Icon: BadgeCheck,
    title: "Planned by locals on the ground",
    body: "Our team lives on this coast. Hotels, drivers and darshan timings are checked in person, not copied from a listing.",
  },
  {
    Icon: UserRound,
    title: "One named specialist, start to finish",
    body: "The person who plans your trip is the one you call on the road, on the same WhatsApp number.",
  },
  {
    Icon: ShieldCheck,
    title: "Private car, your group only",
    body: "An AC car and driver for your family alone, with the hotels named in your written quote.",
  },
  {
    Icon: Wallet,
    title: "No payment until you approve",
    body: "You get the plan and the price in writing first. Nothing is charged until you say yes.",
  },
];

/** "Why travellers book with us": four short promises, the EMI trust block. */
export default function WhyBook({ title = "Why travellers book with us" }: { title?: string }) {
  return (
    <div className="rounded-xl bg-[#f5f3ef] px-5 py-8 md:px-8 md:py-10">
      <h2 className="text-[20px] font-[860] leading-[26px] text-[#1a2b49] md:text-[24px] md:leading-[30px]">{title}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {POINTS.map(({ Icon, title: t, body }) => (
          <div key={t}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#ff5b00]">
              <Icon size={21} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-[17px] font-bold leading-snug text-[#1a1a1a]">{t}</h3>
            <p className="mt-1.5 text-[14px] leading-[21px] text-[#3f4451]">{body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
