"use client";

import { Activity, FlaskConical, Hand, Map as MapIcon } from "lucide-react";
import { motion } from "motion/react";
import { site } from "@/lib/site.config";
import { asset } from "@/lib/utils";
import { EASE, Heading, LiveRobot, NodeDot } from "./primitives";
import { useLang } from "./providers";

const rise = { hidden: { opacity: 0, y: 32 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };
const IDEA_ICONS = [Activity, Hand, MapIcon, FlaskConical];

/** Tema alanları ve şartnamedeki dört örnek proje fikri. */
export function Ideas() {
  const { t } = useLang();
  const d = t.ideas;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 md:pb-32">
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-16">
        <Heading title={d.title} accent={d.accent} />
        <p className="self-end text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">{d.text}</p>
      </div>

      <motion.ul
        className="mt-8 grid gap-4 md:mt-14 md:grid-cols-2 md:gap-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        transition={{ staggerChildren: 0.1 }}
      >
        {d.items.map(([title, problem, solution], i) => {
          const Icon = IDEA_ICONS[i];
          return (
            <motion.li key={i} variants={rise} whileHover={{ y: -6 }} className="group rounded-[2rem] bg-card p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-ground text-white transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <Icon aria-hidden className="size-7" />
                </span>
                <h3 className="text-2xl font-bold tracking-tight">
                  <span className="mr-2 text-muted-foreground">0{i + 1}</span>
                  {title}
                </h3>
              </div>
              <dl className="mt-6 grid gap-4 text-lg leading-snug">
                <div>
                  <dt className="text-sm font-bold tracking-wide text-muted-foreground uppercase">{d.problem}</dt>
                  <dd className="mt-1">{problem}</dd>
                </div>
                <div>
                  <dt className="text-sm font-bold tracking-wide text-muted-foreground uppercase">{d.solution}</dt>
                  <dd className="mt-1 font-semibold">{solution}</dd>
                </div>
              </dl>
            </motion.li>
          );
        })}
      </motion.ul>

      <motion.ul
        className="mt-8 grid gap-x-10 md:mt-14 md:grid-cols-3"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        transition={{ staggerChildren: 0.08 }}
      >
        {d.areas.map(([title, text], i) => (
          <motion.li key={i} variants={rise} className="flex gap-4 border-t py-5">
            <NodeDot className="mt-2" />
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}

/** Şartnamedeki altı yapay zekâ kullanım ilkesi. */
export function AiRules() {
  const { t } = useLang();
  const a = t.ai;
  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 md:pb-32">
      <div className="rounded-[2rem] bg-card p-6 sm:p-8 md:p-12">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <Heading title={a.title} accent={a.accent} className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.05]" />
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{a.text}</p>
          </div>
          <LiveRobot poses={["think", "idea", "ok"]} className="h-44 w-36 max-lg:hidden" />
        </div>
        <motion.ol
          className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          transition={{ staggerChildren: 0.07 }}
        >
          {a.items.map(([title, text], i) => (
            <motion.li key={i} variants={rise} className="border-t border-navy/15 py-5 dark:border-white/15">
              <span className="text-sm font-bold text-accent-word">0{i + 1}</span>
              <h3 className="mt-1 text-xl font-bold">{title}</h3>
              <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

/** Ana sponsor ve sponsor. */
export function Sponsors() {
  const { t } = useLang();
  const s = t.sponsors;
  const links = [null, site.products.E12];
  const logos = [
    { src: "/logo/tagev.webp", width: 657, height: 215 },
    { src: "/logo/e12.webp", width: 287, height: 119 },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 md:pb-32">
      <Heading title={s.title} accent={s.accent} />
      <motion.ul
        className="mt-8 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        transition={{ staggerChildren: 0.12 }}
      >
        {s.items.map(([role, name, text], i) => (
          <motion.li key={i} variants={rise} className={i ? "rounded-[2rem] bg-card p-6 sm:p-8" : "on-color rounded-[2rem] bg-navy p-6 text-white sm:p-8 dark:bg-[#1d2738]"}>
            <div className="mb-6 flex h-28 items-center justify-center rounded-3xl bg-white px-6 sm:h-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(logos[i].src)} width={logos[i].width} height={logos[i].height} alt="" loading="lazy" className="max-h-[70%] w-auto max-w-full object-contain" />
            </div>
            <p className="font-bold">{role}</p>
            <h3 className="mt-2 text-[clamp(2.4rem,5vw,3.5rem)] leading-none font-bold tracking-[-0.03em]">
              {links[i] ? (
                <a href={links[i]!} target="_blank" rel="noreferrer" className="underline-offset-8 hover:underline">
                  {name}
                </a>
              ) : (
                name
              )}
            </h3>
            <p className={i ? "mt-5 text-lg leading-relaxed text-muted-foreground" : "mt-5 text-lg leading-relaxed text-white/80"}>{text}</p>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
}
