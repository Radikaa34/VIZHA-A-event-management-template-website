"use client";
import { useEffect, useState } from "react";
import { READY_EVENT } from "../stage-experience/StageExperience";
import { ScrollTrigger } from "@/lib/animations/gsap";

export function Loader() {
  const [done, set] = useState(false);
  useEffect(() => {
    const started = performance.now();
    let t: number;
    const finish = () => { t = window.setTimeout(() => { set(true); ScrollTrigger.refresh(); }, Math.max(0, 900 - (performance.now() - started))); };
    if ((window as Window & { __vizhaReady?: boolean }).__vizhaReady) finish();
    window.addEventListener(READY_EVENT, finish, { once: true });
    const safety = window.setTimeout(finish, 9000); // never trap the visitor
    return () => { window.removeEventListener(READY_EVENT, finish); clearTimeout(t); clearTimeout(safety); };
  }, []);
  return (
    <div className={`loader ${done ? "done" : ""}`} role="status" aria-hidden={done}>
      <div className="flex flex-col items-center gap-6">
        <p className="font-serif text-4xl tracking-[0.4em] text-champagne">VIZHA</p>
        <div className="line" />
        <p className="text-[10px] tracking-[0.35em] text-gold">SETTING THE VENUE</p>
      </div>
      <noscript><style>{".loader{display:none}"}</style></noscript>
    </div>
  );
}
