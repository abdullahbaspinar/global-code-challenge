"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site.config";
import { CountUp, EASE, NodeDot } from "./primitives";
import { useLang } from "./providers";

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function About() {
  const { t } = useLang();
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = t.about.text.split(" ");
  const facts = [
    { value: <CountUp value={2} />, label: t.about.facts.stages },
    { value: "2-4", label: t.about.facts.team },
    { value: <CountUp value={site.prizes.total} />, label: t.about.facts.prize },
  ];

  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-14 md:py-36">
      <p ref={ref} className="text-[clamp(1.8rem,4.2vw,3.5rem)] leading-[1.18] font-bold tracking-[-0.025em]">
        {words.map((w, i) => (
          <Word key={`${w}-${i}`} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
        ))}
      </p>

      <dl className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:mt-28 md:grid-cols-[1fr_1fr_1.9fr] md:gap-10">
        {facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end max-md:last:col-span-2">
            <dt className="mt-2 text-lg leading-snug text-muted-foreground md:mt-3">{f.label}</dt>
            <dd className="text-[clamp(3.6rem,8.5vw,7rem)] leading-none font-bold tracking-[-0.045em] text-accent-word">{f.value}</dd>
          </div>
        ))}
      </dl>

      <motion.ul
        className="relative mt-10 grid grid-cols-2 gap-x-5 gap-y-8 md:mt-28 md:gap-8 lg:grid-cols-4"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        transition={{ staggerChildren: 0.14 }}
      >
        <motion.span
          aria-hidden
          className="absolute top-[9px] left-2 hidden h-[2.5px] w-3/4 origin-left bg-serce/50 lg:block"
          variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.1, ease: EASE } } }}
        />
        {t.about.values.map(([title, text]) => (
          <motion.li
            key={title}
            className="relative"
            variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}
          >
            <NodeDot className="block size-5 border-[5px]" />
            <h3 className="mt-3 text-lg md:mt-5 md:text-xl font-bold">{title}</h3>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
