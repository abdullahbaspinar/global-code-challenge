"use client";

import { motion } from "motion/react";
import { Award } from "lucide-react";
import { asset, cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useLang } from "./providers";

// [dosya, genişlik, yükseklik, soldan konum %]
const STUDENTS: [string, number, number, string][] = [
  ["bow", 272, 644, "43%"],
  ["coder", 257, 640, "57%"],
  ["scientist", 275, 649, "70.5%"],
  ["cap", 272, 662, "84%"],
];

/** Öğretmen maskot, öğrenci grubuna sertifika uzatır. Sertifika öğretmenin kalkık elinde durur. */
export function CertificateScene({ className }: { className?: string }) {
  const { lang } = useLang();
  const reduce = useReducedMotion();

  return (
    <div className={cn("@container relative aspect-[2/1] w-full", className)} aria-hidden>
      {STUDENTS.map(([who, w, h, left], i) => (
        <motion.img
          key={who}
          src={asset(`/team/${who}.webp`)}
          width={w}
          height={h}
          alt=""
          loading="lazy"
          draggable={false}
          className="absolute bottom-0 h-[80%] w-auto select-none"
          style={{ left, zIndex: 2 + i }}
          animate={reduce ? undefined : { y: ["0%", "-5%", "0%"] }}
          transition={{ duration: 0.55, ease: "easeOut", repeat: Infinity, repeatDelay: 2.4, delay: 0.6 + i * 0.18 }}
        />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset("/team/teacher.webp")}
        width={380}
        height={798}
        alt=""
        loading="lazy"
        draggable={false}
        className="absolute bottom-0 left-0 z-[1] h-full w-auto select-none"
      />
      {/* sertifika: öğretmenin elinden öğrencilere doğru uzanır */}
      <motion.div
        className="absolute top-[9%] left-[17.5%] z-10 flex aspect-[4/3] w-[25%] origin-bottom-left flex-col items-center justify-center gap-[6%] rounded-[6%] border-[0.5cqw] border-serce bg-white p-[1.6cqw] text-navy shadow-xl"
        initial={{ rotate: -9 }}
        animate={reduce ? undefined : { x: ["0%", "14%", "0%"], rotate: [-9, -3, -9] }}
        transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity }}
      >
        <span className="text-[2.1cqw] leading-none font-bold tracking-[0.12em]">{lang === "tr" ? "SERTİFİKA" : "CERTIFICATE"}</span>
        <span className="h-[0.7cqw] w-[78%] rounded-full bg-navy/20" />
        <span className="h-[0.7cqw] w-[56%] rounded-full bg-navy/20" />
        <span className="flex size-[5.4cqw] items-center justify-center rounded-full bg-ground text-white">
          <Award className="size-[62%]" strokeWidth={2.4} />
        </span>
      </motion.div>
    </div>
  );
}
