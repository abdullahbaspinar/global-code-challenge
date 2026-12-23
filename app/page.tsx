"use client";

import { About } from "@/components/site/about";
import { Closing, Footer } from "@/components/site/closing";
import { Dates } from "@/components/site/dates";
import { AiRules, Ideas, Sponsors } from "@/components/site/extras";
import { Faq } from "@/components/site/faq";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Join } from "@/components/site/join";
import { Jury } from "@/components/site/jury";
import { Playground } from "@/components/site/playground";
import { Prizes } from "@/components/site/prizes";
import { useLang } from "@/components/site/providers";
import { Stages } from "@/components/site/stages";

export default function Page() {
  const { t } = useLang();
  return (
    <>
      <a
        href="#about"
        className="fixed top-3 left-3 z-[60] -translate-y-24 rounded-full bg-navy px-5 py-3 font-bold text-white focus:translate-y-0"
      >
        {t.ui.skip}
      </a>
      <Header />
      <main>
        <Hero />
        <About />
        <Ideas />
        <Stages />
        <Playground />
        <Dates />
        <Join />
        <AiRules />
        <Prizes />
        <Jury />
        <Sponsors />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
