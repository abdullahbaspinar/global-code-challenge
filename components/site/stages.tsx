"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site.config";
import { cn } from "@/lib/utils";
import { CodeMesh } from "./code-mesh";
import { EASE, Heading, LiveRobot, NodeList } from "./primitives";
import { useLang } from "./providers";

export function Stages() {
  const { lang, t } = useLang();
  const s = t.stages;
  const second = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: second, offset: ["start end", "start 15%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);

  const panels = [
    { data: s.one, poses: ["think", "idea", "ok"] as const, date: site.dates.exam?.[lang], orange: false },
    { data: s.two, poses: ["present", "star", "cheer"] as const, date: site.dates.final && `${site.dates.final[lang]} · Ankara`, orange: true },
  ];

  return (
    <section id="stages" className="mx-auto max-w-6xl px-5 pt-2 pb-14 md:py-32">
      <Heading title={s.title} accent={s.accent} />
      <div className="mt-8 md:mt-14">
        {panels.map(({ data, poses, date, orange }, i) => (
          <div key={poses[0]} ref={i ? second : undefined} className={cn("lg:sticky", i ? "mt-4 md:mt-6 lg:top-28" : "lg:top-24")}>
            <motion.article
              style={i ? undefined : { scale }}
              className={cn(
                "on-color relative grid origin-top gap-8 overflow-hidden rounded-[2rem] p-7 text-white md:min-h-[34rem] md:grid-cols-[1.25fr_1fr] md:p-12",
                orange ? "bg-ground" : "bg-navy dark:bg-[#1d2738]",
              )}
            >
              <div className="relative z-10 flex flex-col">
                <p className="text-lg font-bold">
                  {data.label} · {date ?? t.ui.soon}
                </p>
                <h3 className="mt-3 text-[clamp(2.2rem,5vw,4rem)] leading-none font-bold tracking-[-0.03em]">{data.title}</h3>
                <div
                  className={cn(
                    "mt-7 grid gap-6 rounded-3xl p-6 sm:grid-cols-2 md:max-lg:grid-cols-1 lg:mt-auto",
                    orange ? "bg-cream text-navy" : "border border-white/15 bg-white/6",
                  )}
                >
                  <p className="text-lg leading-relaxed sm:col-span-2 md:max-lg:col-span-1">{data.text}</p>
                  <div>
                    <h4 className="mb-3 font-bold">{data.listTitle}</h4>
                    <NodeList items={data.list} />
                  </div>
                  <div>
                    <h4 className="mb-3 font-bold">{data.noteTitle}</h4>
                    <p className="leading-relaxed">{data.note}</p>
                  </div>
                </div>
              </div>
              <div className="relative flex min-h-72 items-end justify-center">
                <CodeMesh className={cn("absolute top-0 -right-10 w-[130%] max-md:hidden", orange ? "text-white/40" : "text-serce/45")} />
                <motion.div
                  className={cn("relative flex items-end justify-center", orange && "aspect-square w-full max-w-[22rem] rounded-full bg-white")}
                  initial={{ y: 90, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <LiveRobot poses={poses} className={orange ? "my-[8%] h-[84%] w-[84%] self-center" : "h-72 w-60 md:h-[24rem] md:w-80"} />
                </motion.div>
              </div>
            </motion.article>
          </div>
        ))}
      </div>
    </section>
  );
}
