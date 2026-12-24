"use client";

import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { CalendarDays, Check, ClipboardPen, Hourglass, Megaphone, MonitorCheck, Trophy, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site.config";
import { Heading, NodeDot, Robot } from "./primitives";
import { useLang } from "./providers";
import { asset, cn } from "@/lib/utils";

// Beş durak, eşit aralıklı bir ağ çizgisi. Robot çizgi boyunca kaydırmayla yürür.
const P: [number, number][] = [[50, 210], [294, 130], [538, 210], [782, 130], [1026, 210]];
const STOPS = [0, 0.25, 0.5, 0.75, 1];

const ICONS = [ClipboardPen, MonitorCheck, Megaphone, Wrench, Trophy];
const LABELS = {
  tr: { now: "Devam ediyor", done: "Tamamlandı", left: (n: number) => (n === 0 ? "Bugün" : `${n} gün kaldı`) },
  en: { now: "In progress", done: "Completed", left: (n: number) => (n === 0 ? "Today" : `${n} days left`) },
};
const DAY = 86_400_000;

/** Her durağın bugüne göre durumu; sunucuda bilinmediği için ilk çizimden sonra hesaplanır. */
function useTimeline() {
  const [state, setState] = useState<{ status: ("done" | "now" | "next" | "later")[]; days: number } | null>(null);
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let days = 0;
    let found = false;
    const status = site.timeline.map(([from, to]) => {
      const start = new Date(`${from}T00:00:00`);
      const end = new Date(`${to}T23:59:59`);
      if (today > end) return "done" as const;
      if (today >= start) return "now" as const;
      if (found) return "later" as const;
      found = true;
      days = Math.round((start.getTime() - today.getTime()) / DAY);
      return "next" as const;
    });
    setState({ status, days });
  }, []);
  return state;
}

export function Dates() {
  const { lang, t } = useLang();
  const d = t.dates;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 });
  const line = useTransform(progress, [0, 1], [0, 1], { clamp: true });
  const x = useTransform(progress, STOPS, P.map(([px]) => px));
  const y = useTransform(progress, STOPS, P.map(([, py]) => py));
  // Her adımda küçük bir sekme; kaydırma durunca robot da durur
  const hop = useTransform(progress, (p) => -Math.abs(Math.sin(p * Math.PI * 12)) * 14);
  const top = useTransform(progress, [0, 1], ["0%", "100%"]);
  const dates = [site.dates.apply, site.dates.exam, site.dates.results, site.dates.project, site.dates.final];
  const timeline = useTimeline();
  const labels = LABELS[lang];
  // Robotun geçtiği durakların ikonu dolar
  const [reached, setReached] = useState(-1);
  useMotionValueEvent(progress, "change", (p) => {
    const n = STOPS.filter((stop) => p >= stop - 0.02).length - 1;
    setReached((r) => (r === n ? r : n));
  });

  return (
    <section id="dates" className="mx-auto max-w-6xl px-5 py-14 md:py-32">
      <Heading title={d.title} accent={d.accent} />

      <div ref={ref} className="relative mt-14 md:mt-4">
        <svg viewBox="0 0 1200 240" className="hidden w-full overflow-visible md:block" fill="none" aria-hidden>
          <polyline points={P.map((q) => q.join(",")).join(" ")} className="stroke-border" strokeWidth="5" />
          <motion.polyline points={P.map((q) => q.join(",")).join(" ")} className="stroke-serce" strokeWidth="5" style={{ pathLength: line }} />
          {P.map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="13" className="fill-white stroke-serce" strokeWidth="7" />
          ))}
          <motion.g style={{ x, y }}>
            <motion.g style={{ y: hop }}>
              <image href={asset("/robot/run.webp")} x="-60" y="-168" width="120" height="156" />
            </motion.g>
          </motion.g>
        </svg>

        <div aria-hidden className="absolute top-2 bottom-24 left-[9px] w-[4px] bg-border md:hidden">
          <motion.div className="size-full origin-top bg-serce" style={{ scaleY: line }} />
          <motion.div className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-1/2" style={{ top }}>
            <motion.div style={{ y: hop }}>
              <Robot pose="run" className="h-20 w-auto max-w-none" />
            </motion.div>
          </motion.div>
        </div>

        <ol className="grid gap-5 md:mt-6 md:grid-cols-5 md:gap-4">
          {d.items.map(([title, text], i) => {
            const Icon = ICONS[i];
            const status = timeline?.status[i];
            const lit = i <= reached;
            return (
              <li key={title} className="relative max-md:pl-12">
                <NodeDot className="absolute top-7 left-0 size-[22px] border-[5px] md:hidden" />
                <div
                  className={cn(
                    "flex h-full flex-col rounded-3xl border p-5 transition-colors duration-500 md:p-4 lg:p-5",
                    lit ? "border-serce/60 bg-cream dark:bg-white/8" : "border-border bg-card",
                    status === "done" && "opacity-70",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "flex size-12 items-center justify-center rounded-2xl transition-[background-color,color,transform] duration-500",
                        lit ? "scale-100 bg-ground text-white" : "scale-90 bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-6" strokeWidth={2.2} />
                    </span>
                    <span className="text-3xl leading-none font-bold tracking-tight text-foreground/15 tabular-nums">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-2xl leading-tight font-bold tracking-tight md:text-lg lg:text-xl">{title}</h3>
                  <p className="mt-3 flex items-start gap-2 font-bold text-foreground md:text-sm lg:text-base">
                    <CalendarDays className="mt-0.5 size-[1.15em] shrink-0 text-serce" />
                    {dates[i]?.[lang] ?? t.ui.soon}
                  </p>
                  <p className="mt-2 text-muted-foreground md:text-sm lg:text-base">{text}</p>
                  {status && status !== "later" && (
                    <div className="mt-auto pt-4">
                    <p
                      className={cn(
                        "flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold md:text-xs lg:text-sm",
                        status === "now" ? "bg-ground text-white" : "bg-navy text-white dark:bg-white/12",
                      )}
                    >
                      {status === "done" ? (
                        <Check className="size-4" />
                      ) : status === "now" ? (
                        <span className="size-2 animate-pulse rounded-full bg-white" />
                      ) : (
                        <Hourglass className="size-4" />
                      )}
                      {status === "done" ? labels.done : status === "now" ? labels.now : labels.left(timeline.days)}
                    </p>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-9 text-lg md:mt-14 font-semibold">{d.note}</p>
    </section>
  );
}
