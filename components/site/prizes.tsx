"use client";

import { motion } from "motion/react";
import { site } from "@/lib/site.config";
import { asset, cn } from "@/lib/utils";
import { CodeMesh } from "./code-mesh";
import { GiftBox } from "./gift-box";
import { CountUp, EASE, Heading, NodeDot } from "./primitives";
import { CertificateScene } from "./certificate-scene";
import { useLang } from "./providers";

const PODIUM = [
  { place: 1, robot: { src: "/medal/second.webp", size: [365, 719] }, height: "md:min-h-[23rem]", order: "md:order-1", delay: 0.15 },
  { place: 0, robot: { src: "/medal/first.webp", size: [365, 715] }, height: "md:min-h-[29rem]", order: "order-first md:order-2", delay: 0.35 },
  { place: 2, robot: { src: "/medal/third.webp", size: [364, 716] }, height: "md:min-h-[19rem]", order: "md:order-3", delay: 0 },
] as const;

export function Prizes() {
  const { lang, t } = useLang();
  const p = t.prizes;
  const amounts = [site.prizes.first, site.prizes.second, site.prizes.third];

  return (
    <section id="prizes" className="on-color relative overflow-hidden bg-navy py-14 text-white md:py-32">
      <CodeMesh className="absolute top-16 right-[-4%] w-[min(44vw,560px)] text-serce/45 max-lg:hidden" />
      <div className="relative mx-auto max-w-6xl px-5">
        <Heading title={p.title} accent={p.accent} accentClassName="text-white" />

        <ol className="mt-8 grid items-end gap-6 md:mt-24 md:grid-cols-3">
          {PODIUM.map(({ place, robot, height, order, delay }) => {
            const first = place === 0;
            const gift = site.gifts[place]?.[lang];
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(robot.src)}
                    width={robot.size[0]}
                    height={robot.size[1]}
                    alt=""
                    draggable={false}
                    className={cn("bob w-auto object-contain object-bottom select-none", first ? "h-56 md:h-64" : "h-44 md:h-52")}
                    style={{ animationDelay: `${-delay * 1000}ms` }}
                  />
                </motion.div>
                <motion.div
                  className={cn("flex w-full origin-bottom flex-col rounded-[2rem]", height, first ? "bg-ground" : "border border-white/15 bg-white/8")}
                  variants={{
                    hidden: { clipPath: "inset(100% 0% 0% 0% round 2rem)" },
                    show: { clipPath: "inset(0% 0% 0% 0% round 2rem)", transition: { duration: 1, delay, ease: EASE } },
                  }}
                >
                  <div className="flex flex-1 flex-col p-6 md:max-lg:p-4">
                    <h3 className="text-xl font-bold">{p.places[place]}</h3>
                    <p className="mt-2 text-[2.4rem] leading-none font-bold tracking-[-0.03em] whitespace-nowrap md:mb-5 md:text-[clamp(1.75rem,3.9vw,3.4rem)]">
                      <CountUp value={amounts[place]} /> TL
                    </p>
                    <div className={cn("mt-6 flex items-center gap-3 rounded-2xl p-4 md:mt-auto md:max-lg:flex-col md:max-lg:items-start", first ? "bg-cream text-navy" : "bg-white/8")}>
                      <div className="min-w-0 flex-1">
                        <p>{p.toTeam}</p>
                        <p className="mt-2 text-lg leading-tight font-bold">+ {gift ?? p.giftBox}</p>
                        <p className="leading-snug">{gift ? p.giftOut : p.giftSoon}</p>
                      </div>
                      <GiftBox open={!!gift} ribbon={first ? "#111827" : "#fff"} className="w-20 shrink-0 md:max-lg:w-14" />
                    </div>
                  </div>
                </motion.div>
              </motion.li>
            );
          })}
        </ol>

        <h3 className="mt-14 text-3xl md:mt-24 font-bold tracking-tight md:text-4xl">{p.specialTitle}</h3>
        <motion.ul
          className="mt-6 grid gap-x-10 md:mt-8 sm:grid-cols-2 lg:grid-cols-4"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ staggerChildren: 0.07 }}
        >
          {p.special.map(([title, text], i) => (
            <motion.li
              key={i}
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
        <p className="mt-4 text-white/75">{p.specialNote}</p>

        <div className="mt-8 grid items-center md:mt-16 gap-6 rounded-[2rem] bg-cream p-7 text-navy lg:grid-cols-[30rem_1fr] lg:gap-12 md:px-12 md:py-8">
          <motion.div
            className="mx-auto w-full max-w-[30rem]"
            initial={{ y: 40, scale: 0.85, opacity: 0 }}
            whileInView={{ y: 0, scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: "spring", stiffness: 170, damping: 16 }}
          >
            <CertificateScene />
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
