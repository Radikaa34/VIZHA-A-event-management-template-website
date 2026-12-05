"use client";
import { Canvas } from "@react-three/fiber";
import type { Progress } from "@/lib/three/progress";
import type { Tier } from "@/lib/utils/capabilities";
import { ServiceStage } from "./ServiceStage";

export default function ServiceCanvas({ id, progress, tier, active }: { id: string; progress: Progress; tier: Tier; active: boolean }) {
  return (
    <Canvas dpr={tier === "high" ? 1.4 : 1.1} frameloop={active ? "always" : "never"} camera={{ fov: 40, near: 0.5, far: 90, position: [0, 4, 20] }}>
      <ServiceStage key={id} id={id} progress={progress} tier={tier} />
    </Canvas>
  );
}
