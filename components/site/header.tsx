"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/lib/site.config";
import { cn, asset } from "@/lib/utils";
import { EASE, PillLink } from "./primitives";
import { toggleTheme, useLang } from "./providers";

const SECTIONS = ["about", "stages", "dates", "prizes", "jury", "faq"] as const;

export function Header() {
  const { lang, t, toggleLang } = useLang();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();

  // Aşağı inerken çekilir, yukarı çıkınca geri gelir
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - prev) < 4) return;
    setHidden(y > prev && y > window.innerHeight);
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const icon = "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted";
  const cta = site.applyUrl ? { href: site.applyUrl, label: t.ui.apply } : { href: "#dates", label: t.ui.seeDates };

  return (
    <>
      <motion.header
        className="fixed inset-x-3 top-3 z-50 mx-auto max-w-6xl focus-within:!transform-none"
        animate={{ y: hidden && !open ? "-140%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="relative flex h-16 items-center gap-1 overflow-hidden rounded-full border bg-background pr-2 pl-5">
          <a href="#top" aria-label={t.ui.home} className="mr-auto shrink-0" onClick={() => setOpen(false)}>
            {/* eslint-disable @next/next/no-img-element */}
            <img src={asset("/logo/serce-akademi-light.webp")} width={1992} height={487} alt="" className="h-9 w-auto dark:hidden" />
            <img src={asset("/logo/serce-akademi-dark.webp")} width={1992} height={487} alt="" className="hidden h-9 w-auto dark:block" />
          </a>
          <nav className="hidden items-center lg:flex">
            {SECTIONS.map((s) => (
              <a key={s} href={`#${s}`} className="rounded-full px-3.5 py-2.5 text-[15px] font-semibold transition-colors hover:bg-muted">
                {t.nav[s]}
              </a>
            ))}
          </nav>
          <button type="button" onClick={toggleLang} aria-label={t.ui.lang} className={cn(icon, "text-sm font-bold")}>
            {lang === "tr" ? "EN" : "TR"}
          </button>
          <button
            type="button"
            aria-label={t.ui.theme}
            className={icon}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
            }}
          >
            <Moon className="size-5 dark:hidden" />
            <Sun className="hidden size-5 dark:block" />
          </button>
          <PillLink href={cta.href} className="ml-1 hidden px-5 text-[15px] sm:inline-flex">
            {cta.label}
          </PillLink>
          <button
            type="button"
            className={cn(icon, "lg:hidden")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.ui.close : t.ui.menu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <motion.span aria-hidden style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-serce" />
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 flex flex-col justify-center overflow-y-auto bg-background px-8 pt-24 pb-10 lg:hidden"
            initial={{ clipPath: "circle(0% at 90% 5%)" }}
            animate={{ clipPath: "circle(150% at 90% 5%)" }}
            exit={{ clipPath: "circle(0% at 90% 5%)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <nav className="flex flex-col">
              {SECTIONS.map((s, i) => (
                <motion.a
                  key={s}
                  href={`#${s}`}
                  onClick={() => setOpen(false)}
                  className="py-2.5 text-4xl font-bold tracking-[-0.03em]"
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: EASE }}
                >
                  {t.nav[s]}
                </motion.a>
              ))}
            </nav>
            <PillLink href={cta.href} className="mt-8 self-start" onClick={() => setOpen(false)}>
              {cta.label}
            </PillLink>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
