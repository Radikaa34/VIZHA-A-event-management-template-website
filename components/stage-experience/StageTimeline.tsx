"use client";
import { gsap, ScrollTrigger } from "@/lib/animations/gsap";
import { STAGES } from "@/lib/content/stages";
import type { Progress } from "@/lib/three/progress";

/**
 * Master timeline. Its duration is exactly 1, so timeline time == construction progress.
 * It drives the 3D scene (via `progress`) and the editorial overlay from one scrubbed source.
 */
export function createStageTimeline(root: HTMLElement, progress: Progress, short: boolean, onStage: (i: number) => void) {
  const q = gsap.utils.selector(root);
  let current = -1;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root, start: "top top", end: () => `+=${window.innerHeight * (short ? 5 : 8)}`, pin: true, scrub: short ? 0.5 : 0.9, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 3 },
    onUpdate: () => {
      const p = tl.time();
      const i = Math.max(0, STAGES.findIndex((s) => p < s.to));
      const idx = p >= 0.999 ? STAGES.length - 1 : i;
      if (idx !== current) onStage((current = idx));
    },
  });
  tl.to(progress, { current: 1, duration: 1 }, 0);
  tl.fromTo(q(".rail-fill"), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
  tl.to(q(".scroll-cue"), { autoAlpha: 0, duration: 0.03 }, 0.03);
  STAGES.forEach((s, i) => {
    const words = q(`.cap-${s.id} .word > span`);
    const wrap = q(`.cap-${s.id}`);
    if (i > 0) {
      tl.set(wrap, { autoAlpha: 1 }, s.from + 0.004);
      tl.fromTo(words, { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 0.025, stagger: 0.0025, ease: "power3.out" }, s.from + 0.006);
    }
    if (i < STAGES.length - 1) {
      tl.to(words, { yPercent: -115, duration: 0.016, stagger: 0.0012, ease: "power2.in" }, s.to - 0.03);
      tl.set(wrap, { autoAlpha: 0 }, s.to);
    }
  });
  tl.fromTo(q(".finale"), { autoAlpha: 0, y: 30, letterSpacing: "0.7em" }, { autoAlpha: 1, y: 0, letterSpacing: "0.28em", duration: 0.025 }, 0.972);
  tl.set({}, {}, 1);
  ScrollTrigger.sort();
  return tl;
}
