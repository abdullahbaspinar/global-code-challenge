"use client";

import { Atom, CalendarClock, GraduationCap, HandHeart, HeartHandshake, Lightbulb, ShieldCheck, Trophy } from "lucide-react";
import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { RobotPose } from "@/lib/robots";
import { site } from "@/lib/site.config";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { CountUp, EASE, Heading, RobotPoses } from "./primitives";
import { useLang } from "./providers";

const VALUE_ICONS = [HandHeart, Lightbulb, ShieldCheck, Atom];
const VALUE_POSES: RobotPose[] = ["heart", "idea", "ok", "think"];

const rise = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };

/** Son başvuruya kalan gün. Sayfa statik üretildiği için tarayıcıda hesaplanır. */
function useDaysLeft(deadline: string | null) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    if (!deadline) return;
    const left = Math.ceil((new Date(`${deadline}T23:59:59+03:00`).getTime() - Date.now()) / 86_400_000);
    setDays(left > 0 ? left : null);
  }, [deadline]);
  return days;
}

/** Girişin alt kenarına binen dört bilgi kartı. */
function KeyFacts() {
  const { lang, t } = useLang();
  const k = t.about.key;
  const days = useDaysLeft(site.applyDeadline);
  const cards = [
    { icon: CalendarClock, label: k.deadline, value: site.dates.applyLast?.[lang] ?? t.ui.soon, note: days && `${days} ${k.daysLeft}` },
    { icon: HeartHandshake, label: k.theme, value: k.themeValue },
    { icon: GraduationCap, label: k.who, value: k.whoValue, note: k.whoNote },
    { icon: Trophy, label: k.prize, value: <><CountUp value={site.prizes.total} />₺ +</> },
  ];
  return (
    <motion.dl
      className="relative z-20 -mt-10 grid grid-cols-2 gap-3 md:-mt-14 md:gap-4 lg:grid-cols-4"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.1 }}
      transition={{ staggerChildren: 0.09 }}
    >
      {cards.map(({ icon: Icon, label, value, note }, i) => (
        <motion.div
          key={i} // metne bağlı anahtar, dil değişince kartı gizli bırakır
          variants={rise}
          className={cn(
            "rounded-3xl p-4 shadow-xl shadow-navy/10 md:p-6",
            i === 0 ? "bg-navy text-white dark:bg-ground" : "bg-white text-navy dark:bg-[#1f2937] dark:text-white dark:ring-1 dark:ring-white/15",
          )}
        >
          <dt className="flex items-center gap-2 font-semibold">
            <Icon aria-hidden className={cn("size-5 shrink-0", i > 0 ? "text-serce" : "text-serce dark:text-white")} />
            {label}
          </dt>
          <dd className="mt-2 text-lg leading-tight font-bold tracking-tight md:text-2xl">
            {value}
            {note && <span className="mt-1 block text-base font-medium tracking-normal opacity-80">{note}</span>}
          </dd>
        </motion.div>
      ))}
    </motion.dl>
  );
}

/** Tek parça şerit: turuncu bölme sırayla gezer, maskot üstünde onunla zıplar. */
function ValueStrip() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const robot = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const count = t.about.values.length;

  useEffect(() => {
    if (!seen || held || reduce) return;
    const loop = setInterval(() => setActive((n) => (n + 1) % count), 3000);
    return () => clearInterval(loop);
  }, [seen, held, reduce, count]);

  useEffect(() => {
    if (reduce || !robot.current) return;
    const run = animate(robot.current, { y: [0, -34, 0] }, { duration: 0.55, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] });
    return () => run.stop();
  }, [active, reduce]);

  return (
    <div ref={ref} className="mt-10 lg:mt-44" onPointerLeave={() => setHeld(false)}>
      <h3 className="mb-5 text-2xl font-bold tracking-tight lg:sr-only">{t.about.valuesTitle}</h3>
      <div className="relative">
        <motion.div
          aria-hidden
          className="absolute bottom-full hidden h-40 w-1/4 lg:block"
          initial={false}
          animate={{ left: `${active * 25}%` }}
          transition={reduce ? { duration: 0 } : { duration: 0.55, ease: "easeInOut" }}
        >
          <div ref={robot} className="size-full">
            <RobotPoses poses={VALUE_POSES} active={VALUE_POSES[active]} className="mx-auto h-full w-36" />
          </div>
        </motion.div>
        <ul className="grid overflow-hidden rounded-3xl border bg-border gap-px sm:grid-cols-2 lg:grid-cols-4">
          {t.about.values.map(([title, text], i) => {
            const Icon = VALUE_ICONS[i];
            const on = i === active;
            return (
              <li
                key={title}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHeld(true);
                  setActive(i);
                }}
                className={cn(
                  "flex gap-4 p-5 transition-colors duration-500 md:p-7 lg:block",
                  on ? "bg-ground text-white" : "bg-background",
                )}
              >
                <Icon aria-hidden className={cn("size-9 shrink-0 transition-colors duration-500 md:size-10", !on && "text-serce")} />
                <div>
                  <h4 className="text-xl font-bold lg:mt-5">{title}</h4>
                  <p className={cn("mt-1 text-lg leading-snug transition-colors duration-500", !on && "text-muted-foreground")}>{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export function About() {
  const { t } = useLang();
  const a = t.about;
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 pb-14 md:pb-32">
      <KeyFacts />
      <div className="mt-14 grid gap-6 md:mt-28 lg:grid-cols-2 lg:gap-16">
        <Heading title={a.title} accent={a.accent} />
        <motion.div
          className="space-y-5 text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        >
          <p>{a.text}</p>
          <p>
            {a.themeBefore} <strong className="font-bold text-foreground">{a.key.themeValue}</strong>
            {a.themeAfter}
          </p>
        </motion.div>
      </div>
      <ValueStrip />
    </section>
  );
}
