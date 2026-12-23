"use client";

import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EASE, Heading } from "./primitives";
import { useLang } from "./providers";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Ölçüt sayısı kadar köşesi olan çokgen. */
const ring = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [Math.round(200 + 165 * Math.cos(a)), Math.round(200 + 165 * Math.sin(a))] as const;
  });

export function Jury() {
  const { t } = useLang();
  const j = t.jury;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.4 });
  const drawn = useInView(ref, { amount: 0.3, once: true });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const count = j.criteria.length;
  const HEX = ring(count);

  // Kullanıcı bir ölçüte dokunana kadar sırayla gezer
  useEffect(() => {
    if (!seen || held || reduce) return;
    const id = setInterval(() => setActive((a) => (a + 1) % count), 2400);
    return () => clearInterval(id);
  }, [seen, held, reduce, count]);

  return (
    <section id="jury" className="mx-auto max-w-6xl px-5 py-14 md:py-32">
      <Heading title={j.title} accent={j.accent} />
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{j.text}</p>

      <div ref={ref} className="mt-9 grid items-center gap-8 md:mt-14 lg:grid-cols-2 lg:gap-20">
        <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-[19rem] md:max-w-md overflow-visible" fill="none" aria-hidden>
          {HEX.flatMap(([x1, y1], a) =>
            HEX.slice(a + 1).map(([x2, y2], k) => {
              const b = a + 1 + k;
              const on = a === active || b === active;
              return (
                <motion.line
                  key={`${a}-${b}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className="stroke-serce"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: drawn ? 1 : 0, strokeWidth: on ? 4 : 1.5, opacity: on ? 1 : 0.35 }}
                  transition={{ pathLength: { duration: 0.9, delay: (a + b) * 0.04 }, default: { duration: 0.35 } }}
                />
              );
            }),
          )}
          {HEX.map(([x, y], i) => (
            <g key={i} onClick={() => { setHeld(true); setActive(i); }} className="cursor-pointer">
              <motion.circle
                cx={x}
                cy={y}
                className="fill-white stroke-serce"
                initial={false}
                animate={{ r: active === i ? 26 : 13, strokeWidth: active === i ? 10 : 6 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
              />
            </g>
          ))}
        </svg>

        <ul>
          {j.criteria.map(([title, text], i) => (
            <li key={title}>
              <button
                type="button"
                aria-expanded={active === i}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  setHeld(true);
                  setActive(i);
                }}
                onFocus={() => {
                  setHeld(true);
                  setActive(i);
                }}
                onClick={() => {
                  setHeld(true);
                  setActive(i);
                }}
                className="block w-full py-2 text-left"
              >
                <span className={cn("block text-[clamp(1.35rem,2.4vw,1.9rem)] leading-tight font-bold tracking-[-0.02em] transition-[color,opacity] duration-300", active === i ? "text-accent-word" : "opacity-55")}>
                  {title}
                </span>
                <motion.span
                  className="block overflow-hidden text-lg text-muted-foreground"
                  initial={false}
                  animate={{ height: active === i ? "auto" : 0, opacity: active === i ? 1 : 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  {text}
                </motion.span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <h3 className="mt-10 text-3xl md:mt-20 font-bold tracking-tight">{j.membersTitle}</h3>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {j.members.map(([title, text]) => (
          <li key={title} className="rounded-3xl bg-card p-6">
            <h4 className="text-xl font-bold">{title}</h4>
            <p className="mt-1 text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
