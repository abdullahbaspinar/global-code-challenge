"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site.config";
import { Heading, NodeDot, Robot } from "./primitives";
import { useLang } from "./providers";
import { asset } from "@/lib/utils";

// Beş durak, eşit aralıklı bir ağ çizgisi. Robot çizgi boyunca kaydırmayla yürür.
const P: [number, number][] = [[50, 210], [294, 130], [538, 210], [782, 130], [1026, 210]];
const STOPS = [0, 0.25, 0.5, 0.75, 1];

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

        <ol className="grid gap-9 md:mt-6 md:grid-cols-5 md:gap-5">
          {d.items.map(([title, text], i) => (
            <li key={title} className="relative max-md:pl-16">
              <NodeDot className="absolute top-1 left-0 size-[22px] border-[5px] md:hidden" />
              <h3 className="text-2xl leading-tight font-bold tracking-tight md:text-xl lg:text-2xl">{title}</h3>
              <p className="mt-2 font-bold text-foreground">{dates[i]?.[lang] ?? t.ui.soon}</p>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-9 text-lg md:mt-14 font-semibold">{d.note}</p>
    </section>
  );
}
