"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { marbleTexture, woodTexture } from "@/lib/three/textures";
import { Assemble } from "./Assemble";

export const GOLD = { color: "#b8976c", metalness: 0.95, roughness: 0.34 } as const;

function Platform({ w, d }: { w: number; d: number }) {
  return (
    <group>
      <mesh castShadow receiveShadow><boxGeometry args={[w, 0.9, d]} /><meshStandardMaterial map={woodTexture()} roughness={0.55} metalness={0.15} /></mesh>
      <mesh position={[0, 0.3, d / 2 + 0.015]}><boxGeometry args={[w, 0.05, 0.03]} /><meshStandardMaterial {...GOLD} /></mesh>
      <mesh position={[0, -0.28, d / 2 + 0.015]}><boxGeometry args={[w, 0.025, 0.03]} /><meshStandardMaterial {...GOLD} /></mesh>
    </group>
  );
}

function archGeometry(r: number, h: number, t: number) {
  const pts = [new THREE.Vector3(-r, 0, 0), new THREE.Vector3(-r, h * 0.5, 0)];
  for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * r, h + Math.sin(a) * r, 0)); }
  pts.push(new THREE.Vector3(r, h * 0.5, 0), new THREE.Vector3(r, 0, 0));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1), 120, t, 10);
}

export function StageStructure() {
  const arches = useMemo(() => [archGeometry(3.1, 3.2, 0.11), archGeometry(2.75, 3.1, 0.045), archGeometry(1.5, 2.4, 0.07)], []);
  return (
    <group>
      {[-6.4, -3.2, 0, 3.2, 6.4].map((x, i) => (
        <Assemble key={x} at={[0.12 + Math.abs(i - 2) * 0.014, 0.175 + Math.abs(i - 2) * 0.014]} position={[x, 0.46, 0]} from={[0, -1.2, 0]} ease="back"><Platform w={3.18} d={6.4} /></Assemble>
      ))}
      <Assemble at={[0.16, 0.205]} position={[0, 0.2, 4]} from={[0, 0, 7]}><mesh castShadow receiveShadow><boxGeometry args={[6.4, 0.4, 1.2]} /><meshStandardMaterial map={woodTexture()} roughness={0.5} /></mesh></Assemble>
      {/* finished floor: marble inlay and gold border */}
      <Assemble at={[0.215, 0.25]} position={[0, 0.935, 0.15]} from={[0, 3.5, 0]}>
        <mesh receiveShadow><boxGeometry args={[15.4, 0.04, 5.8]} /><meshStandardMaterial map={marbleTexture()} roughness={0.2} metalness={0.15} color="#a89c8c" /></mesh>
        {[-2.9, 2.9].map((z) => <mesh key={z} position={[0, 0.025, z]}><boxGeometry args={[15.4, 0.02, 0.07]} /><meshStandardMaterial {...GOLD} /></mesh>)}
      </Assemble>
      {/* backdrop wall panels assemble from alternating sides */}
      {Array.from({ length: 9 }, (_, i) => (
        <Assemble key={i} at={[0.175 + i * 0.005, 0.22 + i * 0.005]} position={[(i - 4) * 1.5, 4.15, -3.05]} from={[0, i % 2 ? 9 : -7, -1]}>
          <mesh receiveShadow><boxGeometry args={[1.46, 6.4, 0.14]} /><meshStandardMaterial color="#5a4a40" roughness={0.78} /></mesh>
        </Assemble>
      ))}
      {[-1, 1].map((s) => (
        <Assemble key={s} at={[0.2, 0.248]} position={[s * 7.55, 3.7, -2.4]} from={[s * 9, 0, 0]}>
          <mesh castShadow><boxGeometry args={[0.9, 5.6, 0.7]} /><meshStandardMaterial color="#3a302a" roughness={0.6} /></mesh>
          {[-0.28, 0, 0.28].map((x) => <mesh key={x} position={[x, 0, 0.37]}><boxGeometry args={[0.05, 5.4, 0.04]} /><meshStandardMaterial {...GOLD} /></mesh>)}
          <mesh position={[0, 2.95, 0]}><boxGeometry args={[1.15, 0.3, 0.95]} /><meshStandardMaterial {...GOLD} /></mesh>
        </Assemble>
      ))}
      {/* decorative backdrop panels and gold arches (curtain scene) */}
      <Assemble at={[0.425, 0.47]} position={[0, 0.95, -2.9]} from={[0, -6, 0]}>
        <mesh position={[0, 3.2, 0]}><circleGeometry args={[2.72, 64, 0, Math.PI]} /><meshStandardMaterial color="#a8937a" roughness={0.9} /></mesh>
        <mesh position={[0, 1.6, 0]}><planeGeometry args={[5.44, 3.2]} /><meshStandardMaterial color="#a8937a" roughness={0.9} /></mesh>
      </Assemble>
      {arches.map((g, i) => (
        <Assemble key={i} at={[0.44 + i * 0.015, 0.485 + i * 0.012]} position={[0, 0.95, -2.72 + i * 0.07]} from={[0, 0, 5]} grow>
          <mesh geometry={g} castShadow><meshStandardMaterial {...GOLD} /></mesh>
        </Assemble>
      ))}
      {[-1, 1].map((s) => [4.35, 5.55].map((x, j) => (
        <Assemble key={`${s}${j}`} at={[0.45 + j * 0.012, 0.49 + j * 0.008]} position={[s * x, 3.8, -2.82]} from={[s * 5, 0, 1]} spin={[0, s * 1.5, 0]}>
          {[-0.42, 0.42].map((dx) => <mesh key={dx} position={[dx, 0, 0]}><boxGeometry args={[0.05, 5.2, 0.05]} /><meshStandardMaterial {...GOLD} /></mesh>)}
          {[-2.6, -1.3, 0, 1.3, 2.6].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.89, 0.04, 0.04]} /><meshStandardMaterial {...GOLD} /></mesh>)}
        </Assemble>
      )))}
    </group>
  );
}
