import { MapPin } from "lucide-react";

export type TimelineDay = {
  day: number;
  title: string;
  description: string;
  stops?: string[];
  steps?: { time: string; activity: string }[];
};

/**
 * EMI itinerary: numbered day markers on an orange line, the day title, then
 * the plan. Every day is in the HTML (no collapsed content), so the full plan
 * is readable by search engines and answer engines.
 */
export default function ItineraryTimeline({ days }: { days: TimelineDay[] }) {
  if (!days.length) return null;
  return (
    <ol className="relative">
      {days.map((d, i) => {
        const last = i === days.length - 1;
        return (
          <li key={d.day} className="relative flex gap-4 pb-7 last:pb-0">
            {!last ? <span aria-hidden="true" className="absolute left-[13px] top-8 bottom-0 w-[3px] rounded-full bg-[#ff5b00]" /> : null}
            <span
              className={`relative z-[1] flex h-[29px] w-[29px] shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold text-white ${i === 0 ? "bg-[#ff5b00]" : "bg-[#1a2b49]"}`}
            >
              {d.day}
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <h3 className="text-[16.5px] font-extrabold leading-snug text-[#1a1a1a]">{d.title}</h3>
              <p className="text-[13px] text-[#63687a]">Day {d.day}</p>
              {d.description ? <p className="mt-2 text-[15px] leading-[24px] text-[#3f4451]">{d.description}</p> : null}
              {d.steps?.length ? (
                <ul className="mt-2 space-y-1.5">
                  {d.steps.map((s, j) => (
                    <li key={j} className="flex gap-2 text-[14px] leading-[21px] text-[#3f4451]">
                      {s.time ? <span className="w-16 shrink-0 font-bold text-[#1a1a1a]">{s.time}</span> : <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#63687a]" />}
                      <span>{s.activity}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {d.stops?.length ? (
                <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[#63687a]">
                  <MapPin size={13} aria-hidden="true" className="text-[#1a1a1a]" />
                  {d.stops.join(" · ")}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
