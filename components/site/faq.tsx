"use client";

import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { EASE, Heading, LiveRobot } from "./primitives";
import { useLang } from "./providers";

export function Faq() {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto grid max-w-6xl gap-7 px-5 pt-2 pb-14 md:gap-12 md:pt-0 md:pb-32 lg:grid-cols-[1fr_1.7fr]">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <Heading title={t.faq.title} accent={t.faq.accent} />
        <LiveRobot poses={["think", "shrug", "idea"]} className="mt-10 hidden h-80 w-64 lg:block" />
      </div>
      <ul className="border-t">
        {t.faq.items.map(([q, a], i) => {
          const on = open === i;
          return (
            <li key={i} className="border-b">
              <h3>
                <button
                  type="button"
                  id={`faq-q-${i}`}
                  aria-expanded={on}
                  aria-controls={`faq-a-${i}`}
                  onClick={() => setOpen(on ? null : i)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left text-xl font-bold"
                >
                  {q}
                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ rotate: on ? 45 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-serce"
                  >
                    <Plus className="size-5" strokeWidth={3} />
                  </motion.span>
                </button>
              </h3>
              <motion.div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                inert={!on}
                className="overflow-hidden"
                initial={false}
                animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="max-w-2xl pb-6 text-lg leading-relaxed text-muted-foreground">{a}</p>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
