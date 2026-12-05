"use client";
import { useEffect, useState } from "react";
export type Tier = "high" | "medium" | "low";
export type Caps = { ready: boolean; webgl: boolean; reduced: boolean; tier: Tier };

function detect(): Caps {
  let webgl = false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {}
  const q = new URLSearchParams(location.search);
  if (q.has("nowebgl")) webgl = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const w = window.innerWidth;
  const weak = (navigator.hardwareConcurrency || 8) <= 4;
  const tier: Tier = w < 768 ? "low" : w < 1200 || weak ? "medium" : "high";
  return { ready: true, webgl, reduced, tier };
}
let cache: Caps | null = null;
/** Server and first client render agree (ready:false), which avoids hydration mismatches. */
export function useCaps(): Caps {
  const [c, set] = useState<Caps>({ ready: false, webgl: false, reduced: false, tier: "high" });
  useEffect(() => { set((cache ??= detect())); }, []);
  return c;
}
