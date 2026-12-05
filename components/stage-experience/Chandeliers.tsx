"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useScrub } from "@/lib/three/progress";
import { seg } from "@/lib/utils/math";
import { Assemble } from "./Assemble";
import { Glow } from "./Glow";
import { GOLD } from "./StageStructure";

export function Chandelier({ position, scale = 1, at, lit }: { position: [number, number, number]; scale?: number; at: [number, number]; lit: [number, number] }) {
  const bulbs = useRef<THREE.MeshBasicMaterial>(null), crystal = useRef<THREE.MeshStandardMaterial>(null);
  const warm = useMemo(() => new THREE.Color("#ffd9a0").multiplyScalar(2.5), []);
  useScrub((p) => {
    const k = seg(p, ...lit);
    bulbs.current?.color.set("#3a2c1c").lerp(warm, k);
    if (crystal.current) crystal.current.emissiveIntensity = 0.04 + k * 0.7;
  });
  const tiers = [{ r: 0.9, y: 0, n: 12 }, { r: 0.55, y: 0.45, n: 8 }];
  const drops = useMemo(() => {
    const out: [number, number, number, number][] = [];
    [[0.9, 0, 44], [0.55, 0.45, 28], [0.3, -0.4, 14]].forEach(([r, y, n]) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, len = 3 + ((i % 4 === 0 ? 2 : i % 2) as number);
        for (let j = 0; j < len; j++) out.push([Math.cos(a) * r, y - 0.1 - j * 0.1 - Math.sin((i % 4) / 4 * Math.PI) * 0.05, Math.sin(a) * r, j === len - 1 ? 0.055 : 0.028]);
      }
    });
    for (let j = 0; j < 8; j++) out.push([0, -0.45 - j * 0.09, 0, 0.03 + (j === 7 ? 0.08 : 0)]);
    return out;
  }, []);
  const init = (m: THREE.InstancedMesh | null) => {
    if (!m) return;
    const o = new THREE.Object3D();
    drops.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.scale.set(s, s * 1.5, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  };
  return (
    <Assemble at={at} position={position} from={[0, 8, 0]} spin={[0, 2.4, 0]} ease="inOut">
      <group scale={scale}>
        <mesh position={[0, 3, 0]}><cylinderGeometry args={[0.02, 0.02, 4.6, 6]} /><meshStandardMaterial {...GOLD} /></mesh>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.05, 0.09, 1.2, 12]} /><meshStandardMaterial {...GOLD} /></mesh>
        {tiers.map((t) => (
          <group key={t.r} position={[0, t.y, 0]}>
            <mesh rotation-x={Math.PI / 2}><torusGeometry args={[t.r, 0.03, 8, 60]} /><meshStandardMaterial {...GOLD} /></mesh>
            {Array.from({ length: t.n }, (_, i) => {
              const a = (i / t.n) * Math.PI * 2;
              return (
                <group key={i} rotation-y={-a}>
                  <mesh position={[t.r / 2, 0.04, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.012, 0.012, t.r, 6]} /><meshStandardMaterial {...GOLD} /></mesh>
                  <mesh position={[t.r, 0.13, 0]}><cylinderGeometry args={[0.022, 0.022, 0.2, 8]} /><meshStandardMaterial color="#f5ead8" /></mesh>
                </group>
              );
            })}
          </group>
        ))}
        <instancedMesh args={[undefined, undefined, tiers.reduce((s, t) => s + t.n, 0)]} ref={(m) => {
          if (!m) return; const o = new THREE.Object3D(); let k = 0;
          tiers.forEach((t) => { for (let i = 0; i < t.n; i++) { const a = (i / t.n) * Math.PI * 2; o.position.set(Math.cos(a) * t.r, t.y + 0.28, Math.sin(a) * t.r); o.scale.set(1, 1.8, 1); o.updateMatrix(); m.setMatrixAt(k++, o.matrix); } });
          m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
        }}>
          <sphereGeometry args={[0.032, 8, 8]} /><meshBasicMaterial ref={bulbs} color="#3a2c1c" toneMapped={false} />
        </instancedMesh>
        <instancedMesh ref={init} args={[undefined, undefined, drops.length]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial ref={crystal} color="#fff4e2" metalness={0.7} roughness={0.08} emissive="#c99a5e" emissiveIntensity={0.04} flatShading />
        </instancedMesh>
        <Glow position={[0, 0.2, 0]} size={4.2} at={lit} max={0.5} />
      </group>
    </Assemble>
  );
}

export function Chandeliers() {
  return (
    <group>
      <Chandelier position={[0, 6.35, -0.7]} scale={1.05} at={[0.68, 0.73]} lit={[0.9, 0.925]} />
      {[-1, 1].map((s) => <Chandelier key={s} position={[s * 4.55, 6.6, 0.1]} scale={0.72} at={[0.697, 0.745]} lit={[0.912, 0.935]} />)}
      {[-1, 1].map((s) => <Chandelier key={s} position={[s * 8.4, 7.6, 6.2]} scale={0.8} at={[0.712, 0.76]} lit={[0.924, 0.946]} />)}
    </group>
  );
}
