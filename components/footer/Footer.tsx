"use client";
import { ArrowUp } from "lucide-react";
import { Motion } from "../animations/Reveal";
import { scrollToId } from "../animations/SmoothScroll";
export function Footer() {
  return (
    <footer className="overflow-hidden bg-charcoal px-6 pb-10 pt-20 md:px-14">
      <div className="flex flex-wrap justify-between gap-6"><p className="font-serif text-3xl italic text-champagne">Every celebration has a story.</p><button onClick={() => scrollToId("experience")} className="btn">BUILD IT AGAIN <ArrowUp size={14} /></button></div>
      <Motion fx="parallax" speed={35}><p aria-hidden className="mt-14 text-center font-serif text-[26vw] leading-[0.8] tracking-[0.04em] text-gold/80">VIZHA</p></Motion>
      <p className="mt-10 text-[11px] tracking-[0.25em] text-white/50">VIZHA EVENTS · EVENT DESIGN, PLANNING & PRODUCTION</p>
    </footer>
  );
}
