"use client";

import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Keyboard, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ArrowCallout } from "@/components/ui/xevrion-arrow-callout";
import { cn } from "@/lib/utils";
import { Heading, RobotPoses } from "./primitives";
import { useLang } from "./providers";

type Dir = "up" | "down" | "left" | "right";
type Status = "idle" | "running" | "crash" | "short" | "win";

const COLS = 5;
const ROWS = 4;
const START = { x: 0, y: 3 };
const GOAL = { x: 4, y: 0 };
const WALLS = ["2,3", "1,1", "3,1"];
const MAX = 10;
const STEP: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const ICON = { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight };
const DIRS: Dir[] = ["left", "up", "down", "right"];
const KEYS: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

const POSE = { idle: "hips", running: "run", crash: "shrug", short: "think", win: "jump" } as const;
const POSES = Object.values(POSE);

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Playground() {
  const { t } = useLang();
  const p = t.play;
  const nextId = useRef(0);
  const runId = useRef(0);
  const runButton = useRef<HTMLButtonElement>(null);
  const shake = useAnimationControls();
  const [program, setProgram] = useState<{ id: number; dir: Dir }[]>([]);
  const [pos, setPos] = useState(START);
  const [active, setActive] = useState(-1);
  const [status, setStatus] = useState<Status>("idle");
  const running = status === "running";
  const zone = useRef<HTMLElement>(null);
  const hovering = useRef(false);
  const [pressed, setPressed] = useState<Dir | null>(null);

  useEffect(
    () => () => {
      runId.current++;
    },
    [],
  );

  const rewind = () => {
    runId.current++;
    setPos(START);
    setActive(-1);
    setStatus("idle");
  };

  const add = (dir: Dir) => {
    if (running || program.length >= MAX) return;
    rewind();
    setProgram((q) => [...q, { id: nextId.current++, dir }]);
  };

  const run = async () => {
    if (running || !program.length) return;
    const id = ++runId.current;
    setStatus("running");
    setActive(-1);
    let at = START;
    setPos(at);
    await wait(350);
    for (let i = 0; i < program.length; i++) {
      if (runId.current !== id) return;
      setActive(i);
      const [dx, dy] = STEP[program[i].dir];
      const next = { x: at.x + dx, y: at.y + dy };
      const blocked = next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS || WALLS.includes(`${next.x},${next.y}`);
      if (blocked) {
        setStatus("crash");
        shake.start({ x: [0, dx * 14 - dy * 6, -8, 6, 0], transition: { duration: 0.4 } });
        return;
      }
      at = next;
      setPos(at);
      await wait(430);
      if (runId.current !== id) return;
      if (at.x === GOAL.x && at.y === GOAL.y) return setStatus("win");
    }
    setStatus("short");
  };

  const undo = () => {
    if (running || !program.length) return;
    rewind();
    setProgram((q) => q.slice(0, -1));
  };

  const clear = () => {
    rewind();
    setProgram([]);
  };

  // Klavye: yön tuşları komut ekler, Enter çalıştırır, Backspace son komutu siler,
  // Escape sıfırlar. Sayfanın ok tuşlarıyla kaydırılmasını bozmamak için yalnızca
  // fare oyunun üstündeyken ya da odak oyunun içindeyken dinlenir.
  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKey.current = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!hovering.current && !zone.current?.contains(document.activeElement)) return;
      const dir = KEYS[e.key];
      if (dir) {
        add(dir);
        setPressed(dir);
      } else if (e.key === "Enter") run();
      else if (e.key === "Backspace") undo();
      else if (e.key === "Escape") clear();
      else return;
      e.preventDefault();
    };
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);
  useEffect(() => {
    if (!pressed) return;
    const timer = setTimeout(() => setPressed(null), 160);
    return () => clearTimeout(timer);
  }, [pressed]);

  const pose = POSE[status];

  return (
    <section
      ref={zone}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hovering.current = true;
      }}
      onPointerLeave={() => {
        hovering.current = false;
      }}
      className="on-color overflow-hidden bg-ground py-14 text-white md:py-32"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 md:gap-12 lg:grid-cols-[1fr_1.1fr]">
        {/* Mobilde sıra: başlık, oyun alanı, komutlar. Böylece alan ve tuşlar aynı ekrana sığar. */}
        <div className="max-lg:contents">
          <div>
          <Heading title={p.title} accent={p.accent} accentClassName="text-white" className="text-[clamp(2.2rem,4.6vw,3.75rem)] leading-[1.04]" />
          <p className="mt-6 max-w-md text-xl leading-snug font-bold">{p.text}</p>
          <p className="mt-4 hidden max-w-md gap-3 leading-snug [@media(hover:hover)]:flex">
            <Keyboard aria-hidden className="mt-0.5 size-6 shrink-0" />
            {p.keys}
          </p>
          </div>

          <div className="rounded-[2rem] bg-cream p-5 text-navy max-lg:order-3 sm:p-6 lg:mt-8">
            <h3 className="font-bold">{p.program}</h3>
            <ol className="mt-3 flex min-h-11 flex-wrap content-start gap-2 lg:min-h-[6.25rem]">
              <AnimatePresence initial={false} mode="popLayout">
                {program.map(({ id, dir }, i) => {
                  const Icon = ICON[dir];
                  return (
                    <motion.li
                      key={id}
                      layout
                      initial={{ scale: 0, y: 24 }}
                      animate={{ scale: active === i ? 1.12 : 1, y: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 480, damping: 28 }}
                    >
                      <button
                        type="button"
                        disabled={running}
                        aria-label={`${i + 1}. ${p.dir[dir]}. ${p.remove}`}
                        onClick={() => {
                          rewind();
                          setProgram((q) => q.filter((c) => c.id !== id));
                        }}
                        className={cn(
                          "flex size-11 items-center justify-center rounded-xl text-white transition-colors",
                          active === i ? (status === "crash" ? "bg-red-700" : "bg-ground") : "bg-navy",
                        )}
                      >
                        <Icon className="size-5" strokeWidth={3} />
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {!program.length && <li className="py-2.5 text-[#4b5563]">{p.empty}</li>}
            </ol>

            <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label={p.commands}>
              {DIRS.map((dir) => {
                const Icon = ICON[dir];
                return (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => add(dir)}
                    disabled={running || program.length >= MAX}
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border-2 bg-white text-sm font-bold transition-[scale,border-color] hover:border-ground active:scale-95 disabled:opacity-50",
                      pressed === dir ? "scale-95 border-ground" : "border-navy/15",
                    )}
                  >
                    <Icon className="size-5" strokeWidth={3} />
                    {p.dir[dir]}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                ref={runButton}
                type="button"
                onClick={run}
                disabled={running || !program.length}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-7 font-bold text-white transition-[scale,background-color] hover:bg-[#1f2937] active:scale-[0.97] disabled:bg-[#6b7280]"
              >
                <Play className="size-5 fill-current" />
                {p.run}
              </button>
              <button
                type="button"
                onClick={clear}
                className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-bold hover:bg-navy/8"
              >
                <RotateCcw className="size-5" />
                {p.reset}
              </button>
            </div>
            <ArrowCallout target={runButton} className="mt-7 mb-1 ml-40 text-navy max-lg:hidden">
              {p.callout}
            </ArrowCallout>
          </div>
        </div>

        <div className="max-lg:order-2">
          <div
            role="img"
            aria-label={p.board}
            className="relative rounded-[2rem] bg-white p-3 dark:bg-navy"
          >
            {/* Yükseklik alt dolguyla sabitlenir ve izler minmax(0, 1fr) olur:
                Safari, aspect-ratio'lu ızgara öğelerinde kareleri alanın dışına taşırıyordu. */}
            <div className="relative w-full" style={{ paddingBottom: `${(ROWS / COLS) * 100}%` }}>
            <div
              className="absolute inset-0 grid"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))` }}
            >
            {Array.from({ length: COLS * ROWS }, (_, i) => {
              const x = i % COLS;
              const y = Math.floor(i / COLS);
              const wall = WALLS.includes(`${x},${y}`);
              const goal = x === GOAL.x && y === GOAL.y;
              return (
                <div key={i} className="min-h-0 min-w-0 p-1">
                  <div
                    className={cn(
                      "flex size-full items-center justify-center rounded-2xl",
                      wall ? "bg-navy font-mono text-lg font-bold text-white dark:bg-white dark:text-navy" : "bg-muted",
                      goal && "bg-serce/25 dark:bg-serce/30",
                    )}
                  >
                    {wall && "{ }"}
                    {goal && status !== "win" && <Cup />}
                  </div>
                </div>
              );
            })}
            </div>
            </div>
            <div className="pointer-events-none absolute inset-3">
              <motion.div
                className="absolute top-0 left-0 flex items-end justify-center"
                style={{ width: `${100 / COLS}%`, height: `${100 / ROWS}%` }}
                initial={false}
                animate={{ x: `${pos.x * 100}%`, y: `${pos.y * 100}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <motion.div animate={shake} className="flex size-full items-end justify-center pb-[8%]">
                  <RobotPoses poses={POSES} active={pose} className="h-[92%] w-full" />
                </motion.div>
              </motion.div>
              {status === "win" && <Burst />}
            </div>
          </div>
          <p aria-live="polite" className="mt-4 text-center text-lg font-bold lg:mt-5 lg:text-xl">
            {p[status]}
          </p>
        </div>
      </div>
    </section>
  );
}

function Cup() {
  return (
    <svg viewBox="0 0 24 24" className="size-1/2 text-ground" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path fill="currentColor" d="M7 3h10v7a5 5 0 0 1-10 0z" />
      <path d="M7 5H3.5v1.5A3.5 3.5 0 0 0 7 10M17 5h3.5v1.5A3.5 3.5 0 0 1 17 10M12 15v4M8 21h8" />
    </svg>
  );
}

/** Kupadan dağılan düğümler */
function Burst() {
  return (
    <div className="absolute top-[12%] right-[10%]" aria-hidden>
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const r = 110 + (i % 3) * 60;
        return (
          <motion.span
            key={i}
            className={cn("absolute rounded-full border-[4px] border-serce bg-white", i % 2 ? "size-3.5" : "size-5")}
            initial={{ x: 0, y: 0, scale: 0 }}
            animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, scale: [0, 1.2, 0] }}
            transition={{ duration: 1.3, ease: "easeOut", delay: (i % 4) * 0.04 }}
          />
        );
      })}
    </div>
  );
}
