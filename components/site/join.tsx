"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { RobotPose } from "@/lib/robots";
import { cn } from "@/lib/utils";
import { EASE, Heading, LiveRobot, NodeList } from "./primitives";
import { useLang } from "./providers";

const TEAM: RobotPose[][] = [
  ["wave", "thumbs"],
  ["flex", "clap"],
  ["peace", "heart"],
  ["cheer", "salute"],
];
const SPOTS: Record<number, number[]> = { 2: [30, 70], 3: [18, 50, 82], 4: [12.5, 37.5, 62.5, 87.5] };

export function Join() {
  const { t } = useLang();
  const j = t.join;
  const [count, setCount] = useState(3);

  return (
    <section className="mx-auto max-w-6xl px-5 pt-2 pb-14 md:pt-0 md:pb-32">
      <Heading title={j.title} />
      <div className="mt-8 grid gap-4 md:mt-12 md:gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="on-color flex flex-col overflow-hidden rounded-[2rem] bg-navy p-6 text-white sm:p-8 dark:bg-[#1d2738]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p id="team-size" className="text-lg font-bold">
              {j.pick}
            </p>
            <div className="flex rounded-full bg-white/10 p-1" role="group" aria-labelledby="team-size">
              {[2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className="relative size-11 rounded-full text-lg font-bold">
                  {count === n && (
                    <motion.span layoutId="team-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                  )}
                  <span className={cn("relative", count === n && "text-navy")}>{n}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-8 min-h-[22rem] flex-1">
            <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <AnimatePresence>
                {SPOTS[count].map((x, i) => (
                  <motion.line
                    key={i}
                    x1="50"
                    y1="36"
                    y2="58"
                    className="stroke-serce"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    initial={{ x2: 50, opacity: 0 }}
                    animate={{ x2: x, opacity: 1 }}
                    exit={{ x2: 50, opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  />
                ))}
              </AnimatePresence>
            </svg>
            <figure className="absolute inset-x-0 top-0 mx-auto flex h-[36%] flex-col items-center">
              <LiveRobot poses={["idea", "present"]} every={3200} className="min-h-0 w-32 flex-1" />
              <figcaption className="mt-1 rounded-full bg-white px-3 py-0.5 text-sm font-bold text-navy">{j.mentor}</figcaption>
            </figure>
            <AnimatePresence>
              {SPOTS[count].map((x, i) => (
                <motion.figure
                  key={i}
                  className="absolute bottom-0 -ml-[12%] flex h-[42%] w-[24%] flex-col items-center"
                  initial={{ left: "50%", scale: 0, opacity: 0 }}
                  animate={{ left: `${x}%`, scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                >
                  <LiveRobot poses={TEAM[i]} every={3200} delay={i * 450} className="min-h-0 w-full flex-1" />
                  <figcaption className="mt-1 text-sm font-semibold">{j.student}</figcaption>
                </motion.figure>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="grid content-stretch gap-4 md:gap-6">
          {[
            [j.whoTitle, j.who],
            [j.teamTitle, j.team],
          ].map(([title, items]) => (
            <div key={title as string} className="rounded-[2rem] bg-card p-6 sm:p-8">
              <h3 className="mb-5 text-2xl font-bold tracking-tight">{title}</h3>
              <NodeList items={items as string[]} className="text-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
