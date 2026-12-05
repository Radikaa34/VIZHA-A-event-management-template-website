"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { flowerGeometry, type FlowerKind } from "@/lib/three/flowers";
import { useProgress, useScrub } from "@/lib/three/progress";
import { rng, seg } from "@/lib/utils/math";
import { Assemble } from "./Assemble";
import { Glow } from "./Glow";
import { IVORY, type Palette } from "./FloralInstallation";
import { GOLD } from "./StageStructure";

let chairGeo: THREE.BufferGeometry;
/** Chiavari-style chair merged into a single geometry (one draw call each). */
export function chair() {
  if (chairGeo) return chairGeo;
  const parts: THREE.BufferGeometry[] = [];
  const cyl = (x: number, y: number, z: number, h: number, r = 0.025) => parts.push(new THREE.CylinderGeometry(r, r, h, 7).translate(x, y, z));
  for (const x of [-0.24, 0.24]) { cyl(x, 0.28, 0.22, 0.56); cyl(x, 0.62, -0.24, 1.24, 0.03); }
  for (const x of [-0.12, 0, 0.12]) cyl(x, 0.9, -0.24, 0.55, 0.014);
  for (const y of [0.64, 1.16]) parts.push(new THREE.BoxGeometry(0.52, 0.045, 0.045).translate(0, y, -0.24));
  parts.push(new THREE.BoxGeometry(0.56, 0.09, 0.54).translate(0, 0.58, 0));
  for (const z of [-0.23, 0.22]) parts.push(new THREE.BoxGeometry(0.5, 0.025, 0.025).translate(0, 0.2, z));
  return (chairGeo = mergeGeometries(parts)!);
}

let clothGeo: THREE.BufferGeometry;
function cloth() {
  if (clothGeo) return clothGeo;
  const g = new THREE.LatheGeometry([[1.04, 0.02], [0.98, 0.45], [0.93, 0.88], [0.92, 0.94], [0, 0.945]].map(([x, y]) => new THREE.Vector2(x, y)), 72);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + Math.sin(Math.atan2(z, x) * 18) * 0.055 * Math.max(0, 1 - y / 0.9);
    p.setXYZ(i, x * k, y, z * k);
  }
  g.computeVertexNormals();
  return (clothGeo = g);
}

export function Flame({ position, at, phase = 0 }: { position: [number, number, number]; at: [number, number]; phase?: number }) {
  const progress = useProgress(), g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const k = seg(progress.current, ...at);
    if (!g.current) return;
    g.current.visible = k > 0;
    g.current.scale.setScalar(k * (0.9 + Math.sin(clock.elapsedTime * 9 + phase) * 0.07 + Math.sin(clock.elapsedTime * 23 + phase) * 0.04));
  });
  return (
    <group position={position}>
      <group ref={g} visible={false}>
        <mesh scale={[1, 2.2, 1]}><sphereGeometry args={[0.022, 8, 8]} /><meshBasicMaterial color="#ffe0a0" toneMapped={false} /></mesh>
        <Glow position={[0, 0, 0]} size={0.55} color="#ffb45e" at={at} max={0.8} />
      </group>
    </group>
  );
}

export function Table({ position, at, palette = IVORY, detail = 3, seed = 1, linen = "#efe6d8", chairs = 6 }: { position: [number, number, number]; at: number; palette?: Palette; detail?: number; seed?: number; linen?: string; chairs?: number }) {
  const flowers = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 22 }, (_, i) => {
      const kind: FlowerKind = i < 8 ? "leaf" : i < 13 ? "rose" : i < 18 ? "peony" : "blossom";
      const a = r() * 6.28, d = Math.sqrt(r()) * 0.3, y = 1.62 + (0.32 - d) * 0.8 + r() * 0.08;
      return { kind, pos: [Math.cos(a) * d, y, Math.sin(a) * d] as [number, number, number], rot: [-1.2 + Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.9 + r()] as [number, number, number], s: 0.3 + r() * 0.12, color: palette[kind][Math.floor(r() * palette[kind].length)] };
    });
  }, [seed, palette]);
  const candles = [[-0.5, 0.3, 0.4], [0.52, 0.2, 0.26], [0.15, 0.58, 0.33], [-0.2, -0.55, 0.36]];
  return (
    <group position={position}>
      <Assemble at={[at, at + 0.035]} from={[0, -1.4, 0]} ease="back">
        <mesh geometry={cloth()} castShadow receiveShadow><meshStandardMaterial color={linen} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      </Assemble>
      {Array.from({ length: chairs }, (_, i) => {
        const a = (i / chairs) * Math.PI * 2 + 0.5;
        return (
          <Assemble key={i} at={[at + 0.012 + i * 0.003, at + 0.048 + i * 0.003]} position={[Math.sin(a) * 1.42, 0, Math.cos(a) * 1.42]} rotation={[0, a + Math.PI, 0]} from={[Math.sin(a) * 2.5, 0.8, Math.cos(a) * 2.5]} spin={[0, 1.4, 0]}>
            <mesh geometry={chair()} castShadow><meshStandardMaterial {...GOLD} /></mesh>
          </Assemble>
        );
      })}
      <Assemble at={[at + 0.035, at + 0.065]} from={[0, 1.8, 0]}>
        <mesh position={[0, 1.27, 0]}><cylinderGeometry args={[0.035, 0.08, 0.66, 12]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.24, 0.08, 0.1, 20]} /><meshStandardMaterial {...GOLD} /></mesh>
        {candles.map(([x, z, h], i) => (
          <group key={i} position={[x, 0.95, z]}>
            <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.08, 0.09, 0.03, 16]} /><meshStandardMaterial {...GOLD} /></mesh>
            <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.032, 0.032, h, 10]} /><meshStandardMaterial color="#fff3df" emissive="#5a3a18" /></mesh>
          </group>
        ))}
        {Array.from({ length: chairs }, (_, i) => {
          const a = (i / chairs) * Math.PI * 2 + 0.5;
          return <mesh key={i} position={[Math.sin(a) * 0.72, 0.965, Math.cos(a) * 0.72]}><cylinderGeometry args={[0.15, 0.15, 0.012, 24]} /><meshStandardMaterial color="#fbf7ee" metalness={0.5} roughness={0.15} /></mesh>;
        })}
      </Assemble>
      <Assemble at={[at + 0.055, at + 0.085]} position={[0, 0, 0]} from={[0, 0.5, 0]}>
        {flowers.map((f, i) => (
          <mesh key={i} geometry={flowerGeometry(f.kind, detail)} position={f.pos} rotation={f.rot} scale={f.s}><meshStandardMaterial vertexColors color={f.color} side={THREE.DoubleSide} roughness={0.7} /></mesh>
        ))}
      </Assemble>
      {candles.map(([x, z, h], i) => <Flame key={i} position={[x, 0.99 + h, z]} at={[at + 0.07 + i * 0.006, at + 0.08 + i * 0.006]} phase={i * 2 + seed} />)}
    </group>
  );
}

/** Festoon strands of warm bulbs looping across the hall. */
export function Festoons() {
  const pts = useMemo(() => Array.from({ length: 3 }, (_, s) => Array.from({ length: 34 }, (_, i) => {
    const u = i / 33;
    return new THREE.Vector3(-13 + u * 26, 10.6 - s * 0.25 - Math.abs(Math.sin(u * Math.PI * (3 + s))) * 1.1, 1.5 + s * 3.2);
  })).flat(), []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  useScrub((p) => {
    const m = mesh.current; if (!m) return; const o = new THREE.Object3D();
    pts.forEach((v, i) => { o.position.copy(v); o.scale.setScalar(seg(p, 0.745 + (i % 34) * 0.0011, 0.765 + (i % 34) * 0.0011)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, pts.length]} frustumCulled={false}>
      <sphereGeometry args={[0.048, 8, 8]} /><meshBasicMaterial color={[2.4, 1.7, 0.9]} toneMapped={false} />
    </instancedMesh>
  );
}

export function Candelabra({ position, at }: { position: [number, number, number]; at: number }) {
  const hs = [-0.36, -0.18, 0, 0.18, 0.36];
  return (
    <group position={position}>
      <Assemble at={[at, at + 0.035]} from={[0, 2.5, 0]}>
        <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.03, 0.05, 1.3, 10]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.22, 0.25, 0.06, 20]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh position={[0, 1.3, 0]}><boxGeometry args={[0.76, 0.035, 0.035]} /><meshStandardMaterial {...GOLD} /></mesh>
        {hs.map((x) => <mesh key={x} position={[x, 1.46 - Math.abs(x) * 0.25, 0]}><cylinderGeometry args={[0.025, 0.025, 0.3, 8]} /><meshStandardMaterial color="#fff3df" emissive="#5a3a18" /></mesh>)}
      </Assemble>
      {hs.map((x, i) => <Flame key={x} position={[x, 1.66 - Math.abs(x) * 0.25, 0]} at={[at + 0.04 + i * 0.004, at + 0.048 + i * 0.004]} phase={i + position[0]} />)}
    </group>
  );
}

export function Decorations({ compact }: { compact: boolean }) {
  const tables: [number, number, number][] = compact ? [[-4.6, 0, 6.8], [4.6, 0, 6.8]] : [[-5.4, 0, 6.6], [5.4, 0, 6.6], [-8.8, 0, 9.4], [8.8, 0, 9.4], [-10.4, 0, 4.2], [10.4, 0, 4.2]];
  return (
    <group>
      {tables.map((t, i) => <Table key={i} position={t} at={0.715 + i * 0.008} seed={i + 2} detail={compact ? 3 : 4} />)}
      {[-4.7, -3.9, 3.9, 4.7].map((x, i) => <Candelabra key={x} position={[x, 0.95, 1.9]} at={0.74 + i * 0.008} />)}
      <Festoons />
    </group>
  );
}
