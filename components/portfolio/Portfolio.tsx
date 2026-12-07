"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef } from "react";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/animations/gsap";
import { PROJECTS } from "@/lib/content/site";
import { Heading } from "../animations/Reveal";
import { asset } from "@/lib/utils/asset";

// Heights are percentages of the space between the paddings and include the caption, so nothing is cut off.
const SHAPES = ["lg:w-[62vw] lg:h-full", "lg:w-[40vw] lg:h-[84%] lg:self-end", "lg:w-[36vw] lg:h-full", "lg:w-[56vw] lg:h-[88%] lg:self-start", "lg:w-[70vw] lg:h-[96%]", "lg:w-[48vw] lg:h-[90%] lg:self-end"];
const ARCH = 2;

export function Portfolio() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const track = root.current!.querySelector<HTMLElement>(".track")!;
      const dist = () => track.scrollWidth - innerWidth;
      const move = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".gallery", start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.7, invalidateOnRefresh: true } });
      gsap.utils.toArray<HTMLElement>(".proj").forEach((el) => {
        const st = { trigger: el, containerAnimation: move, start: "left right", end: "right left", scrub: true };
        gsap.fromTo(el.querySelector("img"), { xPercent: -9, scale: 1.25 }, { xPercent: 9, scale: 1.25, ease: "none", scrollTrigger: st });
        gsap.fromTo(el.querySelector("h3"), { x: 60 }, { x: -30, ease: "none", scrollTrigger: st });
      });
      ScrollTrigger.sort();
    });
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} id="portfolio" className="bg-charcoal">
      <div className="px-6 pt-28 md:px-14 md:pt-40"><p className="eyebrow mb-6">Portfolio · illustrative projects</p><Heading text="A collection of experiences." className="text-[clamp(2.8rem,8vw,8rem)]" /></div>
      <div className="gallery overflow-hidden py-14 lg:motion-safe:h-[100svh] lg:motion-safe:pb-10 lg:motion-safe:pt-28">
        <ul className="track flex flex-col gap-16 px-6 md:px-14 lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:pr-[8vw] lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-[7vw]">
          {PROJECTS.map((p, i) => (
            <li key={p.title} data-cursor="VIEW" className={`proj group relative flex shrink-0 flex-col ${SHAPES[i]} lg:motion-reduce:h-auto lg:motion-reduce:w-auto`}>
              <div className={`aspect-[4/5] w-full overflow-hidden sm:aspect-[16/10] lg:motion-safe:aspect-auto lg:motion-safe:min-h-0 lg:motion-safe:flex-1 ${i === ARCH ? "rounded-t-[45vw] lg:rounded-t-[18vw]" : ""}`}><img src={asset(`/images/${p.img}.jpg`)} alt={`${p.title}: ${p.note}`} loading="lazy" className="h-full w-full object-cover brightness-90 transition-[filter] duration-700 group-hover:brightness-115" /></div>
              <span className="pointer-events-none absolute left-4 top-3 font-serif text-6xl text-white/40 lg:text-8xl">0{i + 1}</span>
              <div className="relative z-10 -mt-8 shrink-0 pl-4"><h3 className="font-serif text-[clamp(2.4rem,5vw,5.5rem)] font-light leading-none lg:whitespace-nowrap lg:text-[min(4.2vw,8.5vh)] drop-shadow-[0_3px_18px_#000]">{p.title}</h3><p className="mt-3 flex flex-wrap gap-x-6 text-[11px] uppercase tracking-[0.28em] text-champagne"><span>{p.cat}</span><span className="text-gold">{p.place}</span></p><p className="mt-1 text-sm text-white/55">{p.note}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
