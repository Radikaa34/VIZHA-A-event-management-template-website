"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { QUOTES } from "@/lib/content/site";
import { asset } from "@/lib/utils/asset";

export function Testimonials() {
  const [i, set] = useState(0);
  const q = QUOTES[i], next = QUOTES[(i + 1) % QUOTES.length];
  const go = (d: number) => set((i + d + QUOTES.length) % QUOTES.length);
  return (
    <section aria-label="Testimonials" className="bg-champagne px-6 py-28 text-charcoal md:px-14 md:py-44">
      <p className="eyebrow mb-14 !text-burgundy">Kind words · sample testimonials</p>
      <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:items-center">
        <div>
          <div className="min-h-[19rem] md:min-h-[22rem]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure key={i} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.4 }}>
                <blockquote className="font-serif text-[clamp(2rem,4.4vw,4.6rem)] font-light leading-[1.1]">{q.q.split(" ").map((w, k) => <motion.span key={k} className="inline-block whitespace-pre" initial={{ opacity: 0.001, filter: "blur(10px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: k * 0.045, duration: 0.7 }}>{w} </motion.span>)}</blockquote>
                <figcaption className="mt-8 text-[11px] uppercase tracking-[0.3em]">{q.who} — {q.what}</figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex gap-3">{[[-1, ArrowLeft, "Previous"], [1, ArrowRight, "Next"]].map(([d, Icon, label]) => { const I = Icon as typeof ArrowLeft; return <button key={label as string} aria-label={`${label} testimonial`} onClick={() => go(d as number)} className="btn !p-4"><I size={18} /></button>; })}</div>
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md">
          <img src={asset(`/images/${next.img}.jpg`)} alt="" loading="lazy" className="absolute -right-3 -top-6 h-3/5 w-3/5 object-cover opacity-70 md:-right-8" />
          <AnimatePresence><motion.img key={q.img} src={asset(`/images/${q.img}.jpg`)} alt={`${q.what} detail`} className="absolute bottom-0 left-0 h-[82%] w-[82%] object-cover shadow-2xl" initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ opacity: 0 }} transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }} /></AnimatePresence>
        </div>
      </div>
    </section>
  );
}
