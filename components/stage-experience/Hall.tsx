"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { woodTexture } from "@/lib/three/textures";

/** The empty venue: polished floor, arcaded side walls, panelled rear wall and ceiling coffers. */
export function Hall() {
  const floor = useMemo(() => { const t = woodTexture().clone(); t.repeat.set(10, 10); t.needsUpdate = true; return t; }, []);
  const arch = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.1, 0); s.lineTo(-2.1, 10.5); s.lineTo(2.1, 10.5); s.lineTo(2.1, 0); s.lineTo(1.45, 0);
    s.lineTo(1.45, 6.4); s.absarc(0, 6.4, 1.45, 0, Math.PI, false); s.lineTo(-1.45, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1, curveSegments: 20 });
  }, []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 70]} />
        <meshStandardMaterial map={floor} roughness={0.32} metalness={0.35} />
      </mesh>
      {[-1, 1].map((s) => [-6, -1.6, 2.8, 7.2, 11.6].map((z) => (
        <group key={`${s}${z}`}>
          <mesh geometry={arch} position={[s * 14.5, 0, z]} rotation-y={(-s * Math.PI) / 2}><meshStandardMaterial color="#4a4038" roughness={0.85} /></mesh>
          <mesh position={[s * 15.4, 4.5, z]}><boxGeometry args={[0.2, 9, 3]} /><meshStandardMaterial color="#1d1917" roughness={1} /></mesh>
        </group>
      )))}
      <mesh position={[0, 8, -8.2]}><boxGeometry args={[34, 16, 0.4]} /><meshStandardMaterial color="#231e1b" roughness={0.95} /></mesh>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={i} position={[(i - 6) * 2.5, 7, -7.9]}><boxGeometry args={[0.14, 14, 0.16]} /><meshStandardMaterial color="#4b3f34" roughness={0.6} metalness={0.4} /></mesh>
      ))}
      {[-6, -1, 4, 9].map((z) => (
        <mesh key={z} position={[0, 12.8, z]}><boxGeometry args={[31, 0.45, 0.5]} /><meshStandardMaterial color="#2c2521" roughness={0.9} /></mesh>
      ))}
    </group>
  );
}
