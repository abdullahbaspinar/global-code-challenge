"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "@/lib/utils";

// Kodlu ağ deseni (rehber s. 4): tek renk, üç kod çipi, bir ikili sayı izi.
const N: Record<string, [number, number]> = {
  a: [20, 150], b: [110, 75], c: [215, 120], d: [310, 25], e: [395, 105],
  f: [500, 18], g: [500, 135], h: [145, 195], i: [265, 235], j: [455, 212], k: [395, 240],
};
const EDGES = ["ab", "bc", "cd", "de", "bh", "ch", "ci", "hi", "di", "ei", "eg", "ej", "ek", "gj", "jk"];
const CHIPS: Record<string, string> = { d: "</>", h: "{ }", j: "01" };

export function CodeMesh({ className }: { className?: string }) {
  const mask = useId();
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 520 265"
      fill="none"
      className={cn("pointer-events-none overflow-visible", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      transition={{ staggerChildren: 0.05 }}
    >
      <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-20" width="560" height="305">
        <rect x="-20" y="-20" width="560" height="305" fill="#fff" />
        {Object.entries(N).map(([k, [x, y]]) =>
          CHIPS[k] ? (
            <rect key={k} x={x - 27} y={y - 17} width="54" height="34" rx="9" fill="#000" />
          ) : (
            <circle key={k} cx={x} cy={y} r="8" fill="#000" />
          ),
        )}
        <rect x="425" y="42" width="46" height="40" fill="#000" transform="rotate(-40 448 62)" />
      </mask>
      <g mask={`url(#${mask})`} stroke="currentColor" strokeWidth="2.5">
        {[...EDGES, "ef"].map((e, i) => {
          const [a, b] = [N[e[0]], N[e[1]]];
          const d = `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
          return (
            <g key={e}>
              <motion.path
                d={d}
                variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.8 } } }}
              />
              {i % 3 === 0 && (
                <path
                  d={d}
                  pathLength={1}
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="mesh-pulse"
                  style={{ animationDelay: `${i * 0.45}s` }}
                />
              )}
            </g>
          );
        })}
      </g>
      <text x="448" y="67" textAnchor="middle" transform="rotate(-40 448 62)" fill="currentColor" className="font-mono text-[15px] font-bold">
        1011
      </text>
      {Object.entries(N).map(([k, [x, y]]) => (
        <motion.g
          key={k}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: "spring", stiffness: 300, damping: 18 } } }}
        >
          {CHIPS[k] ? (
            <>
              <rect x={x - 27} y={y - 17} width="54" height="34" rx="9" stroke="currentColor" strokeWidth="3" />
              <text x={x} y={y + 6} textAnchor="middle" fill="currentColor" className="font-mono text-[17px] font-bold">
                {CHIPS[k]}
              </text>
            </>
          ) : (
            <circle cx={x} cy={y} r="8" stroke="currentColor" strokeWidth="4.5" />
          )}
        </motion.g>
      ))}
    </motion.svg>
  );
}
