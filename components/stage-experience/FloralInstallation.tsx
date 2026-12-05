"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { flowerGeometry, type FlowerKind } from "@/lib/three/flowers";
import { useProgress } from "@/lib/three/progress";
import { outBack, outCubic, rng, seg, clamp } from "@/lib/utils/math";

export type Palette = Record<FlowerKind, string[]>;
export const IVORY: Palette = { rose: ["#f4e8dc", "#e8c4bc", "#8d4652", "#f1dccb"], peony: ["#fbf3ea", "#e9b9b4", "#a9606a"], blossom: ["#fffaf0", "#f3ddd0"], leaf: ["#4d6443", "#6d7f56", "#384f37", "#8b9472"] };

type Cluster = { c: [number, number, number]; r: [number, number, number]; n: number; at: number; face?: number; from?: [number, number, number] };
/** Where flowers live. Each cluster blooms on its own window, from its core outward. */
const CLUSTERS: Cluster[] = [
  // side mounds emerge first
  ...[-1, 1].flatMap((s): Cluster[] => [
    { c: [s * 6.4, 1.45, 0.5], r: [1.25, 0.8, 0.9], n: 95, at: 0.5, from: [s * 4, 0, 0] },
    { c: [s * 5.2, 1.15, 1.6], r: [0.95, 0.45, 0.6], n: 45, at: 0.525, from: [s * 4, 0, 0] },
    { c: [s * 7.5, 2.7, -0.5], r: [0.75, 1.0, 0.6], n: 55, at: 0.535 },
    { c: [s * 7.5, 6.8, -0.75], r: [1.0, 0.8, 0.5], n: 65, at: 0.575 },
    { c: [s * 4.3, 1.1, -1.7], r: [0.7, 0.35, 0.45], n: 24, at: 0.6 },
    { c: [s * 2.6, 0.55, 4.2], r: [0.75, 0.25, 0.45], n: 28, at: 0.615 },
    { c: [s * 7.9, 0.35, 3.6], r: [0.9, 0.55, 0.7], n: 40, at: 0.625 },
  ]),
  // asymmetric cascades on the central arch
  ...Array.from({ length: 11 }, (_, i): Cluster => {
    const a = Math.PI * (1.03 - i * 0.066), big = 1 - i / 15;
    return { c: [Math.cos(a) * 3.12, 4.15 + Math.sin(a) * 3.1, -2.5], r: [0.6 * big, 0.55 * big, 0.38], n: Math.round(40 * big), at: 0.555 + i * 0.006 };
  }),
  { c: [-3.1, 2.4, -2.45], r: [0.5, 1.1, 0.35], n: 38, at: 0.55 },
  { c: [3.15, 1.55, -2.35], r: [0.75, 0.65, 0.45], n: 48, at: 0.59 },
];
/** Hanging installation descends from the rig. */
const HANGING = Array.from({ length: 17 }, (_, i) => ({ x: (i - 8) * 0.82, y: 8.35 - 0.2 - Math.abs(Math.sin(i * 1.9)) * 0.45, z: 0.2 + Math.cos(i * 2.7) * 0.7, len: 0.35 + Math.abs(Math.sin(i * 2.3)) * 0.8 * (Math.abs(i - 8) / 8 + 0.35) }));

type Item = { pos: THREE.Vector3; q: THREE.Quaternion; s: number; at: number; color: THREE.Color; off: THREE.Vector3; phase: number };

function layout(density: number, pal: Palette) {
  const r = rng(77), out: Record<FlowerKind, Item[]> = { rose: [], peony: [], blossom: [], leaf: [] };
  const pick = (a: string[]) => a[Math.floor(r() * a.length)];
  const add = (kind: FlowerKind, pos: THREE.Vector3, normal: THREE.Vector3, s: number, at: number, off = new THREE.Vector3()) => {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.normalize());
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), r() * 6.28));
    out[kind].push({ pos, q, s, at, off, color: new THREE.Color(pick(pal[kind])), phase: r() * 6.28 });
  };
  for (const cl of CLUSTERS) {
    const n = Math.round(cl.n * density);
    for (let i = 0; i < n; i++) {
      const u = r() * 6.28, v = Math.acos(2 * r() - 1), rad = 0.5 + r() * 0.5;
      const d = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.abs(Math.sin(v) * Math.sin(u)));
      const pos = new THREE.Vector3(cl.c[0] + d.x * cl.r[0] * rad, cl.c[1] + d.y * cl.r[1] * rad, cl.c[2] + d.z * cl.r[2] * rad);
      const roll = r();
      const kind: FlowerKind = roll < 0.4 ? "leaf" : roll < 0.62 ? "rose" : roll < 0.8 ? "peony" : "blossom";
      const normal = new THREE.Vector3(d.x * 0.8, d.y * 0.7 + 0.2, d.z + 0.55);
      const size = (kind === "leaf" ? 0.7 : kind === "blossom" ? 0.65 : 0.46 + r() * 0.32) / Math.pow(density, 0.35);
      // greenery leads, focal blooms follow, filler last
      const lag = kind === "leaf" ? 0 : kind === "blossom" ? 0.032 : 0.014;
      add(kind, pos, normal, size, cl.at + lag + rad * 0.02 + r() * 0.012, new THREE.Vector3(...(cl.from ?? [0, 0, 0])));
    }
  }
  HANGING.forEach((h, k) => {
    const n = Math.round(h.len * 20 * density);
    for (let i = 0; i < n; i++) {
      const t = i / n, w = 0.28 * (1 - t * 0.65);
      const kind: FlowerKind = r() < 0.45 ? "leaf" : r() < 0.7 ? "blossom" : "rose";
      add(kind, new THREE.Vector3(h.x + (r() - 0.5) * w * 2, h.y - t * h.len, h.z + (r() - 0.5) * w), new THREE.Vector3(r() - 0.5, -0.35, 1), kind === "rose" ? 0.34 : 0.45, 0.605 + Math.abs(k - 8) * 0.002 + t * 0.02, new THREE.Vector3(0, 4.5, 0));
    }
  });
  return out;
}

function Species({ kind, items, detail }: { kind: FlowerKind; items: Item[]; detail: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const progress = useProgress();
  const last = useRef(-1);
  const geo = flowerGeometry(kind, detail);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: kind === "leaf" ? 0.6 : 0.72 });
    m.emissive = new THREE.Color(0, 0, 0);
    return m;
  }, [kind]);
  useEffect(() => () => mat.dispose(), [mat]);
  useEffect(() => {
    const m = mesh.current!; items.forEach((it, i) => m.setColorAt(i, it.color));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    last.current = -1;
  }, [items]);
  const o = useMemo(() => new THREE.Object3D(), []);
  const sway = useMemo(() => new THREE.Quaternion(), []);
  const axis = useMemo(() => new THREE.Vector3(0, 0, 1), []);
  useFrame(({ clock }) => {
    const m = mesh.current; if (!m) return;
    const p = progress.current;
    m.visible = p > 0.499;
    if (!m.visible) { last.current = -1; return; }
    // matrices only need rewriting while growing; a slow breeze runs at reduced cost afterwards
    const growing = p < 0.7 && Math.abs(p - last.current) > 0.00005;
    if (!growing && Math.abs(p - last.current) < 0.00005 && (clock.elapsedTime * 30) % 2 > 1) return;
    last.current = p;
    const t = clock.elapsedTime;
    items.forEach((it, i) => {
      const raw = seg(p, it.at, it.at + 0.045), k = raw <= 0 ? 0 : outBack(raw), travel = 1 - outCubic(raw);
      o.position.copy(it.pos).addScaledVector(it.off, travel);
      sway.setFromAxisAngle(axis, (1 - clamp(raw)) * -2.2 + Math.sin(t * 0.8 + it.phase) * 0.05);
      o.quaternion.copy(it.q).multiply(sway);
      o.scale.setScalar(Math.max(0, k) * it.s);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    const glow = seg(p, 0.88, 0.94);
    mat.emissive.setRGB(0.05 * glow, 0.028 * glow, 0.015 * glow);
  });
  return <instancedMesh ref={mesh} args={[geo, mat, items.length]} frustumCulled={false} visible={false} />;
}

/** Woody branches that visibly extend before the blooms arrive. */
function Branches() {
  const progress = useProgress();
  const list = useMemo(() => {
    const r = rng(5);
    return [-1, 1].flatMap((s) => Array.from({ length: 11 }, (_, i) => {
      const start = i < 6 ? new THREE.Vector3(s * 7.4, 1.2 + r(), -0.4) : new THREE.Vector3(s * 7.5, 6.5, -0.9);
      const end = start.clone().add(new THREE.Vector3(-s * (0.3 + r() * 2.4) + s * (i % 3 === 0 ? 2 : 0), (i < 6 ? 0.6 : -1.2) + r() * 2.2, r() * 1.2 - 0.3));
      const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(s * r() * 0.5, 0.5 + r() * 0.6, 0.3));
      return { geo: new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, end), 30, 0.022, 5), at: 0.505 + r() * 0.07 };
    }));
  }, []);
  useFrame(() => list.forEach(({ geo, at }) => geo.setDrawRange(0, Math.floor(outCubic(seg(progress.current, at, at + 0.07)) * 30) * 30)));
  return <>{list.map((b, i) => <mesh key={i} geometry={b.geo}><meshStandardMaterial color="#6b5238" roughness={0.9} /></mesh>)}</>;
}

export function FloralInstallation({ density = 1, detail = 5, palette = IVORY }: { density?: number; detail?: number; palette?: Palette }) {
  const items = useMemo(() => layout(density, palette), [density, palette]);
  return (
    <group>
      <Branches />
      {(Object.keys(items) as FlowerKind[]).map((k) => <Species key={k} kind={k} items={items[k]} detail={detail} />)}
    </group>
  );
}
