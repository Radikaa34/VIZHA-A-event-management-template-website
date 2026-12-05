"use client";
import { useRef } from "react";
import * as THREE from "three";
import { glowTexture } from "@/lib/three/textures";
import { useScrub } from "@/lib/three/progress";
import { seg } from "@/lib/utils/math";

/** Cheap stand-in for bloom: an additive sprite that switches on at a given scroll point. */
export function Glow({ position, size = 1, color = "#ffd9a0", at, max = 0.9 }: { position: [number, number, number]; size?: number; color?: string; at: [number, number]; max?: number }) {
  const m = useRef<THREE.SpriteMaterial>(null);
  useScrub((p) => { if (m.current) m.current.opacity = seg(p, at[0], at[1]) * max; });
  return (
    <sprite position={position} scale={size}>
      <spriteMaterial ref={m} map={glowTexture()} color={color} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
}
