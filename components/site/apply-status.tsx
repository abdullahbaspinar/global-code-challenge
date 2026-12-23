"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site.config";
import { cn } from "@/lib/utils";
import { useLang } from "./providers";

type Phase = "soon" | "open" | "closed";

const at = (day: string, time: string) => new Date(`${day}T${time}+03:00`).getTime();

/** Başvuru durumu: açılış gününe kadar "yakında başlıyor", sonra kendiliğinden "açık" ve "kapandı" olur. */
export function ApplyStatus({ className }: { className?: string }) {
  const { lang, t } = useLang();
  const h = t.hero;
  const [phase, setPhase] = useState<Phase>("soon");

  useEffect(() => {
    const now = Date.now();
    if (site.applyDeadline && now > at(site.applyDeadline, "23:59:59")) setPhase("closed");
    else if (site.applyOpens && now >= at(site.applyOpens, "00:00:00")) setPhase("open");
  }, []);

  const label = phase === "soon" ? h.status : phase === "open" ? h.open : h.closed;
  const detail =
    phase === "soon" ? `${h.opens}: ${site.dates.applyFirst?.[lang]}` : phase === "open" ? `${h.deadline}: ${site.dates.applyLast?.[lang]}` : null;

  return (
    <p
      className={cn(
        "inline-flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 rounded-3xl bg-navy px-5 py-2.5 text-center text-base font-semibold text-white dark:bg-white/10",
        className,
      )}
    >
      <span className="inline-flex items-center gap-2.5">
        {phase !== "closed" && (
          <span aria-hidden className="relative flex size-2.5 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/70 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2.5 rounded-full bg-white" />
          </span>
        )}
        {label}
      </span>
      {detail && <span className="font-medium text-white/80">{detail}</span>}
    </p>
  );
}
