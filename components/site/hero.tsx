"use client";

import { motion } from "motion/react";
import { ArrowDown, ArrowRight } from "lucide-react";
import PerspectiveTunnelHero from "@/components/ui/perspective-tunnel-hero";
import type { RobotPose } from "@/lib/robots";
import { site } from "@/lib/site.config";
import { cn } from "@/lib/utils";
import { ApplyStatus } from "./apply-status";
import { BlockCard, PythonCard, type ProgramName } from "./code-cards";
import { CodeMesh } from "./code-mesh";
import { Boxed, EASE, Gear, type GearName, LiveRobot, PillLink, Robot } from "./primitives";
import { useLang } from "./providers";

// Sosyal medya şablonlarındaki kart zeminleri. Turuncu zeminde çizim beyaz panelde durur.
const TONES = {
  white: "bg-white text-navy",
  navy: "bg-navy text-white dark:ring-1 dark:ring-white/25",
  cream: "bg-cream text-navy",
  orange: "bg-ground text-white ring-2 ring-white/80 dark:ring-0",
};

type CardStyle =
  | { art: { robot: RobotPose } | { gear: GearName }; tone: keyof typeof TONES }
  | { code: ProgramName | "blocks" };

// Başlıklar lib/content.ts içindeki hero.cards ile aynı sırada.
const CARDS: CardStyle[] = [
  { art: { gear: "arduino" }, tone: "white" },
  { code: "led" },
  { art: { gear: "modelleme" }, tone: "orange" },
  { code: "blocks" },
  { art: { robot: "heart" }, tone: "navy" },
  { code: "motor" },
  { art: { gear: "model3d" }, tone: "cream" },
  { art: { robot: "idea" }, tone: "white" },
  { art: { gear: "hediye" }, tone: "navy" },
];

function TunnelArt({ card, title, index }: { card: CardStyle; title: string; index: number }) {
  const { t } = useLang();
  if ("code" in card) {
    return card.code === "blocks" ? (
      <BlockCard title={title} labels={t.hero.blocks} delay={index * 250} />
    ) : (
      <PythonCard program={card.code} file={title} delay={index * 250} />
    );
  }
  const { art, tone } = card;
  return (
    <div className={cn("flex h-full flex-col overflow-hidden rounded-3xl", TONES[tone])}>
      <p className="px-[9%] pt-[9%] text-lg leading-tight font-bold tracking-tight md:text-2xl">{title}</p>
      <div className="relative mt-2 min-h-0 flex-1">
        {"robot" in art ? (
          <Robot pose={art.robot} eager className="absolute inset-x-0 bottom-[6%] mx-auto h-[92%] w-[88%]" />
        ) : (
          <div className={cn("absolute inset-x-[7%] top-0 bottom-[7%]", tone === "orange" && "rounded-2xl bg-white p-[4%]")}>
            <Gear name={art.gear} eager className="size-full" />
          </div>
        )}
      </div>
    </div>
  );
}

export function Hero() {
  const { t } = useLang();
  const h = t.hero;

  return (
    <section id="top">
      <PerspectiveTunnelHero
        background={
          <>
            <CodeMesh className="absolute -bottom-10 -left-16 w-[min(46vw,620px)] text-(--hero-mesh) max-md:hidden" />
            <CodeMesh className="absolute top-24 -right-[15vw] w-[34vw] text-(--hero-mesh) max-md:hidden" />
          </>
        }
        cards={CARDS.map((card, i) => ({
          key: String(i),
          node: <TunnelArt card={card} title={h.cards[i]} index={i} />,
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
              <ApplyStatus />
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
