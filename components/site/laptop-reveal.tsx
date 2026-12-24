"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { site } from "@/lib/site.config";
import { asset, cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Laptop ekranında duran, sonra büyüyerek öne çıkan görsel. */
function ScreenArt({ className }: { className?: string }) {
  return site.heroScreen ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={asset(site.heroScreen)} alt="" draggable={false} className={cn("object-cover select-none", className)} />
  ) : (
    <div className={cn("flex items-center justify-center bg-cream", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/logo/global-code-challenge.webp")} alt="" draggable={false} className="w-[64%] select-none" />
    </div>
  );
}

/**
 * Tünelin sonunda: kapağı kapalı gelen laptop kaydırdıkça açılır ve büyür;
 * ekrandaki görsel öne doğru büyürken laptop kaybolur. `progress` tünelin ilerlemesidir (0–1).
 */
export function LaptopReveal({ progress, className }: { progress: MotionValue<number>; className?: string }) {
  const reduce = useReducedMotion();
  const lid = useTransform(progress, [0.5, 0.72], [0, 100]);
  const lidTransform = useTransform(lid, (a) => `translateZ(2px) rotateX(${a}deg)`);
  const scale = useTransform(progress, [0.46, 0.76, 0.92], [0.66, 1, 1.45]);
  const opacity = useTransform(progress, [0.82, 0.92], [1, 0]);
  const artOpacity = useTransform(progress, [0.8, 0.9], [0, 1]);
  const artScale = useTransform(progress, [0.8, 0.95], [0.6, 1]);
  const artY = useTransform(progress, [0.8, 0.95], ["-15%", "0%"]);

  const art = "absolute inset-x-0 top-[12.5%] aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/85";

  if (reduce) {
    return (
      <div className={cn("relative", className)}>
        <ScreenArt className={art} />
      </div>
    );
  }

  return (
    <div className={cn("relative", className)} aria-hidden>
      <motion.div style={{ scale, opacity }} className="absolute inset-0">
        <div className="absolute inset-0" style={{ perspective: "1100px", perspectiveOrigin: "50% 30%" }}>
          {/* zemin gölgesi */}
          <div className="absolute inset-x-[10%] top-[70%] h-[14%] rounded-[50%] bg-black/25 blur-xl" />
          {/* gövde: menteşesi üst kenarda, yere yatık */}
          <div
            className="absolute top-[60%] left-[8%] aspect-[100/64] w-[84%] origin-top rounded-[5%/8%] bg-linear-to-b from-[#e6e9ee] to-[#c2c7d0] shadow-[0_5px_0_#9299a6]"
            style={{ transform: "rotateX(72deg)", transformStyle: "preserve-3d" }}
          >
            <div
              className="absolute inset-x-[6%] top-[8%] h-[52%] rounded-[2%/4%] bg-[#232833]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, transparent 0 6.2%, rgb(255 255 255 / 0.16) 6.2% 7.1%), repeating-linear-gradient(0deg, transparent 0 18%, rgb(255 255 255 / 0.16) 18% 20%)",
              }}
            />
            <div className="absolute top-[68%] left-[36%] h-[24%] w-[28%] rounded-[6%] bg-black/10" />
            {/* kapak */}
            <motion.div className="absolute inset-0 origin-top" style={{ transform: lidTransform, transformStyle: "preserve-3d" }}>
              <div
                className="absolute inset-0 flex items-center justify-center rounded-[5%/8%] bg-linear-to-b from-[#f1f3f6] to-[#cfd3da]"
                style={{ backfaceVisibility: "hidden" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset("/logo/bird.svg")} alt="" draggable={false} className="w-[20%] opacity-80 select-none" />
              </div>
              <div
                className="absolute inset-0 rounded-[5%/8%] bg-[#0b0f17] p-[3%]"
                style={{ backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
              >
                <ScreenArt className="size-full rounded-[2.5%/4%]" />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
      <motion.div style={{ opacity: artOpacity, scale: artScale, y: artY }} className={art}>
        <ScreenArt className="size-full" />
      </motion.div>
    </div>
  );
}
