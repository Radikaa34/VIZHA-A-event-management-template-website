"use client";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useScrub } from "@/lib/three/progress";
import { inOut, outBack, outCubic, seg } from "@/lib/utils/math";

type V = [number, number, number];
type Props = { at: [number, number]; from?: V; spin?: V; position?: V; rotation?: V; grow?: boolean; ease?: "out" | "inOut" | "back"; children: ReactNode };
const eases = { out: outCubic, inOut, back: outBack };

/** Flies its children from an offset into their resting place across a slice of scroll. */
export function Assemble({ at, from = [0, 0, 0], spin = [0, 0, 0], position = [0, 0, 0], rotation = [0, 0, 0], grow, ease = "out", children }: Props) {
  const g = useRef<THREE.Group>(null);
  useScrub((p) => {
    const o = g.current; if (!o) return;
    const raw = seg(p, at[0], at[1]);
    const k = eases[ease](raw), i = 1 - k;
    o.visible = raw > 0;
    o.position.set(position[0] + from[0] * i, position[1] + from[1] * i, position[2] + from[2] * i);
    o.rotation.set(rotation[0] + spin[0] * i, rotation[1] + spin[1] * i, rotation[2] + spin[2] * i);
    o.scale.setScalar(grow ? Math.max(0.001, k) : 1);
  });
  return <group ref={g} visible={false}>{children}</group>;
}
