"use client";
import { Suspense, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { ProgressContext, useProgress, type Progress } from "@/lib/three/progress";
import type { Tier } from "@/lib/utils/capabilities";
import { lerp, smooth } from "@/lib/utils/math";
import { StageScene } from "../stage-experience/StageScene";
import { Concert, Corporate, Private } from "./ServiceScenes";

function Cam({ from, to, look }: { from: number[]; to: number[]; look: number[] }) {
  const progress = useProgress(), size = useThree((s) => s.size);
  const l = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const k = smooth(progress.current), n = Math.max(0, 1.6 - size.width / size.height), cam = camera as THREE.PerspectiveCamera;
    l.set(look[0], look[1], look[2]);
    cam.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k)).sub(l).multiplyScalar(1 + n * 0.45).add(l);
    cam.lookAt(l);
    const fov = 40 + n * 16;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  });
  return null;
}

/** Wedding reuses the hero stage, remapped to curtains -> grand reveal. */
function Wedding({ local, tier }: { local: Progress; tier: Tier }) {
  const mapped = useMemo<Progress>(() => ({ get current() { return lerp(0.44, 0.985, local.current); }, set current(_) {} }), [local]);
  return <ProgressContext.Provider value={mapped}><StageScene tier={tier === "high" ? "medium" : "low"} /></ProgressContext.Provider>;
}

export function ServiceStage({ id, progress, tier }: { id: string; progress: Progress; tier: Tier }) {
  return (
    <ProgressContext.Provider value={progress}>
      <Suspense fallback={null}>
        {id === "weddings" && <><Cam from={[-5, 4, 22]} to={[0, 4.6, 19]} look={[0, 3.9, 0]} /><Wedding local={progress} tier={tier} /></>}
        {id === "corporate" && <><Cam from={[6, 5.5, 21]} to={[1, 4.4, 17]} look={[0, 3, 0]} /><Corporate /></>}
        {id === "private" && <><Cam from={[-3, 5, 17]} to={[0, 3.8, 13]} look={[0, 2.7, 0]} /><Private /></>}
        {id === "live" && <><Cam from={[0, 2.2, 24]} to={[0, 3.6, 19.5]} look={[0, 4.3, 0]} /><Concert /></>}
      </Suspense>
    </ProgressContext.Provider>
  );
}
