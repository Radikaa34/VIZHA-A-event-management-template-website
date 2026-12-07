"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/animations/gsap";
import { SERVICES } from "@/lib/content/site";
import { useCaps } from "@/lib/utils/capabilities";
import { clamp, smooth } from "@/lib/utils/math";
import { Heading } from "../animations/Reveal";
import { asset } from "@/lib/utils/asset"

const ServiceCanvas = dynamic(() => import("./ServiceCanvas"), { ssr: false });

export function Services() {
  const caps = useCaps();
  const pin = useRef<HTMLDivElement>(null);
  const local = useRef(0);
  const [i, setI] = useState(0);
  const [near, setNear] = useState(false), [visible, setVisible] = useState(false);
  const live = caps.ready && caps.webgl && !caps.reduced && caps.tier !== "low";
  const stills = caps.ready && !live;

  useIsoLayoutEffect(() => {
    if (!live) return;
    const ctx = gsap.context(() => {
      let cur = 0;
      const head = { x: 0 };
      // the tween eases towards the scroll position, so wheel steps become one continuous glide
      gsap.to(head, {
        x: SERVICES.length, ease: "none",
        scrollTrigger: { trigger: pin.current, start: "top top", end: () => `+=${innerHeight * SERVICES.length * 2.2}`, pin: true, scrub: 1.4, refreshPriority: 2, invalidateOnRefresh: true },
        onUpdate: () => {
          const idx = Math.min(SERVICES.length - 1, Math.floor(head.x)), frac = head.x - idx;
          // each scene: fade in, build slowly, hold, fade out
          local.current = clamp((frac - 0.08) / 0.7);
          const edge = Math.min(idx > 0 ? frac : 1, idx < SERVICES.length - 1 ? 1 - frac : 1);
          gsap.set(".svc-wipe", { opacity: 1 - smooth(clamp(edge / 0.17)) });
          gsap.set(".svc-copy", { opacity: smooth(clamp((edge - 0.05) / 0.15)), y: (1 - smooth(clamp((edge - 0.05) / 0.15))) * 28 });
          gsap.set(".svc-bar", { scaleX: head.x / SERVICES.length });
          if (idx !== cur) setI((cur = idx));
        },
      });
      ScrollTrigger.sort();
    }, pin);
    return () => ctx.revert();
  }, [live]);

  useEffect(() => {
    if (!live || !pin.current) return;
    const a = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "120% 0px" });
    const b = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    a.observe(pin.current); b.observe(pin.current);
    return () => { a.disconnect(); b.disconnect(); };
  }, [live]);

  const s = SERVICES[i];
  return (
    <section id="services" className="bg-charcoal">
      <div className="px-6 py-28 md:px-14 md:py-44">
        <p className="eyebrow mb-8">Four experiences</p>
        <Heading text="Every celebration deserves its own atmosphere." className="max-w-5xl text-[clamp(2.6rem,7vw,7rem)]" />
      </div>
      {stills ? (
        <div>{SERVICES.map((v, k) => <ServiceStill key={v.id} s={v} flip={k % 2 === 1} />)}</div>
      ) : (
        <div ref={pin} className="relative h-[100svh] overflow-hidden bg-black">
          <div className="absolute inset-0" aria-hidden>{live && near && <ServiceCanvas id={s.id} progress={local} tier={caps.tier} active={visible} />}</div>
          <div className="svc-wipe pointer-events-none absolute inset-0" style={{ background: "#0b0a09", opacity: 0 }} />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#0b0a09_8%,#0b0a09cc_30%,transparent_55%)]" />
          <div className="svc-copy absolute inset-x-0 bottom-16 grid items-end gap-6 px-6 md:grid-cols-[1.5fr_1fr] md:px-14">
            <div><span className="font-serif text-7xl leading-none text-white/25 md:text-9xl">{s.n}</span><h3 className="font-serif text-5xl font-light md:text-7xl">{s.title}</h3></div>
            <div className="max-w-sm"><p className="mb-4 text-champagne">{s.line}</p><ul className="text-sm text-white/60">{s.points.map((p) => <li key={p} className="border-t border-white/15 py-2">{p}</li>)}</ul></div>
          </div>
          <div className="absolute inset-x-6 bottom-7 h-px bg-white/15 md:inset-x-14"><div className="svc-bar h-full origin-left bg-gold" style={{ transform: "scaleX(0)" }} /></div>
        </div>
      )}
    </section>
  );
}

function ServiceStill({ s, flip }: { s: (typeof SERVICES)[number]; flip: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia(ref);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("img", { clipPath: "inset(0% 50% 0% 50%)", filter: "brightness(.25)" }, { clipPath: "inset(0% 0% 0% 0%)", filter: "brightness(1)", ease: "none", scrollTrigger: { trigger: ref.current, start: "top 85%", end: "top 25%", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <article ref={ref} className="mb-24">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(`/images/service-${s.id}.jpg`)} alt={`${s.title} stage setup`} loading="lazy" className="aspect-[4/3] w-full object-cover md:aspect-[16/9]" />
      <div className={`px-6 pt-6 md:w-1/2 md:px-14 ${flip ? "md:ml-auto" : ""}`}><span className="eyebrow">{s.n}</span><h3 className="font-serif text-5xl">{s.title}</h3><p className="mt-3 text-champagne">{s.line}</p><p className="mt-3 text-sm text-white/60">{s.points.join(" · ")}</p></div>
    </article>
  );
}
