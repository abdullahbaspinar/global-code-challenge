"use client";

import { motion, useInView, animate } from "motion/react";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { ROBOTS, type RobotPose } from "@/lib/robots";
import { cn, asset } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export const EASE = [0.16, 1, 0.3, 1] as const;

export function Robot({ pose, className, eager }: { pose: RobotPose; className?: string; eager?: boolean }) {
  const [width, height] = ROBOTS[pose];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(`/robot/${pose}.webp`)}
      width={width}
      height={height}
      alt=""
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      className={cn("object-contain select-none", className)}
    />
  );
}

/** public/gear içindeki robotik çizimleri; hareketleri SVG'nin kendi içindedir. */
export type GearName = "arduino" | "modelleme" | "model3d" | "hediye";

export function Gear({ name, className, eager }: { name: GearName; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(`/gear/${name}.svg`)}
      width={240}
      height={240}
      alt=""
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      className={cn("object-contain select-none", className)}
    />
  );
}

/**
 * Aynı yerde duran pozlar; yalnızca `active` görünür. Hepsi önceden yüklendiği
 * için geçişte boşluk olmaz. Poz değişince robot çömelip yaylanarak kalkar.
 */
export function RobotPoses({
  poses,
  active,
  className,
  eager,
}: {
  poses: readonly RobotPose[];
  active: RobotPose;
  className?: string;
  eager?: boolean;
}) {
  const body = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce || !body.current) return;
    const run = animate(
      body.current,
      { scaleY: [0.84, 1.05, 0.98, 1], scaleX: [1.1, 0.97, 1.01, 1] },
      { duration: 0.6, times: [0, 0.4, 0.7, 1], ease: "easeOut" },
    );
    return () => run.stop();
  }, [active, reduce]);

  return (
    <div className={cn("relative", className)}>
      <div ref={body} className="absolute inset-0 origin-bottom">
        {poses.map((pose) => (
          <Robot
            key={pose}
            pose={pose}
            eager={eager}
            className={cn("absolute inset-0 size-full object-bottom", pose !== active && "opacity-0")}
          />
        ))}
      </div>
    </div>
  );
}

/** Ekrandayken pozları sırayla gezen, dokununca zıplayan maskot. */
export function LiveRobot({
  poses,
  every = 2600,
  delay = 0,
  className,
  eager,
}: {
  poses: readonly RobotPose[];
  every?: number;
  delay?: number;
  className?: string;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const count = poses.length;

  useEffect(() => {
    if (!seen || reduce || count < 2) return;
    let loop: ReturnType<typeof setInterval>;
    const next = () => setI((n) => (n + 1) % count);
    const start = setTimeout(() => {
      next();
      loop = setInterval(next, every);
    }, every + delay);
    return () => {
      clearTimeout(start);
      clearInterval(loop);
    };
  }, [seen, reduce, count, every, delay]);

  const hop = () => {
    if (reduce || !ref.current) return;
    setI((n) => (n + 1) % count);
    animate(ref.current, { y: [0, -36, 0] }, { duration: 0.55, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] });
  };

  return (
    <div ref={ref} aria-hidden onClick={hop} className={className}>
      <RobotPoses poses={poses} active={poses[i]} eager={eager} className="size-full" />
    </div>
  );
}

/** Logodaki halka düğüm: madde işareti ve ilerleme noktası. */
export function NodeDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("inline-block size-3.5 shrink-0 rounded-full border-[3.5px] border-serce bg-white", className)} />;
}

export function NodeList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <NodeDot className="mt-1.5" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Başlık satırı satır maskenin altından yükselir. */
export function Heading({
  title,
  accent,
  className,
  accentClassName = "text-accent-word",
}: {
  title: string;
  accent?: string;
  className?: string;
  accentClassName?: string;
}) {
  const lines = accent ? [title, accent] : [title];
  return (
    <motion.h2
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.1 }}
      className={cn("text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.03em]", className)}
    >
      {lines.map((line, i) => (
        <span key={i} className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
          <motion.span
            className={cn("block", i === 1 && accentClassName)}
            variants={{ hidden: { y: "115%" }, show: { y: 0, transition: { duration: 0.9, ease: EASE } } }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.h2>
  );
}

/** Rehber kapağındaki kutulu kelime: beyaz kutu soldan açılır. */
export function Boxed({
  children,
  className,
  delay = 0,
  onMount,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Sayfa açılışında görünen başlık için: kaydırmayı beklemez */
  onMount?: boolean;
}) {
  return (
    // Görünürlüğü kutunun kendisi değil dış sarmalayıcı izler: scaleX(0) olan
    // öğenin alanı sıfırdır ve IntersectionObserver onu kaçırabilir.
    <motion.span
      className={cn("relative inline-block px-[0.16em]", className)}
      initial="closed"
      {...(onMount ? { animate: "open" } : { whileInView: "open", viewport: { once: true } })}
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 origin-left rounded-[0.14em] bg-white"
        variants={{ closed: { scaleX: 0 }, open: { scaleX: 1, transition: { duration: 0.7, delay, ease: EASE } } }}
      />
      <motion.span
        className="relative text-ground dark:text-navy"
        variants={{ closed: { opacity: 0 }, open: { opacity: 1, transition: { duration: 0.3, delay: delay + 0.25 } } }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const format = (n: number) => Math.round(n).toLocaleString("tr-TR");

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    if (!seen) {
      el.textContent = "0";
      return;
    }
    const run = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (n) => {
        el.textContent = format(n);
      },
    });
    return () => run.stop();
  }, [seen, value, reduce]);

  return (
    <span className={cn("relative inline-block tabular-nums", className)}>
      <span className="invisible" aria-hidden>
        {format(value)}
      </span>
      <span className="sr-only">{format(value)}</span>
      <span ref={ref} aria-hidden className="absolute inset-0">
        {format(value)}
      </span>
    </span>
  );
}

const BUTTON = {
  orange: "bg-ground text-white hover:bg-[#d4680a]",
  white: "bg-white text-navy hover:bg-cream",
  navy: "bg-navy text-white hover:bg-[#1f2937]",
  outline: "border-2 border-current hover:bg-current/10",
} as const;

export function PillLink({
  tone = "orange",
  className,
  href,
  children,
  ...props
}: ComponentProps<"a"> & { tone?: keyof typeof BUTTON }) {
  const external = href?.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-base font-bold whitespace-nowrap transition-[background-color,scale] duration-200 active:scale-[0.97]",
        BUTTON[tone],
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}
