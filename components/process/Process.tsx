"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/animations/gsap";
import { PROCESS } from "@/lib/content/site";
import { asset } from "@/lib/utils/asset";

const pic = (n: string, cls: string, alt = "") => <img src={asset(`/images/${n}.jpg`)} alt={alt} loading="lazy" className={`object-cover ${cls}`} />;

function Visual({ i }: { i: number }) {
  if (i === 0) return (
    <div className="grid h-full grid-cols-6 grid-rows-6 gap-3">
      {[pic("shot-florals", "col-span-3 row-span-4"), pic("shot-chandelier", "col-span-3 row-span-3")].map((n, k) => <div key={k} className="piece contents">{n}</div>)}
      {["#75464d", "#e9ddce", "#a78b72"].map((c) => <div key={c} className="piece flex items-end p-2 text-[9px] tracking-widest mix-blend-normal" style={{ background: c, color: c === "#e9ddce" ? "#171615" : "#fff" }}>{c}</div>)}
      {pic("shot-table", "col-span-3 row-span-3 h-full w-full")}
      <p className="piece col-span-3 row-span-2 self-center font-serif text-2xl italic md:text-4xl">ivory · brass · evening</p>
    </div>
  );
  if (i === 1) return (
    <svg viewBox="0 0 600 460" className="h-full w-full" fill="none" stroke="#e9ddce" strokeWidth="1.2" role="img" aria-label="Venue floor plan with stage layout">
      {["M20 20H580V440H20Z", "M110 50H490V160H110Z", "M260 160H340V190H260Z", "M200 60A100 80 0 0 1 400 60", "M90 40V180M510 40V180M90 40H510", "M300 190V430", ...[120, 480, 200, 400].flatMap((x) => [260, 360].map((y) => `M${x - 28} ${y}a28 28 0 1 0 56 0a28 28 0 1 0-56 0`)), "M20 200H50M550 200H580", "M110 175H490M110 168V182M490 168V182"].map((d, k) => <path key={k} d={d} pathLength={1} className="draw" strokeDasharray="1" />)}
      <g fill="#a78b72" stroke="none" fontSize="11" letterSpacing="3"><text x="278" y="110">STAGE</text><text x="270" y="172" fontSize="8">12.0 m</text><text x="32" y="428">GUEST FLOOR · PLAN 01</text></g>
    </svg>
  );
  if (i === 2) return (
    <div className="grid h-full grid-cols-2 grid-rows-2 gap-3">{[["stage-2", "Stage platforms rising"], ["stage-3", "Lighting truss assembled"], ["stage-4", "Curtains opening"], ["stage-5", "Flowers installed"]].map(([n, a]) => <div key={n} className="piece overflow-hidden">{pic(n, "h-full w-full", a)}</div>)}</div>
  );
  return <div className="piece h-full overflow-hidden">{pic("shot-hero", "h-full w-full", "The finished stage, fully lit")}</div>;
}

export function Process() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".proc-pin", start: "top top", end: "+=380%", pin: true, scrub: 0.6, refreshPriority: 1 } });
      PROCESS.forEach((_, i) => {
        const s = `.step-${i}`;
        if (i) { tl.fromTo(s, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power2.inOut" }, i - 0.3); }
        if (i === 1) tl.fromTo(`${s} .draw`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55, stagger: 0.025, ease: "none" }, i);
        else tl.from(`${s} .piece, ${s} .grid > img`, { scale: 0.6, y: 80, rotate: (k) => (k % 2 ? 7 : -7), autoAlpha: 0, duration: 0.4, stagger: 0.07 }, Math.max(0, i - 0.05));
      });
      tl.fromTo(".proc-line", { scaleX: 0 }, { scaleX: 1, duration: 4, ease: "none" }, 0);
      ScrollTrigger.sort();
    });
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} id="process" className="bg-[#201c1a]">
      <div className="proc-pin relative min-h-[100svh] min-[900px]:motion-safe:h-[100svh] min-[900px]:motion-safe:overflow-hidden">
        <h2 className="eyebrow px-6 pt-24 md:px-14">From idea to experience</h2>
        {PROCESS.map((p, i) => (
          <div key={p.n} className={`step-${i} grid gap-10 bg-[#201c1a] px-6 py-14 md:px-14 min-[900px]:grid-cols-[1fr_1.35fr] min-[900px]:items-center min-[900px]:motion-safe:absolute min-[900px]:motion-safe:inset-0 min-[900px]:motion-safe:pt-32`} style={{ zIndex: i }}>
            <div><p className="font-serif text-[clamp(6rem,15vw,15rem)] leading-[0.8] text-gold/30">{p.n}</p><h3 className="mt-4 font-serif text-5xl uppercase tracking-[0.12em] md:text-6xl">{p.title}</h3><p className="mt-5 max-w-sm leading-relaxed text-champagne/75">{p.text}</p></div>
            <div className="h-[58svh] min-h-80"><Visual i={i} /></div>
          </div>
        ))}
        <div className="absolute inset-x-14 bottom-8 z-10 hidden h-px bg-white/15 min-[900px]:motion-safe:block"><div className="proc-line h-full origin-left bg-gold" /></div>
      </div>
    </section>
  );
}
