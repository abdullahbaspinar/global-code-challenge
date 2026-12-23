"use client";

import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { content, type Content, type Lang } from "@/lib/content";

const LangContext = createContext<{ lang: Lang; t: Content; toggleLang: () => void } | null>(null);

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside <Providers>");
  return value;
}

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("tr");

  useEffect(() => {
    try {
      if (localStorage.getItem("lang") === "en") setLang("en");
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((l) => {
      const next = l === "tr" ? "en" : "tr";
      try {
        localStorage.setItem("lang", next);
      } catch {}
      return next;
    });
  }, []);

  return (
    <LangContext.Provider value={{ lang, t: content[lang], toggleLang }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LangContext.Provider>
  );
}

/** Temayı, tıklanan noktadan açılan bir daireyle değiştirir. */
export function toggleTheme(x: number, y: number) {
  const root = document.documentElement;
  const apply = () => {
    const dark = root.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || calm) return apply();

  const transition = document.startViewTransition(() => flushSync(apply));
  transition.ready
    .then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
}
