"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/lib/site.config";
import { ApplyStatus } from "./apply-status";
import { CodeMesh } from "./code-mesh";
import { Heading, LiveRobot, PillLink } from "./primitives";
import { useLang } from "./providers";
import { asset } from "@/lib/utils";

/** Sayfadaki tek mavi-indigo degrade panel (rehber: sayfada en fazla bir tane). */
export function Closing() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end 70%"] });
  const y = useTransform(scrollYProgress, [0, 1], [140, 0]);
  const x = useTransform(scrollYProgress, [0, 1], [-120, 0]);

  return (
    <section ref={ref} className="px-3 pb-3">
      <div className="on-color relative mx-auto grid max-w-[90rem] items-center gap-8 overflow-hidden rounded-[2rem] bg-linear-135 from-[#2563EB] to-[#4338CA] px-6 pt-10 text-white md:grid-cols-[1.4fr_1fr] md:px-16 md:pt-0">
        <div className="relative z-10 md:py-24">
          <ApplyStatus className="mb-6 bg-white/15 dark:bg-white/15" />
          <Heading title={t.cta.title} />
          <p className="mt-5 max-w-md text-xl leading-relaxed">{t.cta.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {site.applyUrl && <PillLink href={site.applyUrl}>{t.ui.apply}</PillLink>}
            <PillLink href={`mailto:${site.email}`} tone="white">
              {t.cta.mail}
            </PillLink>
          </div>
        </div>
        <div className="relative flex h-80 items-end justify-center md:h-full md:min-h-[28rem]">
          <CodeMesh className="absolute top-10 right-0 w-[120%] text-white/35 max-md:hidden" />
          <motion.div style={{ x, y }} className="relative md:absolute md:bottom-6">
            <div className="bob">
              <LiveRobot poses={["wide", "balance", "jump"]} every={2200} className="h-72 w-64 md:h-[25rem] md:w-[21rem]" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLang();
  const f = t.footer;
  const link = "inline-block py-1.5 underline-offset-4 hover:underline";

  return (
    <footer className="on-color bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:gap-12 md:py-16 md:grid-cols-[1.4fr_1fr_1fr_1.5fr]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/logo/serce-akademi-dark.webp")} width={1992} height={487} alt="Serçe Akademi" className="h-12 w-auto" />
          <p className="mt-6 max-w-xs text-lg leading-relaxed">{f.line}</p>
        </div>
        <div>
          <h2 className="mb-2 font-bold">{f.products}</h2>
          <ul>
            {Object.entries(site.products).map(([name, href]) => (
              <li key={name}>
                <a className={link} href={href} target="_blank" rel="noreferrer">{name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-bold">{f.follow}</h2>
          <ul>
            {Object.entries(site.social).map(([name, href]) => (
              <li key={name}>
                <a className={link} href={href} target="_blank" rel="noreferrer">{name}</a>
              </li>
            ))}
          </ul>
        </div>
        <address className="not-italic">
          <h2 className="mb-2 font-bold">{f.contact}</h2>
          <a className={link} href={`mailto:${site.email}`}>{site.email}</a>
          <br />
          <a className={link} href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
          {f.addresses.map((a) => (
            <p key={a} className="mt-3 text-white/75">{a}</p>
          ))}
        </address>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 border-t border-white/15 px-5 py-6 text-sm text-white/75">
        <p>{f.brand}</p>
        <p>© {new Date().getFullYear()} Serçe Akademi. {f.rights}</p>
      </div>
    </footer>
  );
}
