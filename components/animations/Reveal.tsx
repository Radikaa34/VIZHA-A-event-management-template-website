"use client";
import { useRef, type ReactNode } from "react";
import { gsap, useIsoLayoutEffect } from "@/lib/animations/gsap";

/** Splits text into masked words; screen readers still get the plain sentence. */
export function Words({ text }: { text: string }) {
  return (<><span className="sr-only">{text}</span><span aria-hidden>{text.split(" ").map((w, i) => <span key={i}><span className="word"><span>{w}</span></span>{" "}</span>)}</span></>);
}

type Fx = "words" | "clip-up" | "clip-side" | "clip-iris" | "line" | "parallax" | "zoom";
/** One motion system, several distinct verbs. */
export function Motion({ fx, children, className = "", speed = 60 }: { fx: Fx; children?: ReactNode; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const st = { trigger: el, start: "top 85%" };
      if (fx === "words") gsap.from(el.querySelectorAll(".word > span"), { yPercent: 115, rotate: 5, duration: 1.1, ease: "power4.out", stagger: 0.045, scrollTrigger: st });
      if (fx.startsWith("clip")) {
        const from = fx === "clip-up" ? "inset(100% 0% 0% 0%)" : fx === "clip-side" ? "inset(0% 100% 0% 0%)" : "inset(35% 35% 35% 35%)";
        gsap.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "power4.inOut", scrollTrigger: st });
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      }
      if (fx === "line") gsap.from(el, { scaleX: 0, transformOrigin: "left", duration: 1.6, ease: "expo.inOut", scrollTrigger: st });
      if (fx === "parallax") gsap.fromTo(el, { y: speed }, { y: -speed, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      if (fx === "zoom") gsap.fromTo(el.querySelector("img"), { scale: 1 }, { scale: 1.22, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, [fx, speed]);
  return <div ref={ref} className={fx === "zoom" ? `overflow-hidden ${className}` : fx.startsWith("clip") ? `overflow-hidden ${className}` : className}>{children}</div>;
}

export function Heading({ text, className = "" }: { text: string; className?: string }) {
  return <Motion fx="words"><h2 className={`font-serif font-light leading-[1.02] ${className}`}><Words text={text} /></h2></Motion>;
}
