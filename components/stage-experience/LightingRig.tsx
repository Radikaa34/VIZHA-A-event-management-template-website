"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useProgress } from "@/lib/three/progress";
import { inOut, seg } from "@/lib/utils/math";
import { Assemble } from "./Assemble";
import { Glow } from "./Glow";

const UP = new THREE.Vector3(0, 1, 0);
/** Box truss: four chords plus zig-zag bracing, drawn as one instanced mesh. */
export function Truss({ length, size = 0.42 }: { length: number; size?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const struts = useMemo(() => {
    const out: [THREE.Vector3, THREE.Vector3, number][] = [], h = size / 2, n = Math.max(1, Math.round(length / size));
    const c = [[-h, -h], [h, -h], [h, h], [-h, h]];
    c.forEach(([y, z]) => out.push([new THREE.Vector3(-length / 2, y, z), new THREE.Vector3(length / 2, y, z), 0.035]));
    for (let i = 0; i < n; i++) {
      const a = -length / 2 + (i * length) / n, b = a + length / n;
      c.forEach(([y, z], k) => {
        const [y2, z2] = c[(k + 1) % 4];
        out.push([new THREE.Vector3(i % 2 ? b : a, y, z), new THREE.Vector3(i % 2 ? a : b, y2, z2), 0.016]);
        out.push([new THREE.Vector3(a, y, z), new THREE.Vector3(a, y2, z2), 0.016]);
      });
    }
    return out;
  }, [length, size]);
  const init = (m: THREE.InstancedMesh | null) => {
    ref.current = m; if (!m) return;
    const o = new THREE.Object3D(), d = new THREE.Vector3();
    struts.forEach(([a, b, r], i) => {
      d.subVectors(b, a); o.position.addVectors(a, b).multiplyScalar(0.5);
      o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  };
  return (
    <instancedMesh ref={init} args={[undefined, undefined, struts.length]}>
      <cylinderGeometry args={[1, 1, 1, 6]} />
      <meshStandardMaterial color="#8f8a84" metalness={0.9} roughness={0.38} />
    </instancedMesh>
  );
}

const beamShader = {
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 color; uniform float power; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float fall=pow(vUv.y,1.7); gl_FragColor=vec4(color,edge*fall*power); }`,
};
/** Volumetric-looking beam: an open cone with view-dependent additive falloff (no ray marching). */
export function Beam({ length, radius, color, at, strength = 0.2 }: { length: number; radius: number; color: string; at: [number, number]; strength?: number }) {
  const progress = useProgress();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ color: { value: new THREE.Color(color) }, power: { value: 0 } }), [color]);
  useFrame(({ clock }) => {
    const p = progress.current;
    if (mat.current) mat.current.uniforms.power.value = seg(p, ...at) * strength * (1 - 0.35 * seg(p, 0.5, 0.6) + 0.15 * seg(p, 0.84, 0.94)) * (0.94 + Math.sin(clock.elapsedTime * 1.3 + length) * 0.06);
  });
  return (
    <mesh position={[0, -length / 2, 0]}>
      <cylinderGeometry args={[0.1, radius, length, 28, 1, true]} />
      <shaderMaterial ref={mat} {...beamShader} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

/** Moving head: yoke, body and lens. Rotates from parked into its aim as it comes online. */
export function Fixture({ x, y, z, aim, color, on, drop, length = 8, radius = 1.25 }: { x: number; y: number; z: number; aim: [number, number]; color: string; on: [number, number]; drop: [number, number]; length?: number; radius?: number }) {
  const head = useRef<THREE.Group>(null), lens = useRef<THREE.MeshBasicMaterial>(null);
  const progress = useProgress();
  const lit = useMemo(() => new THREE.Color(color).multiplyScalar(2), [color]);
  useFrame(({ clock }) => {
    const p = progress.current, k = inOut(seg(p, drop[0] + 0.012, on[1]));
    const show = seg(p, 0.84, 0.9) * (1 - seg(p, 0.975, 1) * 0.6);
    if (head.current) {
      head.current.rotation.z = aim[0] * k + (1 - k) * 2.6 + Math.sin(clock.elapsedTime * 0.5 + x) * 0.1 * show;
      head.current.rotation.x = aim[1] * k + Math.cos(clock.elapsedTime * 0.4 + x * 2) * 0.06 * show;
    }
    lens.current?.color.set("#14110f").lerp(lit, seg(p, ...on));
  });
  return (
    <Assemble at={drop} position={[x, y, z]} from={[0, 6, 0]}>
      <mesh><boxGeometry args={[0.36, 0.14, 0.36]} /><meshStandardMaterial color="#222" metalness={0.8} roughness={0.4} /></mesh>
      <group ref={head} position={[0, -0.3, 0]}>
        {[-0.24, 0.24].map((s) => <mesh key={s} position={[s, 0.07, 0]}><boxGeometry args={[0.06, 0.4, 0.14]} /><meshStandardMaterial color="#2a2827" metalness={0.8} roughness={0.4} /></mesh>)}
        <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.15, 0.21, 0.46, 18]} /><meshStandardMaterial color="#1b1a19" metalness={0.85} roughness={0.32} /></mesh>
        <mesh position={[0, -0.335, 0]} rotation-x={Math.PI / 2}><circleGeometry args={[0.175, 20]} /><meshBasicMaterial ref={lens} color="#14110f" side={THREE.DoubleSide} toneMapped={false} /></mesh>
        <group position={[0, -0.34, 0]}><Beam length={length} radius={radius} color={color} at={on} /></group>
      </group>
      <Glow position={[0, -0.62, 0.15]} size={0.9} color={color} at={on} max={0.55} />
    </Assemble>
  );
}

export function LightingRig({ beams = 10 }: { beams?: number }) {
  const xs = Array.from({ length: beams }, (_, i) => -7.2 + (i * 14.4) / (beams - 1));
  return (
    <group>
      {[-1, 1].map((s) => [-2.2, 2.9].map((z, j) => (
        <Assemble key={`${s}${j}`} at={[0.25 + j * 0.01, 0.292 + j * 0.01]} position={[s * 8.9, 4.4, z]} from={[0, -10, 0]}>
          <group rotation-z={Math.PI / 2}><Truss length={8.8} /></group>
          <mesh position={[0, -4.35, 0]}><boxGeometry args={[0.9, 0.12, 0.9]} /><meshStandardMaterial color="#2a2725" metalness={0.7} roughness={0.5} /></mesh>
        </Assemble>
      )))}
      {[-2.2, 2.9].map((z, j) => (
        <Assemble key={z} at={[0.275 + j * 0.012, 0.312 + j * 0.012]} position={[0, 9, z]} from={[j ? 24 : -24, 0, 0]}><Truss length={18.2} /></Assemble>
      ))}
      {[-8.9, 8.9].map((x) => (
        <Assemble key={x} at={[0.295, 0.33]} position={[x, 9, 0.35]} from={[0, 6, 0]}><group rotation-y={Math.PI / 2}><Truss length={5.1} /></group></Assemble>
      ))}
      {/* centre spot fires first, then pairs working outwards */}
      <Fixture x={0} y={8.65} z={2.9} aim={[0, 0.34]} color="#ffe2b8" drop={[0.292, 0.318]} on={[0.318, 0.327]} length={9} radius={1.7} />
      {xs.map((x, i) => {
        const o = Math.abs(i - (beams - 1) / 2), d = 0.298 + o * 0.006, on = 0.334 + o * 0.0075;
        return <Fixture key={i} x={x} y={8.65} z={-2.2} aim={[-x * 0.045, -0.12 - (i % 2) * 0.22]} color={i % 3 === 1 ? "#f0b9a8" : "#ffd59a"} drop={[d, d + 0.028]} on={[on, on + 0.012]} />;
      })}
      {[-6.2, -3.4, 3.4, 6.2].map((x, i) => (
        <Fixture key={x} x={x} y={8.65} z={2.9} aim={[-x * 0.07, 0.3]} color="#fff0d8" drop={[0.31 + i * 0.004, 0.34 + i * 0.004]} on={[0.355 + i * 0.006, 0.366 + i * 0.006]} radius={1.05} />
      ))}
    </group>
  );
}
