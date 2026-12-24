"use client";

import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// 21st.dev "perspective tunnel hero", çok bölümlü sayfaya uyarlandı:
// orijinali tekerleği preventDefault ile yakalayıp sayfayı kilitliyordu ve
// dokunmatikte çalışmıyordu. Burada tünel, sayfanın kendi kaydırmasıyla ilerler.

export interface TunnelCardItem {
  key: string;
  node: ReactNode;
}

interface Stage {
  width: number;
  height: number;
  isMobile: boolean;
}

// Kartların merkezden uzaklığı (sahne genişliği/yüksekliği oranı). Ortadaki
// başlığın üstüne gelmesinler diye masaüstünde yanlara, mobilde üste ve alta dizilir.
const WIDE: [number, number][] = [
  [0.43, 0.3], [-0.44, -0.2], [0.45, -0.3], [-0.46, 0.34], [0.5, 0.04],
  [-0.5, 0.02], [0.44, 0.32], [-0.45, -0.32], [0.46, -0.2], [-0.45, 0.24],
];
const TALL: [number, number][] = [
  [0.47, 0.4], [-0.36, -0.4], [0.36, -0.42], [-0.36, 0.44], [0.12, 0.5],
  [-0.02, -0.48], [0.4, 0.46], [-0.4, 0.46], [0.38, -0.44], [-0.38, -0.44],
];

function TunnelCard({
  index,
  progress,
  intro,
  pointer,
  stage,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  intro: MotionValue<number>;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  stage: Stage;
  children: ReactNode;
}) {
  const slots = stage.isMobile ? TALL : WIDE;
  const [fx, fy] = slots[index % slots.length];
  const farZ = stage.isMobile ? -1200 : -1700;
  const nearZ = stage.isMobile ? 350 : 500;
  const pan = stage.isMobile ? 0 : 45;
  const rotate = (index % 2 ? 1 : -1) * (3 + (index % 4) * 2);

  // 0: tünelin dibi, 1: kameranın yanından geçiş
  const depth = useTransform([progress, intro], ([p, i]: number[]) => 0.8 - index * 0.13 + p * 2 - (1 - i) * 0.75);
  const opacity = useTransform(depth, [0.18, 0.42, 0.9, 1.02], [0, 1, 1, 0]);
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const transform = useTransform([depth, pointer.x, pointer.y], ([d, px, py]: number[]) => {
    const x = fx * stage.width - px * pan;
    const y = fy * stage.height - py * pan;
    const z = farZ + d * (nearZ - farZ);
    return `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rotate}deg)`;
  });

  const width = stage.isMobile
    ? Math.max(120, Math.min(170, stage.width * 0.36))
    : Math.max(170, Math.min(270, stage.width * 0.175));

  return (
    <motion.div
      style={{ width, transform, opacity, visibility, zIndex: 50 - index }}
      className="absolute top-1/2 left-1/2 aspect-[4/5] will-change-transform"
    >
      {children}
    </motion.div>
  );
}

export default function PerspectiveTunnelHero({
  cards,
  title,
  outro,
  prompt,
  background,
}: {
  cards: TunnelCardItem[];
  /** Tünel başlarken ortada duran içerik */
  title: ReactNode;
  /** Tünelin sonunda beliren içerik; işlev verilirse tünelin ilerlemesini (0–1) alır */
  outro: ReactNode | ((progress: MotionValue<number>) => ReactNode);
  prompt: ReactNode;
  background?: ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>({ width: 1440, height: 900, isMobile: false });

  useEffect(() => {
    const update = () => {
      const width = document.documentElement.clientWidth;
      // Mobil tarayıcı çubuğu açılıp kapanınca kartlar zıplamasın
      setStage((s) =>
        s.width === width && Math.abs(s.height - window.innerHeight) < 120
          ? s
          : { width, height: window.innerHeight, isMobile: width < 768 },
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { scrollYProgress } = useScroll({ target: container, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 28, restDelta: 0.0001 });

  const intro = useMotionValue(0);
  useEffect(() => {
    if (reduce) {
      intro.set(1);
      return;
    }
    const run = animate(intro, 1, { duration: 1.6, ease: [0.16, 1, 0.3, 1] });
    return () => run.stop();
  }, [intro, reduce]);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 60, damping: 25, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 60, damping: 25, mass: 0.5 });
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [reduce, rawX, rawY]);

  const titleScale = useTransform(progress, [0, 0.42], [1, 1.3]);
  const titleOpacity = useTransform(progress, [0, 0.2, 0.38], [1, 1, 0]);
  const titleVisibility = useTransform(titleOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const outroScale = useTransform(progress, [0.36, 0.66], [0.45, 1]);
  const outroOpacity = useTransform(progress, [0.36, 0.52], [0, 1]);
  const outroVisibility = useTransform(outroOpacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  const promptOpacity = useTransform(progress, [0, 0.08], [1, 0]);

  const outroNode = typeof outro === "function" ? outro(progress) : outro;

  // Hareket azaltma tercihi: tünel yok, iki içerik alt alta
  if (reduce) {
    return (
      <div ref={container} className="on-color relative overflow-hidden bg-hero text-white">
        {background}
        <div className="relative flex min-h-svh items-center justify-center px-5 pt-28 pb-16">{title}</div>
        <div className="relative flex items-center justify-center px-5 pb-28">{outroNode}</div>
      </div>
    );
  }

  return (
    <div ref={container} className="on-color relative h-[320vh] md:h-[420vh] bg-hero text-white">
      <div
        className="sticky top-0 flex h-svh w-full items-center justify-center overflow-hidden"
        style={{ perspective: stage.isMobile ? "900px" : "1200px" }}
      >
        {background}
        <div className="pointer-events-none absolute inset-0" style={{ transformStyle: "preserve-3d" }} aria-hidden>
          {cards.map((card, i) => (
            <TunnelCard key={card.key} index={i} progress={progress} intro={intro} pointer={{ x, y }} stage={stage}>
              {card.node}
            </TunnelCard>
          ))}
        </div>
        <motion.div
          style={{ scale: titleScale, opacity: titleOpacity, visibility: titleVisibility }}
          className="relative z-10 px-5"
        >
          {title}
        </motion.div>
        <motion.div
          style={{ scale: outroScale, opacity: outroOpacity, visibility: outroVisibility }}
          className="absolute inset-0 z-10 flex items-center justify-center px-5 pt-20 pb-6"
        >
          {outroNode}
        </motion.div>
        <motion.div style={{ opacity: promptOpacity }} className="pointer-events-none absolute bottom-6 z-10" aria-hidden>
          {prompt}
        </motion.div>
      </div>
    </div>
  );
}
