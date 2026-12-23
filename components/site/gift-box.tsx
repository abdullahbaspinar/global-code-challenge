"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const BURST: [number, number][] = [[14, 30], [30, 8], [50, 2], [70, 8], [86, 30], [8, 54], [92, 54]];

/**
 * Hediye paketi. `open` kapalıyken paket ara sıra sallanır; açıkken ekrana
 * girdiğinde kapak kalkar ve içinden yıldız fırlar.
 */
export function GiftBox({ open, ribbon = "#fff", className }: { open: boolean; ribbon?: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const opened = open && (seen || reduce);
  const wobble = !open && seen && !reduce;

  return (
    <svg ref={ref} viewBox="0 0 100 110" className={className} fill="none" aria-hidden>
      {BURST.map(([x, y], i) => (
        <motion.circle
          key={i}
          r={i % 2 ? 2.5 : 3.5}
          fill={i % 2 ? "#fff" : "#fde047"}
          initial={false}
          animate={opened ? { cx: x, cy: y, opacity: 1 } : { cx: 50, cy: 54, opacity: 0 }}
          transition={{ duration: 0.7, delay: 0.45, ease: "easeOut" }}
        />
      ))}
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        animate={wobble ? { rotate: [0, -6, 6, -3, 0] } : { rotate: 0 }}
        transition={wobble ? { duration: 0.8, repeat: Infinity, repeatDelay: 2.4 } : { duration: 0.2 }}
      >
        <rect x="14" y="54" width="72" height="50" rx="7" fill="#e8750e" />
        <rect x="14" y="54" width="72" height="11" fill="#b9560a" opacity=".55" />
        <rect x="43" y="54" width="14" height="50" fill={ribbon} />
        <motion.path
          d="M50 22l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"
          fill="#fde047"
          stroke="#f59e0b"
          strokeWidth="1.5"
          initial={false}
          animate={opened ? { scale: 1, y: -14, opacity: 1 } : { scale: 0, y: 12, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 11, delay: 0.4 }}
        />
        <motion.g
          initial={false}
          animate={opened ? { x: -16, y: -8, rotate: -28 } : { x: 0, y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 13, delay: 0.15 }}
          style={{ originX: 0, originY: 1 }}
        >
          <rect x="8" y="40" width="84" height="18" rx="6" fill="#f59e0b" />
          <rect x="43" y="40" width="14" height="18" fill={ribbon} />
          <path d="M50 40C40 20 20 23 27 35c3 6 15 6 23 5ZM50 40c10-20 30-17 23-5-3 6-15 6-23 5Z" fill={ribbon} />
        </motion.g>
      </motion.g>
    </svg>
  );
}
