"use client";
import { useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ProgressContext } from "@/lib/three/progress";
import { CameraRig } from "./CameraRig";
import { StageScene } from "./StageScene";
import type { Palette } from "./FloralInstallation";
import { ServiceStage } from "../services/ServiceStage";

const GOLDEN: Palette = { rose: ["#e8a25c", "#f3d2a2", "#b9603c"], peony: ["#f7dcb4", "#e08a64"], blossom: ["#fff0d2"], leaf: ["#6b6a35", "#8a8248", "#4e4a28"] };
const MIDNIGHT: Palette = { rose: ["#7c2540", "#4b1c3e", "#d8c4d0"], peony: ["#9b3453", "#e8dce6"], blossom: ["#cfc6e8"], leaf: ["#213a37", "#34514a"] };

type Shot = { pos: [number, number, number]; look: [number, number, number]; palette?: Palette; drapes?: { main: string; sheer: string } };
const SHOTS: Record<string, Shot> = {
  hero: { pos: [0, 4.4, 18.4], look: [0, 4.15, -0.5] },
  golden: { pos: [-9, 3.4, 13], look: [0, 3.8, -1], palette: GOLDEN, drapes: { main: "#b58a58", sheer: "#f6e6c8" } },
  gala: { pos: [11, 5.2, 17], look: [0, 2.8, 2], palette: MIDNIGHT, drapes: { main: "#1f2a44", sheer: "#9aa3bd" } },
  florals: { pos: [-3.2, 2.9, 7.2], look: [-6.2, 2.6, 0] },
  arch: { pos: [3.4, 5.6, 6.5], look: [0.6, 6.1, -2.4] },
  table: { pos: [-2.6, 2.7, 10.6], look: [-5.4, 1.35, 6.4] },
  chandelier: { pos: [2.8, 4.6, 7.2], look: [0, 6.1, -0.8] },
};

function Fixed({ shot }: { shot: Shot }) {
  useFrame(({ camera }) => { camera.position.set(...shot.pos); camera.lookAt(...shot.look); });
  return null;
}
function Done() {
  const gl = useThree((s) => s.gl);
  let n = 0;
  useFrame(() => { if (++n === 8) document.title = "ready"; });
  useEffect(() => () => void gl, [gl]);
  return null;
}

export default function Studio({ query }: { query: string }) {
  const q = useMemo(() => new URLSearchParams(query), [query]);
  const p = Number(q.get("p") ?? 1), service = q.get("service"), name = q.get("shot");
  const progress = useMemo(() => ({ current: p }), [p]);
  const shot = name ? SHOTS[name] : null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999, background: "#000" }}>
      <Canvas shadows="percentage" dpr={1} camera={{ fov: 40, near: 0.5, far: 90 }}>
        {service ? <ServiceStage id={service} progress={progress} tier="high" /> : (
          <ProgressContext.Provider value={progress}>
            {shot ? <Fixed shot={shot} /> : <CameraRig instant />}
            <StageScene tier="high" palette={shot?.palette} drapes={shot?.drapes} />
          </ProgressContext.Provider>
        )}
        <Done />
      </Canvas>
    </div>
  );
}
