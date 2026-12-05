import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../utils/math";

/** A single cupped petal with a ruffled, curled rim. Vertex colour darkens toward the heart. */
function petal(len: number, wid: number, cup: number, curl: number, base: number, seg = 5) {
  const g = new THREE.PlaneGeometry(1, 1, seg, seg);
  const p = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + 0.5;
    const w = wid * Math.sin(Math.PI * Math.min(0.88, v * 0.82 + 0.06));
    const x = (u * w) / 2;
    const y = v * len;
    const z = cup * u * u * wid * 0.5 + cup * v * v * len * 0.35 - curl * Math.pow(v, 4) * len + Math.sin(u * 7) * 0.025 * v;
    p.setXYZ(i, x, y, z);
    const s = base + (1 - base) * Math.pow(v, 0.8);
    col.set([s, s * (0.96 + 0.04 * v), s * (0.94 + 0.06 * v)], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}

/** Rose / peony head: petals on a golden-angle spiral, tight at the centre and open outside. Faces +Z. */
function bloom(count: number, o: { open: number; width: number; curl: number; detail: number; seed: number }) {
  const r = rng(o.seed), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const g = petal(0.2 + t * 0.34, 0.2 + t * o.width, 1.1 - t * 0.7, o.curl * t, 0.45 + t * 0.2, o.detail);
    g.rotateX(0.08 + Math.pow(t, 1.35) * o.open + (r() - 0.5) * 0.15);
    const m = new THREE.Matrix4().makeRotationZ(i * 2.39996 + r() * 0.3);
    g.translate(0, 0.012 + t * 0.045, -t * 0.05);
    g.applyMatrix4(m);
    parts.push(g);
  }
  const out = mergeGeometries(parts)!;
  parts.forEach((g) => g.dispose());
  out.computeVertexNormals();
  return out;
}

function leafSpray(detail: number) {
  const r = rng(21), parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const g = petal(0.42 + r() * 0.2, 0.2, 0.5, 0.2, 0.6, detail);
    g.rotateX((r() - 0.5) * 1.1);
    g.rotateZ(i * 0.72 + r() * 0.4);
    g.translate((r() - 0.5) * 0.25, (r() - 0.5) * 0.25, -0.08 - r() * 0.1);
    parts.push(g);
  }
  const out = mergeGeometries(parts)!; parts.forEach((g) => g.dispose());
  out.computeVertexNormals();
  return out;
}

function blossom(detail: number) {
  const r = rng(33), parts: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 6; f++) {
    const cx = (r() - 0.5) * 0.55, cy = (r() - 0.5) * 0.55, cz = r() * 0.14;
    for (let i = 0; i < 5; i++) {
      const g = petal(0.1, 0.09, 0.5, 0.1, 0.65, Math.max(2, detail - 2));
      g.rotateX(1.0); g.rotateZ((i / 5) * Math.PI * 2 + f); g.translate(cx, cy, cz);
      parts.push(g);
    }
  }
  const out = mergeGeometries(parts)!; parts.forEach((g) => g.dispose());
  out.computeVertexNormals();
  return out;
}

export type FlowerKind = "rose" | "peony" | "blossom" | "leaf";
const cache = new Map<string, THREE.BufferGeometry>();
export function flowerGeometry(kind: FlowerKind, detail: number) {
  const key = kind + detail;
  let g = cache.get(key);
  if (!g) {
    g = kind === "rose" ? bloom(detail > 3 ? 20 : 14, { open: 1.2, width: 0.24, curl: 0.22, detail, seed: 4 })
      : kind === "peony" ? bloom(detail > 3 ? 30 : 18, { open: 1.4, width: 0.2, curl: 0.1, detail, seed: 8 })
      : kind === "leaf" ? leafSpray(detail) : blossom(detail);
    cache.set(key, g);
  }
  return g;
}
