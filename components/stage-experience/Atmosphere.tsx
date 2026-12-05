"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { glowTexture } from "@/lib/three/textures";
import { useProgress } from "@/lib/three/progress";
import { rng, seg } from "@/lib/utils/math";

export function Dust({ count }: { count: number }) {
  const pts = useRef<THREE.Points>(null), mat = useRef<THREE.PointsMaterial>(null);
  const progress = useProgress();
  const data = useMemo(() => { const r = rng(12); return Float32Array.from({ length: count * 3 }, (_, i) => (i % 3 === 0 ? (r() - 0.5) * 24 : i % 3 === 1 ? r() * 10 : r() * 16 - 4)); }, [count]);
  useFrame(({ clock }) => {
    if (pts.current) { pts.current.position.y = Math.sin(clock.elapsedTime * 0.12) * 0.35; pts.current.rotation.y = Math.sin(clock.elapsedTime * 0.05) * 0.04; }
    if (mat.current) mat.current.opacity = 0.12 + seg(progress.current, 0.3, 0.4) * 0.22 + seg(progress.current, 0.86, 0.97) * 0.4;
  });
  return (
    <points ref={pts}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[data, 3]} /></bufferGeometry>
      <pointsMaterial ref={mat} map={glowTexture()} size={0.11} color="#ffdcae" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}
