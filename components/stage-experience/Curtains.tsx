"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useProgress } from "@/lib/three/progress";
import { inOut, lerp, outCubic, seg } from "@/lib/utils/math";

type Drape = { side: -1 | 1; closed: number; open: number; outer: number; top: number; height: number; z: number; color: string; drop: [number, number]; part: [number, number]; tie: number };

/** Fabric simulated on the CPU: pleats deepen as the cloth gathers, hem sways, tie-back pinches. */
function Curtain({ d, segments }: { d: Drape; segments: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const progress = useProgress();
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, segments, 36), [segments]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const last = useRef({ p: -1, f: 0 });
  useFrame(({ clock }) => {
    const m = mesh.current; if (!m) return;
    const p = progress.current;
    const drop = outCubic(seg(p, ...d.drop)), part = inOut(seg(p, ...d.part));
    m.visible = drop > 0;
    if (!m.visible) return;
    if (Math.abs(p - last.current.p) < 0.0001 && last.current.f++ % 3) return;
    last.current.p = p;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    for (let i = 0; i < pos.count; i++) {
      const u = base[i * 3] + 0.5, v = 0.5 - base[i * 3 + 1]; // u: outer->inner, v: top->bottom
      const pinch = d.tie * part * Math.exp(-Math.pow((v - 0.66) * 4.2, 2));
      const inner = lerp(d.closed, d.open, part) * (1 - pinch * 0.55);
      const x = d.side * lerp(d.outer, inner, u);
      const folds = Math.sin(u * Math.PI * 17 + Math.sin(v * 3) * 0.6);
      const depth = 0.1 + part * 0.14 + v * 0.05;
      const z = d.z + folds * depth + Math.sin(t * 0.7 + u * 6 + v * 3) * 0.035 * v;
      const y = d.top - v * d.height * drop + (1 - drop) * 0.4 + (v > 0.97 ? Math.abs(folds) * 0.06 : 0);
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });
  return (
    <mesh ref={mesh} geometry={geo} frustumCulled={false} castShadow receiveShadow visible={false}>
      <meshPhysicalMaterial color={d.color} roughness={0.78} sheen={0.45} sheenRoughness={0.4} sheenColor="#c9a08c" side={THREE.DoubleSide} />
    </mesh>
  );
}

export function Curtains({ detail, main = "#5c2a36", sheer = "#cdbba3" }: { detail: number; main?: string; sheer?: string }) {
  const list: Drape[] = ([-1, 1] as const).flatMap((side) => [
    { side, closed: 0, open: 3.45, outer: 7.3, top: 7.45, height: 6.45, z: -2.25, color: sheer, drop: [0.38, 0.425], part: [0.44, 0.495], tie: 0.5 },
    { side, closed: 0, open: 6.15, outer: 8.4, top: 8.0, height: 7.05, z: -1.25, color: main, drop: [0.385, 0.43], part: [0.455, 0.505], tie: 0.75 },
  ] as Drape[]);
  const swags = useMemo(() => [-5.6, -2.8, 0, 2.8, 5.6].map((cx) => {
    const g = new THREE.PlaneGeometry(2.9, 1, 28, 10);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 2.9 + 0.5, v = 0.5 - p.getY(i), sag = Math.sin(u * Math.PI);
      p.setXYZ(i, cx + p.getX(i), -v * (0.25 + sag * 0.75), Math.sin(v * 19) * 0.07 * sag + sag * v * 0.25);
    }
    g.computeVertexNormals();
    return g;
  }), []);
  const progress = useProgress();
  const val = useRef<THREE.Group>(null);
  useFrame(() => { const k = outCubic(seg(progress.current, 0.465, 0.505)); if (val.current) { val.current.visible = k > 0; val.current.position.y = 8.05 + (1 - k) * 5; } });
  return (
    <group>
      {list.map((d, i) => <Curtain key={i} d={d} segments={detail} />)}
      <group ref={val} position={[0, 8.05, -1.05]} visible={false}>
        {swags.map((g, i) => <mesh key={i} geometry={g}><meshPhysicalMaterial color={main} roughness={0.75} sheen={0.45} sheenColor="#c9a08c" side={THREE.DoubleSide} /></mesh>)}
      </group>
    </group>
  );
}
