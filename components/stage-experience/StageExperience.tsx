"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gsap, useIsoLayoutEffect } from "@/lib/animations/gsap";
import { STAGES } from "@/lib/content/stages";
import { useCaps } from "@/lib/utils/capabilities";
import { createStageTimeline } from "./StageTimeline";
import { StageFallback } from "./StageFallback";
import { Words } from "../animations/Reveal";
import { scrollToId } from "../animations/SmoothScroll";

const StageCanvas = dynamic(() => import("./StageCanvas"), { ssr: false });
export const READY_EVENT = "vizha:ready";

export function StageExperience() {
  const caps = useCaps();
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const [active, setActive] = useState(true);
  const [lost, setLost] = useState(false);
  const immersive = caps.ready && caps.webgl && !caps.reduced && !lost;
  const fallback = caps.ready && !immersive;
  const ready = useCallback(() => { (window as Window & { __vizhaReady?: boolean }).__vizhaReady = true; window.dispatchEvent(new Event(READY_EVENT)); }, []);

  useIsoLayoutEffect(() => {
    if (!immersive || !root.current) return;
    const ctx = gsap.context(() => { createStageTimeline(root.current!, progress, caps.tier === "low", setStage); }, root);
    return () => ctx.revert();
  }, [immersive, caps.tier]);

  useEffect(() => {
    if (!immersive || !root.current) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(root.current);
    return () => io.disconnect();
  }, [immersive]);

  useEffect(() => { if (fallback) ready(); }, [fallback, ready]);

  if (fallback) return <StageFallback />;

  return (
    <section ref={root} id="experience" aria-label="Watch an event stage being built as you scroll" className="relative h-[100svh] w-full overflow-hidden bg-[#0b0a09] text-ivory">
      <div className="absolute inset-0" aria-hidden>
        {immersive && <StageCanvas progress={progress} tier={caps.tier} active={active} onReady={ready} onLost={() => setLost(true)} />}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(11,10,9,.9),rgba(11,10,9,.25)_28%,transparent_44%,transparent_82%,rgba(11,10,9,.55))]" />

      {STAGES.map((s, i) => {
        const Tag = i === 0 ? "h1" : "p";
        const last = i === STAGES.length - 1;
        return (
          <div key={s.id} className={`cap-${s.id} pointer-events-none absolute inset-x-0 px-6 md:px-14 ${last ? "bottom-[5vh] text-center" : "bottom-[12vh] md:bottom-[9vh]"}`} style={{ visibility: i ? "hidden" : "visible" }}>
            <Tag className={`font-serif font-light leading-[1.02] [text-shadow:0_2px_24px_#000] ${last ? "mx-auto max-w-4xl text-[clamp(1.8rem,3.8vw,3.6rem)]" : "max-w-3xl text-[clamp(2.2rem,5.2vw,5rem)]"}`}><Words text={s.text} /></Tag>
            {last && (
              <div className="finale invisible mt-4 flex flex-col items-center gap-4">
                <span className="font-serif text-xl text-champagne md:text-3xl">VIZHA EVENTS</span>
                <button onClick={() => scrollToId("services")} className="btn pointer-events-auto tracking-[0.2em]">EXPLORE OUR EXPERIENCES <ArrowRight size={15} /></button>
              </div>
            )}
          </div>
        );
      })}

      <div className="scroll-cue pointer-events-none absolute bottom-6 right-6 flex items-center gap-3 text-[10px] tracking-[0.3em] text-champagne md:right-14">
        SCROLL TO CREATE THE EXPERIENCE <ArrowDown size={14} className="animate-bounce" />
      </div>

      <div className="pointer-events-none absolute right-5 top-1/2 flex -translate-y-1/2 items-center gap-4 md:right-10">
        <div className="text-right">
          <div className="font-serif text-4xl leading-none text-champagne md:text-6xl">{String(stage + 1).padStart(2, "0")}</div>
          <div key={stage} className="label-in mt-2 hidden text-[10px] tracking-[0.32em] md:block" aria-live="polite">{STAGES[stage].label}</div>
        </div>
        <div className="relative h-40 w-px bg-white/15 md:h-60"><div className="rail-fill absolute inset-0 origin-top bg-gold" style={{ transform: "scaleY(0)" }} /></div>
      </div>
      <div className="pointer-events-none absolute left-6 top-24 text-[10px] tracking-[0.32em] text-champagne md:hidden">{STAGES[stage].label}</div>
      <button onClick={() => scrollToId("services")} className="absolute left-6 top-28 text-[10px] tracking-[0.25em] text-white/50 underline-offset-4 hover:text-white hover:underline md:left-14 md:top-24">SKIP THE BUILD</button>
    </section>
  );
}
