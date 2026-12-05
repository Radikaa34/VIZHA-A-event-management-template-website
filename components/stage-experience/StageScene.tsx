"use client";
import { Suspense } from "react";
import type { Tier } from "@/lib/utils/capabilities";
import { Hall } from "./Hall";
import { StageStructure } from "./StageStructure";
import { LightingRig } from "./LightingRig";
import { Curtains } from "./Curtains";
import { FloralInstallation, type Palette } from "./FloralInstallation";
import { Chandeliers } from "./Chandeliers";
import { Decorations } from "./Decorations";
import { Dust } from "./Atmosphere";
import { SceneLights } from "./SceneLights";

const Q = {
  high: { density: 1.15, detail: 5, curtain: 120, dust: 450, beams: 10, shadows: true },
  medium: { density: 0.75, detail: 4, curtain: 84, dust: 220, beams: 8, shadows: false },
  low: { density: 0.45, detail: 3, curtain: 64, dust: 90, beams: 6, shadows: false },
} as const;

export function StageScene({ tier, palette, drapes }: { tier: Tier; palette?: Palette; drapes?: { main: string; sheer: string } }) {
  const q = Q[tier];
  return (
    <Suspense fallback={null}>
      <color attach="background" args={["#0b0a09"]} />
      <fog attach="fog" args={["#0f0c0b", 27, 52]} />
      <SceneLights shadows={q.shadows} />
      <Hall />
      <StageStructure />
      <LightingRig beams={q.beams} />
      <Curtains detail={q.curtain} {...drapes} />
      <FloralInstallation density={q.density} detail={q.detail} palette={palette} />
      <Chandeliers />
      <Decorations compact={tier === "low"} />
      <Dust count={q.dust} />
    </Suspense>
  );
}
