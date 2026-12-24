"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { site } from "@/lib/site.config";
import { asset, cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { CodeMesh } from "./code-mesh";
import { ExamArt } from "./exam-art";
import { EASE, Heading, LiveRobot, NodeList } from "./primitives";
import { useLang } from "./providers";

const CONFETTI = ["#111827", "#E8750E", "#F59E0B", "#FFFFFF", "#FDE68A"];

/** İkinci kartın üst köşelerinden içeri doğru patlayan konfeti; `burst` her arttığında yeniden oynar. */
function Confetti({ burst }: { burst: number }) {
  const pieces = useMemo(
    () =>
      burst
        ? Array.from({ length: 56 }, (_, i) => {
            const right = i % 2 === 1;
            const reach = 40 + Math.random() * 380;
            return {
              i,
              right,
              dx: right ? -reach : reach,
              up: 70 + Math.random() * 230,
              fall: 160 + Math.random() * 320,
              rot: (Math.random() - 0.5) * 900,
              w: 6 + Math.random() * 7,
              h: 9 + Math.random() * 10,
              round: Math.random() < 0.25,
              color: CONFETTI[i % CONFETTI.length],
              time: 1.3 + Math.random() * 0.9,
              delay: Math.random() * 0.12,
            };
          })
        : [],
    [burst],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0">
      {pieces.map((p) => (
        <motion.span
          key={`${burst}-${p.i}`}
          className="absolute block"
          style={{ left: p.right ? "90%" : "10%", width: p.w, height: p.round ? p.w : p.h, background: p.color, borderRadius: p.round ? "50%" : 2 }}
          initial={{ x: 0, y: 0, opacity: 0, rotate: 0, scale: 0.4 }}
          animate={{ x: [0, p.dx * 0.75, p.dx], y: [0, -p.up, p.fall], opacity: [1, 1, 0], rotate: p.rot, scale: 1 }}
          transition={{ duration: p.time, delay: p.delay, times: [0, 0.38, 1], ease: ["easeOut", "easeIn"] }}
        />
      ))}
    </div>
  );
}

export function Stages() {
  const { lang, t } = useLang();
  const s = t.stages;
  const second = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: second, offset: ["start end", "start 15%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.93]);

  // 2. aşama kartı ekranın ortasına gelirken konfeti patlar (aşağı doğru her geçişte bir kez)
  const reduce = useReducedMotion();
  const [burst, setBurst] = useState(0);
  const last = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!reduce && last.current < 0.5 && v >= 0.5) setBurst((n) => n + 1);
    last.current = v;
  });

  const panels = [
    { data: s.one, poses: ["think", "idea", "ok"] as const, date: site.dates.exam?.[lang], orange: false, art: site.stageArt.exam },
    { data: s.two, poses: ["present", "star", "cheer"] as const, date: site.dates.final && `${site.dates.final[lang]} · Ankara`, orange: true, art: site.stageArt.festival },
  ];

  return (
    <section id="stages" className="mx-auto max-w-6xl px-5 pt-2 pb-14 md:py-32">
      <Heading title={s.title} accent={s.accent} />
      <div className="mt-8 md:mt-14">
        {panels.map(({ data, poses, date, orange, art }, i) => (
          <div key={poses[0]} ref={i ? second : undefined} className={cn("relative lg:sticky", i ? "mt-4 md:mt-6 lg:top-28" : "lg:top-24")}>
            {i === 1 && <Confetti burst={burst} />}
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
                  className="relative flex w-full items-end justify-center"
                  initial={{ y: 90, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  {art ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset(art)}
                      alt=""
                      loading="lazy"
                      draggable={false}
                      className={cn("aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl ring-4 ring-white/85 select-none", orange ? "rotate-2" : "-rotate-2")}
                    />
                  ) : orange ? (
                    <div className="flex aspect-square w-full max-w-[22rem] items-center justify-center rounded-full bg-white">
                      <LiveRobot poses={poses} className="h-[84%] w-[84%]" />
                    </div>
                  ) : (
                    <ExamArt />
                  )}
                </motion.div>
              </div>
            </motion.article>
          </div>
        ))}
      </div>
    </section>
  );
}
