"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";

// xevrion/ui-lab "arrow callout". Kimlik rehberi tek yazı ailesi (sistem fontu)
// istediği için el yazısı fontu kaldırıldı; renk className ile veriliyor.

type Pt = { x: number; y: number };
type Box = { left: number; top: number; width: number; height: number };

const round = (n: number) => Math.round(n * 10) / 10;
// Room between the arrow tip and the target, so it points rather than stabs.
const TIP_GAP = 8;
// Padding around the path's box so round caps and the head never clip.
const PAD = 6;

// The curve lives in the note's own coordinates: (0,0) is the note's top left.
function geometry(note: Box, target: Box) {
  const tc = {
    x: target.left + target.width / 2 - note.left,
    y: target.top + target.height / 2 - note.top,
  };
  const dx = tc.x - note.width / 2;
  const dy = tc.y - note.height / 2;

  // Leaves from the side of the note that faces the target.
  let s: Pt;
  if (Math.abs(dx) > Math.abs(dy)) s = { x: dx < 0 ? -6 : note.width + 6, y: note.height * 0.6 };
  else s = { x: note.width * 0.35, y: dy < 0 ? -4 : note.height + 4 };

  // Aims at the target's centre and stops where that line meets its edge.
  const hw = target.width / 2 + TIP_GAP;
  const hh = target.height / 2 + TIP_GAP;
  const ax = s.x - tc.x;
  const ay = s.y - tc.y;
  const k = Math.min(ax ? hw / Math.abs(ax) : Infinity, ay ? hh / Math.abs(ay) : Infinity);
  const e = k < 1 ? { x: tc.x + ax * k, y: tc.y + ay * k } : tc;

  // A pen arc: bulges upward by about a third of its length, capped.
  const vx = e.x - s.x;
  const vy = e.y - s.y;
  const len = Math.hypot(vx, vy) || 1;
  let nx = -vy / len;
  let ny = vx / len;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const bulge = Math.min(len * 0.32, 56);
  const c1 = { x: s.x + vx * 0.15 + nx * bulge, y: s.y + vy * 0.15 + ny * bulge };
  const c2 = { x: s.x + vx * 0.7 + nx * bulge * 0.75, y: s.y + vy * 0.7 + ny * bulge * 0.75 };

  // The head follows the curve's last tangent, two unequal barbs.
  const angle = Math.atan2(e.y - c2.y, e.x - c2.x);
  const barb = (spread: number, length: number) => ({
    x: e.x - Math.cos(angle + spread) * length,
    y: e.y - Math.sin(angle + spread) * length,
  });
  const b1 = barb(0.5, 11);
  const b2 = barb(-0.45, 9.5);

  const xs = [s.x, c1.x, c2.x, e.x, b1.x, b2.x];
  const ys = [s.y, c1.y, c2.y, e.y, b1.y, b2.y];
  const box = {
    x: Math.min(...xs) - PAD,
    y: Math.min(...ys) - PAD,
    w: Math.max(...xs) - Math.min(...xs) + PAD * 2,
    h: Math.max(...ys) - Math.min(...ys) + PAD * 2,
  };
  const p = (pt: Pt) => `${round(pt.x)} ${round(pt.y)}`;
  return {
    box,
    body: `M${p(s)}C${p(c1)} ${p(c2)} ${p(e)}`,
    head: `M${p(b1)}L${p(e)}L${p(b2)}`,
  };
}

export function ArrowCallout({
  target,
  follow = false,
  children,
  className,
}: {
  /** The element the arrow points at. It can live anywhere on the page. */
  target: RefObject<HTMLElement | null>;
  /** Track the target every frame, for when a script (not a pointer) moves it. */
  follow?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const note = useRef<HTMLSpanElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const body = useRef<SVGPathElement>(null);
  const head = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = note.current;
    const to = target.current;
    const art = svg.current;
    if (!el || !to || !art) return;

    // Straight DOM writes: this can run every frame while the target moves.
    const layout = () => {
      const n = el.getBoundingClientRect();
      const t = to.getBoundingClientRect();
      const k = el.offsetWidth ? n.width / el.offsetWidth : 1;
      if (!k) return;
      const g = geometry(
        { left: 0, top: 0, width: n.width / k, height: n.height / k },
        {
          left: (t.left - n.left) / k,
          top: (t.top - n.top) / k,
          width: t.width / k,
          height: t.height / k,
        },
      );
      art.style.left = `${round(g.box.x)}px`;
      art.style.top = `${round(g.box.y)}px`;
      art.setAttribute("width", String(round(g.box.w)));
      art.setAttribute("height", String(round(g.box.h)));
      art.setAttribute("viewBox", `${round(g.box.x)} ${round(g.box.y)} ${round(g.box.w)} ${round(g.box.h)}`);
      body.current?.setAttribute("d", g.body);
      head.current?.setAttribute("d", g.head);
    };
    layout();

    const ro = new ResizeObserver(layout);
    ro.observe(el);
    ro.observe(to);
    ro.observe(document.documentElement);

    // Transforms don't trigger ResizeObserver, so follow frame by frame while
    // the target is handled, and sleep once it has held still.
    let raf = 0;
    let still = 0;
    let last = "";
    let held = follow;
    const track = () => {
      const r = to.getBoundingClientRect();
      const now = `${r.left},${r.top},${r.width},${r.height}`;
      if (now !== last) {
        last = now;
        still = 0;
        layout();
      } else still++;
      if (held || still < 12) raf = requestAnimationFrame(track);
    };
    const wake = () => {
      cancelAnimationFrame(raf);
      still = 0;
      raf = requestAnimationFrame(track);
    };
    const down = () => {
      held = true;
      wake();
    };
    const up = () => {
      held = false;
    };
    to.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    to.addEventListener("transitionrun", wake);
    if (follow) wake();

    // Draws once, when the note is properly on screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        layout();
        art.dataset.drawn = "true";
        io.disconnect();
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      to.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      to.removeEventListener("transitionrun", wake);
    };
  }, [target, follow]);

  const ink = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    pathLength: 1,
  } as const;

  return (
    <span ref={note} className={cn("relative inline-block text-accent-word", className)}>
      <span className="inline-block -rotate-3 text-xl leading-none font-bold whitespace-nowrap">{children}</span>
      <svg
        ref={svg}
        aria-hidden
        data-drawn="false"
        className="group/arrow pointer-events-none absolute max-w-none overflow-visible"
      >
        <path
          ref={body}
          {...ink}
          className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] delay-200 duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)] group-data-[drawn=true]/arrow:[stroke-dashoffset:0] motion-reduce:[stroke-dashoffset:0] motion-reduce:transition-none"
        />
        <path
          ref={head}
          {...ink}
          className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] delay-[830ms] duration-[160ms] ease-out group-data-[drawn=true]/arrow:[stroke-dashoffset:0] motion-reduce:[stroke-dashoffset:0] motion-reduce:transition-none"
        />
      </svg>
    </span>
  );
}
