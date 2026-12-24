"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Robot } from "./primitives";
import { useLang } from "./providers";

const OPTIONS = ["A", "B", "C", "D"];
const WIDTHS = ["62%", "78%", "54%", "70%"];

/** 1. aşama görseli: Serçe robotu laptopta çevrim içi sınavda. Süre işler, şıklar sırayla seçilir. */
export function ExamArt({ className }: { className?: string }) {
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!seen || reduce) return;
    const loop = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(loop);
  }, [seen, reduce]);

  const left = 24 * 60 + 59 - (tick % 600);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  const question = 7 + (Math.floor(tick / 6) % 6);
  const picked = Math.floor(tick / 2) % 3 === 0 ? -1 : (Math.floor(tick / 6) * 3 + 1) % 4;

  return (
    <div ref={ref} className={cn("relative aspect-[5/4] w-full max-w-[27rem]", className)} aria-hidden>
      <div className="absolute top-[4%] left-0 w-[80%]">
        <div className="rounded-[1.1rem] bg-[#0b0f17] p-[3%] shadow-2xl">
          <div className="flex aspect-[16/10.5] flex-col gap-[5%] rounded-[0.7rem] bg-white p-[6%] text-navy">
            <div className="flex items-center justify-between text-[clamp(0.6rem,1.5vw,0.8rem)] font-bold">
              <span className="rounded-full bg-ground px-[0.7em] py-[0.15em] text-white">E12</span>
              <span>
                {lang === "tr" ? "Soru" : "Question"} {question} / 20
              </span>
              <span className="rounded-full bg-navy px-[0.7em] py-[0.15em] text-white tabular-nums">{time}</span>
            </div>
            <div className="h-[5%] overflow-hidden rounded-full bg-navy/10">
              <div className="h-full rounded-full bg-serce transition-[width] duration-700" style={{ width: `${question * 5}%` }} />
            </div>
            <div className="rounded-md bg-navy px-[5%] py-[3%] font-mono text-[clamp(0.5rem,1.25vw,0.7rem)] leading-snug text-white">
              <div>for i in range(3):</div>
              <div className="pl-[1.2em]">print(i * 2)</div>
            </div>
            <div className="grid flex-1 grid-rows-4 gap-[6%]">
              {OPTIONS.map((o, i) => (
                <div
                  key={o}
                  className={cn(
                    "flex items-center gap-[4%] rounded-md px-[4%] text-[clamp(0.5rem,1.25vw,0.7rem)] font-bold transition-colors duration-300",
                    i === picked ? "bg-ground text-white" : "bg-navy/6",
                  )}
                >
                  {o}
                  <span className={cn("h-[28%] rounded-full", i === picked ? "bg-white/80" : "bg-navy/20")} style={{ width: WIDTHS[i] }} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="-mx-[7%] h-[0.8rem] rounded-b-[1rem] bg-linear-to-b from-[#e6e9ee] to-[#aab0bb]" />
      </div>
      <Robot pose="think" className="absolute right-0 bottom-0 h-[78%] w-auto drop-shadow-2xl" />
    </div>
  );
}
