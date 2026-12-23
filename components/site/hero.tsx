"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import PerspectiveTunnelHero from "@/components/ui/perspective-tunnel-hero";
import type { RobotPose } from "@/lib/robots";
import { site } from "@/lib/site.config";
import { cn } from "@/lib/utils";
import { CodeMesh } from "./code-mesh";
import { Boxed, EASE, LiveRobot, PillLink, Robot } from "./primitives";
import { useLang } from "./providers";

const POSES: RobotPose[] = ["think", "balance", "idea", "salute", "meditate", "heart", "flex", "run", "star", "cheer"];

// Sosyal medya şablonlarındaki kart zeminleri. Turuncu zeminde robot beyaz daire içinde durur.
const TONES = [
  "bg-white text-navy",
  "bg-navy text-white dark:ring-1 dark:ring-white/25",
  "bg-cream text-navy",
  "bg-ground text-white ring-2 ring-white/80 dark:ring-0",
];

function PoseCard({ pose, title, tone }: { pose: RobotPose; title: string; tone: number }) {
  const orange = tone === 3;
  return (
    <div className={cn("flex h-full flex-col overflow-hidden rounded-3xl", TONES[tone])}>
      <p className="px-[9%] pt-[9%] text-xl leading-tight font-bold tracking-tight md:text-2xl">{title}</p>
      <div className="relative mt-2 min-h-0 flex-1">
        {orange && <span className="absolute inset-x-[10%] bottom-[5%] aspect-square rounded-full bg-white" />}
        <Robot pose={pose} eager className={cn("absolute inset-x-0 mx-auto w-[88%]", orange ? "bottom-[9%] h-[80%]" : "bottom-[6%] h-[92%]")} />
      </div>
    </div>
  );
}

export function Hero() {
  const { lang, t } = useLang();
  const h = t.hero;
  const deadline = site.dates.apply?.[lang];

  return (
    <section id="top">
      <PerspectiveTunnelHero
        background={
          <>
            <CodeMesh className="absolute -bottom-10 -left-16 w-[min(46vw,620px)] text-(--hero-mesh) max-md:hidden" />
            <CodeMesh className="absolute top-24 -right-[15vw] w-[34vw] text-(--hero-mesh) max-md:hidden" />
          </>
        }
        cards={POSES.map((pose, i) => ({
          key: pose,
          node: <PoseCard pose={pose} title={h.cards[i]} tone={i % 4} />,
        }))}
        title={
          <div className="flex flex-col items-center text-center">
            <h1 className="text-[clamp(3.4rem,min(9vw,16svh),8.5rem)] leading-[0.94] font-bold tracking-[-0.04em]">
              {h.title.map((word, i) => (
                <span key={word} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1, delay: 0.15 + i * 0.1, ease: EASE }}
                  >
                    {i === 1 ? <Boxed delay={0.7} onMount>{word}</Boxed> : word}{" "}
                  </motion.span>
                </span>
              ))}
            </h1>
            <motion.div
              className="mt-7 flex flex-col items-center gap-4"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
            >
              <p className="rounded-full bg-navy px-5 py-2.5 text-base font-semibold text-white dark:bg-white/10">
                {site.year} · {deadline ? `${h.deadline}: ${deadline}` : h.status}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {site.applyUrl && (
                  <PillLink href={site.applyUrl} tone="white">
                    {t.ui.apply}
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                  </PillLink>
                )}
                <PillLink href="#stages" tone={site.applyUrl ? "navy" : "white"}>
                  {t.ui.howItWorks}
                </PillLink>
                {site.guideUrl && (
                  <PillLink href={site.guideUrl} tone="navy">
                    {t.ui.guide}
                  </PillLink>
                )}
              </div>
            </motion.div>
          </div>
        }
        outro={
          <div className="flex max-w-6xl flex-col items-center gap-6 md:flex-row md:gap-14">
            <div className="relative aspect-square w-[min(80vw,42svh)] shrink-0 rounded-full bg-white md:w-[min(36vw,56svh)]">
              <LiveRobot poses={["hips", "flex", "cheer"]} eager className="absolute inset-x-[9%] top-[8%] h-[82%]" />
            </div>
            <div className="max-md:text-center">
              <p className="text-[clamp(2.2rem,5.4vw,4.75rem)] leading-[1.04] font-bold tracking-[-0.03em]">
                {h.themeA} <Boxed>{h.themeB}</Boxed>
              </p>
              <p className="mt-6 max-w-lg rounded-3xl bg-cream p-5 text-left text-lg leading-relaxed text-navy dark:bg-white/8 dark:text-white dark:ring-1 dark:ring-white/15">
                {h.themeText}
              </p>
            </div>
          </div>
        }
        prompt={
          <span className="flex items-center gap-2 text-lg font-bold">
            {h.scroll}
            <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}>
              <ArrowDown className="size-5" />
            </motion.span>
          </span>
        }
      />
    </section>
  );
}
