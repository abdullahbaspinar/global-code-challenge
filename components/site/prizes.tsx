"use client";

import { motion } from "motion/react";
import { site } from "@/lib/site.config";
import { cn } from "@/lib/utils";
import { CodeMesh } from "./code-mesh";
import { CountUp, EASE, Heading, LiveRobot, NodeDot } from "./primitives";
import { useLang } from "./providers";

const PODIUM = [
  { place: 1, poses: ["clap", "flex"], height: "md:h-[23rem]", order: "md:order-1", delay: 0.15 },
  { place: 0, poses: ["cheer", "jump"], height: "md:h-[29rem]", order: "order-first md:order-2", delay: 0.35 },
  { place: 2, poses: ["thumbs", "ok"], height: "md:h-[19rem]", order: "md:order-3", delay: 0 },
] as const;

export function Prizes() {
  const { t } = useLang();
  const p = t.prizes;
  const amounts = [site.prizes.first, site.prizes.second, site.prizes.third];

  return (
    <section id="prizes" className="on-color relative overflow-hidden bg-navy py-14 text-white md:py-32">
      <CodeMesh className="absolute top-16 right-[-4%] w-[min(44vw,560px)] text-serce/45 max-lg:hidden" />
      <div className="relative mx-auto max-w-6xl px-5">
        <Heading title={p.title} accent={p.accent} accentClassName="text-white" />

        <ol className="mt-8 grid items-end gap-6 md:mt-24 md:grid-cols-3">
          {PODIUM.map(({ place, poses, height, order, delay }) => {
            const first = place === 0;
            return (
              <motion.li
                key={place}
                className={cn("flex flex-col items-center", order)}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.05 }}
              >
                <motion.div
                  variants={{
                    hidden: { y: 60, opacity: 0 },
                    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 180, damping: 14, delay: delay + 0.25 } },
                  }}
                >
                  <LiveRobot poses={poses} every={first ? 1500 : 2600} delay={delay * 1000} className={first ? "h-52 w-48 md:h-60 md:w-52" : "h-36 w-36 md:h-44 md:w-40"} />
                </motion.div>
                <motion.div
                  className={cn("w-full origin-bottom rounded-[2rem]", height, first ? "bg-ground" : "border border-white/15 bg-white/8")}
                  variants={{
                    hidden: { clipPath: "inset(100% 0% 0% 0% round 2rem)" },
                    show: { clipPath: "inset(0% 0% 0% 0% round 2rem)", transition: { duration: 1, delay, ease: EASE } },
                  }}
                >
                  <div className="flex h-full flex-col p-6">
                    <h3 className="text-xl font-bold">{p.places[place]}</h3>
                    <p className="mt-2 text-[clamp(2.4rem,4vw,3.4rem)] leading-none font-bold tracking-[-0.03em] whitespace-nowrap">
                      <CountUp value={amounts[place]} /> TL
                    </p>
                    <div className={cn("mt-6 rounded-2xl p-4 md:mt-auto", first ? "bg-cream text-navy" : "bg-white/8")}>
                      <p>{p.toTeam}</p>
                      <p className="mt-2 text-lg font-bold">+ {p.gifts[place]}</p>
                      <p>{p.toSchool}</p>
                    </div>
                  </div>
                </motion.div>
              </motion.li>
            );
          })}
        </ol>

        <h3 className="mt-14 text-3xl md:mt-24 font-bold tracking-tight md:text-4xl">{p.specialTitle}</h3>
        <motion.ul
          className="mt-6 grid gap-x-10 md:mt-8 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: 0.07 }}
        >
          {p.special.map(([title, text]) => (
            <motion.li
              key={title}
              className="flex gap-4 border-t border-white/15 py-4 md:py-6"
              variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } } }}
            >
              <NodeDot className="mt-2" />
              <div>
                <h4 className="text-xl font-bold">{title}</h4>
                <p className="mt-1 text-white/75">{text}</p>
              </div>
            </motion.li>
          ))}
        </motion.ul>

        <div className="mt-8 grid items-center md:mt-16 gap-6 rounded-[2rem] bg-cream p-7 text-navy md:grid-cols-[auto_1fr] md:gap-12 md:px-12 md:py-8">
          <motion.div
            initial={{ rotate: -14, scale: 0.6, opacity: 0 }}
            whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ type: "spring", stiffness: 170, damping: 13 }}
          >
            <LiveRobot poses={["heart", "kiss"]} className="h-52 w-40 md:h-64 md:w-48" />
          </motion.div>
          <div>
            <h3 className="text-3xl font-bold tracking-tight md:text-4xl">{p.certTitle}</h3>
            <p className="mt-3 max-w-xl text-lg leading-relaxed">{p.certText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
