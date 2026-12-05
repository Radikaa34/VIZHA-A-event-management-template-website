"use client";
import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { useState } from "react";
import { ProgressContext, type Progress } from "@/lib/three/progress";
import type { Tier } from "@/lib/utils/capabilities";
import { CameraRig } from "./CameraRig";
import { StageScene } from "./StageScene";

function Ready({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const id = requestAnimationFrame(() => { gl.compile(scene, camera); onReady?.(); });
    return () => cancelAnimationFrame(id);
  }, [gl, scene, camera, onReady]);
  return null;
}

export default function StageCanvas({ progress, tier, active, onReady, onLost }: { progress: Progress; tier: Tier; active: boolean; onReady?: () => void; onLost?: () => void }) {
  const max = tier === "high" ? 1.6 : tier === "medium" ? 1.3 : 1.2;
  const [dpr, setDpr] = useState(max);
  return (
    <Canvas shadows={tier === "high" ? "percentage" : false} dpr={dpr} frameloop={active ? "always" : "never"} camera={{ fov: 40, near: 0.5, far: 90, position: [0, 6.4, 25] }} gl={{ antialias: tier !== "low", powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", () => onLost?.())}>
      <ProgressContext.Provider value={progress}>
        <PerformanceMonitor onDecline={() => setDpr(Math.max(0.8, max - 0.5))}>
          <CameraRig />
          <StageScene tier={tier} />
          <Ready onReady={onReady} />
        </PerformanceMonitor>
      </ProgressContext.Provider>
    </Canvas>
  );
}
