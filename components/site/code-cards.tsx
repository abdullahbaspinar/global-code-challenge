"use client";

import { Flag } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { RobotPoses } from "./primitives";

/**
 * Yaz, çalıştır, baştan başla döngüsü. `step` yazılan harf (ya da blok) sayısı;
 * hepsi yazılınca `running` açılır ve kartın altındaki sonuç canlanır.
 */
function useCodeLoop(ref: RefObject<HTMLElement | null>, steps: number, speed: number, hold: number, delay: number) {
  const seen = useInView(ref);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!seen || reduce) return;
    const timer =
      step < steps
        ? setTimeout(() => setStep((s) => s + 1), step === 0 ? speed + delay : speed)
        : running
          ? setTimeout(() => {
              setRunning(false);
              setStep(0);
            }, hold)
          : setTimeout(() => setRunning(true), 350);
    return () => clearTimeout(timer);
  }, [seen, reduce, step, running, steps, speed, hold, delay]);

  return { step: reduce ? steps : step, running };
}

// k: anahtar kelime, f: fonksiyon, v: değer. Lacivert zeminde turuncu yazı kullanılmaz.
const COLOR = { k: "text-sky-300", f: "text-emerald-300", v: "text-pink-300", p: "" };
type Token = [text: string, kind?: keyof typeof COLOR];

function Led({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 80 80" className="h-full" fill="none" strokeLinecap="round">
      <path d="M34 56v18M46 56v13" stroke="#9ca3af" strokeWidth="3" />
      <g className={on ? "led-blink" : "opacity-30"}>
        <circle cx="40" cy="32" r="28" fill="#f87171" opacity=".35" />
        <path d="M27 52V32a13 13 0 0 1 26 0v20Z" fill="#ef4444" />
        <rect x="23" y="50" width="34" height="6" rx="3" fill="#b91c1c" />
        <path d="M33 32a7 7 0 0 1 6-7" stroke="#fff" strokeWidth="3" />
      </g>
    </svg>
  );
}

function Car({ on }: { on: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 100 60"
      className="h-[78%]"
      initial={false}
      animate={{ x: on ? "55%" : "-55%" }}
      transition={on ? { duration: 2.8, ease: "linear" } : { duration: 0.5, ease: "easeOut" }}
    >
      <rect x="22" y="4" width="34" height="13" rx="3" fill="#0f8b8d" />
      <rect x="8" y="14" width="84" height="22" rx="8" fill="#e8750e" />
      <rect x="82" y="19" width="12" height="8" rx="3" fill="#fde047" />
      {[28, 72].map((cx) => (
        <g key={cx} className={cn("origin-center [transform-box:fill-box]", on && "animate-spin")}>
          <circle cx={cx} cy="42" r="15" fill="#111827" stroke="#fff" strokeWidth="2" />
          <circle cx={cx} cy="42" r="7" fill="#f5b700" />
          <path d={`M${cx - 7} 42h14M${cx} 35v14`} stroke="#111827" strokeWidth="3" />
        </g>
      ))}
    </motion.svg>
  );
}

export type ProgramName = "led" | "motor";

const PROGRAMS: Record<ProgramName, { Result: (p: { on: boolean }) => React.ReactNode; lines: Token[][] }> = {
  led: {
    Result: Led,
    lines: [
      [["from", "k"], [" machine "], ["import", "k"], [" Pin"]],
      [["led = "], ["Pin", "f"], ["("], ["13", "v"], [", Pin.OUT)"]],
      [["while", "k"], [" "], ["True", "v"], [":"]],
      [["    led."], ["toggle", "f"], ["()"]],
      [["    "], ["sleep", "f"], ["("], ["0.5", "v"], [")"]],
    ],
  },
  motor: {
    Result: Car,
    lines: [
      [["left = "], ["Motor", "f"], ["("], ['"A"', "v"], [")"]],
      [["right = "], ["Motor", "f"], ["("], ['"B"', "v"], [")"]],
      [["while", "k"], [" "], ["True", "v"], [":"]],
      [["    left."], ["run", "f"], ["("], ["80", "v"], [")"]],
      [["    right."], ["run", "f"], ["("], ["80", "v"], [")"]],
    ],
  },
};

/** Kod editörü: Python satırları harf harf yazılır, bitince alttaki devre çalışır. */
export function PythonCard({ program, file, delay = 0 }: { program: ProgramName; file: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { lines, Result } = PROGRAMS[program];
  const total = lines.reduce((n, line) => n + line.reduce((m, [text]) => m + text.length, 0), 0);
  const { step, running } = useCodeLoop(ref, total, 42, 3200, delay);

  let left = step;
  return (
    <div ref={ref} className="@container flex h-full flex-col overflow-hidden rounded-3xl bg-[#0b1220] text-white ring-1 ring-white/25">
      <div className="flex items-center gap-[1.6cqw] px-[7cqw] pt-[7cqw]">
        {["bg-red-400", "bg-amber-300", "bg-emerald-400"].map((dot) => (
          <span key={dot} className={cn("size-[3cqw] rounded-full", dot)} />
        ))}
        <span className="ml-[2cqw] font-mono text-[4.6cqw] text-white/70">{file}</span>
      </div>
      <div className="mt-[5cqw] px-[7cqw] font-mono text-[5cqw] leading-[1.55] whitespace-pre">
        {lines.map((line, i) => {
          const before = left;
          const length = line.reduce((m, [text]) => m + text.length, 0);
          const caret = before >= 0 && (before < length || (i === lines.length - 1 && before === length));
          return (
            <div key={i} className="h-[1.55em]">
              {line.map(([text, kind = "p"], j) => {
                const shown = text.slice(0, Math.max(0, left));
                left -= text.length;
                return shown && <span key={j} className={COLOR[kind]}>{shown}</span>;
              })}
              {caret && <span className="inline-block h-[1.05em] w-[0.5em] animate-pulse bg-white/80 align-text-bottom" />}
            </div>
          );
        })}
      </div>
      <div className="relative mx-[5cqw] mt-auto mb-[5cqw] flex h-[30cqw] items-center justify-center overflow-hidden rounded-[5cqw] bg-white/10">
        <span className={cn("absolute top-[3cqw] left-[3cqw] size-[3cqw] rounded-full transition-colors", running ? "bg-emerald-400" : "bg-white/30")} />
        <Result on={running} />
      </div>
    </div>
  );
}

const BLOCKS = [
  "bg-[#f5b700] text-navy",
  "bg-ground text-white",
  "ml-[7cqw] bg-blue-500 text-white",
  "ml-[7cqw] bg-violet-500 text-white",
];

/** Blok kodlama: bloklar sırayla yerine oturur, bitince maskot zıplar. */
export function BlockCard({ title, labels, delay = 0 }: { title: string; labels: string[]; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { step, running } = useCodeLoop(ref, labels.length, 520, 3200, delay);

  return (
    <div ref={ref} className="@container flex h-full flex-col overflow-hidden rounded-3xl bg-white text-navy">
      <p className="px-[8cqw] pt-[8cqw] text-[8cqw] leading-tight font-bold tracking-tight">{title}</p>
      <div className="mt-[4cqw] flex flex-col items-start gap-[1.6cqw] px-[8cqw]">
        {labels.map((label, i) => (
          <motion.span
            key={i}
            initial={false}
            animate={i < step ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: -8, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            className={cn("flex items-center gap-[2cqw] rounded-[2.6cqw] px-[4cqw] py-[1.8cqw] text-[5.2cqw] font-bold whitespace-nowrap", BLOCKS[i % BLOCKS.length])}
          >
            {i === 0 && <Flag className="size-[5.5cqw] fill-green-600 text-green-700" />}
            {label}
          </motion.span>
        ))}
      </div>
      <div className="relative mx-[5cqw] mt-auto mb-[5cqw] h-[36cqw] overflow-hidden rounded-[5cqw] bg-cream">
        <motion.div
          className="absolute inset-x-0 bottom-0 mx-auto h-[90%] w-[42%]"
          animate={running ? { y: [0, "-12%", 0] } : { y: 0 }}
          transition={running ? { duration: 0.6, repeat: Infinity } : { duration: 0.2 }}
        >
          <RobotPoses poses={["hips", "jump"]} active={running ? "jump" : "hips"} eager className="size-full" />
        </motion.div>
      </div>
    </div>
  );
}
