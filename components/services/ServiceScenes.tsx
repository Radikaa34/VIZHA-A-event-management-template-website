"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useProgress, useScrub } from "@/lib/three/progress";
import { glowTexture } from "@/lib/three/textures";
import { rng, seg, outCubic } from "@/lib/utils/math";
import { Assemble } from "../stage-experience/Assemble";
import { Fixture, Truss } from "../stage-experience/LightingRig";
import { chair, Flame, Table } from "../stage-experience/Decorations";
import { Glow } from "../stage-experience/Glow";
import { useStudioEnvironment } from "../stage-experience/SceneLights";
import { Chandelier } from "../stage-experience/Chandeliers";
import type { Palette } from "../stage-experience/FloralInstallation";
import { GOLD } from "../stage-experience/StageStructure";

export const BLOOM: Palette = { rose: ["#8d3b52", "#c9667c", "#f0d3cf"], peony: ["#b34a68", "#e7a7b2", "#6d2c46"], blossom: ["#f6e1e6", "#d7a1b5"], leaf: ["#33503f", "#4f6b4c"] };

function Lights({ color, a, b, ambient = 0.35 }: { color: string; a: string; b: string; ambient?: number }) {
  useStudioEnvironment();
  const progress = useProgress();
  const l = useRef<THREE.PointLight[]>([]), h = useRef<THREE.HemisphereLight>(null);
  useFrame(({ scene }) => {
    const p = progress.current;
    scene.environmentIntensity = 0.05 + seg(p, 0.1, 0.8) * 0.2;
    if (h.current) h.current.intensity = 0.15 + seg(p, 0, 0.5) * ambient;
    l.current.forEach((x, i) => (x.intensity = seg(p, 0.35 + i * 0.1, 0.65 + i * 0.1) * 55));
  });
  return (
    <>
      <color attach="background" args={["#0b0a0a"]} />
      <fog attach="fog" args={["#0b0a0a", 24, 55]} />
      <hemisphereLight ref={h} args={[color, "#111", 0.15]} />
      <directionalLight position={[4, 10, 12]} intensity={0.5} color={color} />
      {[a, b, color].map((c, i) => <pointLight key={i} ref={(x) => { if (x) l.current[i] = x; }} position={[[-7, 5, 2], [7, 5, 2], [0, 3, 6]][i] as [number, number, number]} color={c} intensity={0} decay={1.5} />)}
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[70, 60]} /><meshStandardMaterial color="#17151a" roughness={0.28} metalness={0.55} /></mesh>
    </>
  );
}

/** LED wall: a procedural shader that powers on tile by tile. */
function LedWall({ w, h, position, a, b, mode, at, rotation = 0 }: { w: number; h: number; position: [number, number, number]; a: string; b: string; mode: number; at: [number, number]; rotation?: number }) {
  const progress = useProgress();
  const uniforms = useMemo(() => ({ on: { value: 0 }, time: { value: 0 }, mode: { value: mode }, a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) }, size: { value: new THREE.Vector2(w, h) } }), [a, b, mode, w, h]);
  const m = useRef<THREE.ShaderMaterial>(null);
  useFrame(({ clock }) => { if (!m.current) return; m.current.uniforms.on.value = seg(progress.current, ...at); m.current.uniforms.time.value = clock.elapsedTime; });
  return (
    <group position={position} rotation-y={rotation}>
      <mesh position={[0, 0, -0.1]}><boxGeometry args={[w + 0.2, h + 0.2, 0.15]} /><meshStandardMaterial color="#111" metalness={0.7} roughness={0.4} /></mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <shaderMaterial ref={m} uniforms={uniforms} toneMapped={false}
          vertexShader="varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader={`uniform float on,time,mode; uniform vec3 a,b; uniform vec2 size; varying vec2 vUv;
          float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
          void main(){ vec2 px=vUv*size*14.; vec2 cell=floor(px)/(size*14.);
            vec2 q=(cell-.5)*vec2(size.x/size.y,1.);
            float v = mode<.5 ? smoothstep(.02,0.,abs(fract(length(q-vec2(.35,-.1))*5.-time*.12)-.5)-.04)*.8 + .35*smoothstep(.9,0.,length(q))
                              : pow(.5+.5*sin(q.x*9.+sin(q.y*7.+time)*2.+time*1.4),3.)+.25*step(.93,h(cell+floor(time*3.)));
            vec3 c=mix(a*.18,b,clamp(v,0.,1.3));
            float tile=step(h(floor(vUv*vec2(10.,5.))),on*1.05);
            float dot_=smoothstep(.62,.2,length(fract(px)-.5));
            gl_FragColor=vec4(c*tile*(.35+.65*dot_)*min(on*2.,1.),1.);
            #include <colorspace_fragment>
          }`} />
      </mesh>
    </group>
  );
}

function Seats({ rows, cols, at }: { rows: number; cols: number; at: [number, number] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useScrub((p) => {
    const m = mesh.current; if (!m) return; const o = new THREE.Object3D(); let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * 0.82; const k = outCubic(seg(p, at[0] + r * 0.035 + Math.abs(x) * 0.008, at[1] + r * 0.035 + Math.abs(x) * 0.008));
      o.position.set(x + Math.sign(x) * 0.9, (1 - k) * -1.5, 3.8 + r * 1.15); o.rotation.y = Math.PI; o.scale.setScalar(Math.max(0.001, k)); o.updateMatrix(); m.setMatrixAt(i++, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[chair(), undefined, rows * cols]} frustumCulled={false}><meshStandardMaterial color="#8d8f98" metalness={0.8} roughness={0.35} /></instancedMesh>;
}

export function Corporate() {
  return (
    <group>
      <Lights color="#c3d4ff" a="#3d6dff" b="#86b8ff" />
      <Assemble at={[0, 0.2]} from={[0, -1, 0]} position={[0, 0.35, 0]}><mesh><boxGeometry args={[15, 0.7, 5]} /><meshStandardMaterial color="#1c1e25" metalness={0.6} roughness={0.25} /></mesh><mesh position={[0, 0.3, 2.52]}><boxGeometry args={[15, 0.05, 0.03]} /><meshBasicMaterial color="#8fb4ff" toneMapped={false} /></mesh></Assemble>
      <LedWall w={9} h={4.6} position={[0, 3.6, -2.2]} a="#12275c" b="#9cc2ff" mode={0} at={[0.15, 0.45]} />
      {[-1, 1].map((s) => <LedWall key={s} w={2.6} h={4.6} position={[s * 6.5, 3.6, -1.5]} rotation={-s * 0.35} a="#0e1d45" b="#5d8dff" mode={0} at={[0.25, 0.55]} />)}
      <Assemble at={[0.2, 0.4]} from={[0, 6, 0]} position={[0, 7, 0]}><Truss length={16} /></Assemble>
      {[-6, -3.5, 3.5, 6].map((x, i) => <Fixture key={x} x={x} y={6.65} z={0} aim={[-x * 0.05, -0.1]} color="#a9c6ff" drop={[0.22, 0.4]} on={[0.4 + i * 0.05, 0.45 + i * 0.05]} length={6.5} radius={1} />)}
      <Assemble at={[0.35, 0.5]} from={[-5, 0, 0]} position={[-3.4, 1.35, 1.2]}><mesh><boxGeometry args={[0.8, 1.3, 0.55]} /><meshStandardMaterial color="#d9dbe0" metalness={0.5} roughness={0.2} /></mesh></Assemble>
      <Seats rows={5} cols={14} at={[0.4, 0.6]} />
    </group>
  );
}

function Balloons() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const progress = useProgress();
  const items = useMemo(() => {
    const r = rng(42), cols = ["#e9ddce", "#a78b72", "#75464d", "#d9a7a0", "#f8f5ef"];
    return Array.from({ length: 190 }, (_, i) => {
      const t = i / 190, a = Math.PI * (1 - t);
      const big = 0.2 + r() * 0.28;
      return { x: Math.cos(a) * 4.9 + (r() - 0.5) * 0.9, y: 1 + Math.sin(a) * 4.4 + (r() - 0.5) * 0.8, z: -1.6 + (r() - 0.5) * 0.9, s: big, c: new THREE.Color(cols[Math.floor(r() * 5)]), at: 0.12 + t * 0.4 + r() * 0.05 };
    });
  }, []);
  useFrame(({ clock }) => {
    const m = mesh.current; if (!m) return; const o = new THREE.Object3D();
    items.forEach((b, i) => { const k = outCubic(seg(progress.current, b.at, b.at + 0.12)); o.position.set(b.x, b.y - (1 - k) * 2 + Math.sin(clock.elapsedTime + i) * 0.025, b.z); o.scale.set(b.s * k, b.s * 1.15 * k, b.s * k); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, b.c); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} frustumCulled={false}><sphereGeometry args={[1, 24, 18]} /><meshPhysicalMaterial roughness={0.22} metalness={0.35} clearcoat={1} /></instancedMesh>;
}

export function Private() {
  return (
    <group>
      <Lights color="#ffd9cf" a="#ff8fa6" b="#ffb070" />
      <mesh position={[0, 5, -3]}><planeGeometry args={[40, 16]} /><meshStandardMaterial color="#35202a" roughness={0.9} /></mesh>
      <Balloons />
      <Assemble at={[0.25, 0.45]} position={[0, 3, -2]} grow><mesh><torusGeometry args={[2.3, 0.05, 10, 90]} /><meshStandardMaterial {...GOLD} /></mesh></Assemble>
      <Table position={[0, 0, 1.6]} at={0.3} palette={BLOOM} linen="#5b2f3c" seed={9} detail={5} />
      {[-1, 1].map((s) => <Table key={s} position={[s * 4.2, 0, 3]} at={0.38} palette={BLOOM} seed={s + 15} linen="#efe3da" />)}
      <Chandelier position={[0, 6.1, 0]} scale={0.8} at={[0.45, 0.65]} lit={[0.65, 0.8]} />
      {Array.from({ length: 70 }, (_, i) => <Glow key={i} position={[-8 + (i % 35) * 0.47, 6.8 - Math.abs(Math.sin(i * 0.37)) * 0.9 - (i > 34 ? 0.8 : 0), -2.8 + (i > 34 ? 0.5 : 0)]} size={0.35} at={[0.5 + (i % 35) * 0.008, 0.55 + (i % 35) * 0.008]} />)}
      {[-1, 1].map((s) => <group key={s} position={[s * 2.2, 0, 3.6]}>{[0, 1, 2].map((i) => <group key={i} position={[s * i * 0.3, 0, -i * 0.25]}><mesh position={[0, 0.2 + i * 0.18, 0]}><cylinderGeometry args={[0.09, 0.11, 0.4 + i * 0.36, 16]} /><meshStandardMaterial {...GOLD} /></mesh><Flame position={[0, 0.48 + i * 0.36, 0]} at={[0.6, 0.7]} phase={i} /></group>)}</group>)}
    </group>
  );
}

function Crowd() {
  const ref = (m: THREE.InstancedMesh | null) => {
    if (!m) return; const o = new THREE.Object3D(), r = rng(8);
    for (let i = 0; i < 260; i++) { o.position.set((r() - 0.5) * 24, 0.2 + r() * 0.35, 5 + r() * 9); o.scale.setScalar(0.22 + r() * 0.06); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere();
  };
  return <instancedMesh ref={ref} args={[undefined, undefined, 260]}><capsuleGeometry args={[1, 1.6, 4, 10]} /><meshStandardMaterial color="#09080a" roughness={1} /></instancedMesh>;
}

export function Concert() {
  const haze = useRef<THREE.SpriteMaterial>(null);
  useScrub((p) => { if (haze.current) haze.current.opacity = seg(p, 0.55, 0.9) * 0.22; });
  return (
    <group>
      <Lights color="#e8c8ff" a="#ff3d7f" b="#4b6dff" ambient={0.15} />
      <Assemble at={[0, 0.15]} from={[0, -1.4, 0]} position={[0, 0.6, -0.5]}><mesh><boxGeometry args={[17, 1.2, 6]} /><meshStandardMaterial color="#121114" metalness={0.7} roughness={0.3} /></mesh></Assemble>
      <LedWall w={8.5} h={4.8} position={[0, 4, -3]} a="#33062a" b="#ff5a8c" mode={1} at={[0.35, 0.65]} />
      {[-1, 1].map((s) => <LedWall key={s} w={3} h={5.6} position={[s * 6.6, 4.2, -2]} rotation={-s * 0.3} a="#0a0d3a" b="#6c7dff" mode={1} at={[0.45, 0.75]} />)}
      {[-1, 1].map((s) => <Assemble key={s} at={[0.08, 0.28]} from={[s * 8, 0, 0]} position={[s * 8.8, 4.2, 0]}><group rotation-z={Math.PI / 2}><Truss length={8.4} size={0.6} /></group></Assemble>)}
      {[0, 1].map((i) => <Assemble key={i} at={[0.15 + i * 0.07, 0.35 + i * 0.07]} from={[0, 8, 0]} position={[0, 8.4 - i * 1, -1 - i * 1.2 + 1.2]}><Truss length={18.2} size={0.5} /></Assemble>)}
      {Array.from({ length: 12 }, (_, i) => { const x = -7.7 + i * 1.4; return <Fixture key={i} x={x} y={8} z={0.4} aim={[Math.sin(i * 1.7) * 0.55, -0.15 + (i % 3) * 0.2]} color={["#ff3d7f", "#5a7dff", "#ffd0a0"][i % 3]} drop={[0.25, 0.45]} on={[0.5 + (i % 6) * 0.05, 0.54 + (i % 6) * 0.05]} length={9.5} radius={0.9} />; })}
      <Crowd />
      <sprite position={[0, 2.5, 3]} scale={[22, 7, 1]}><spriteMaterial ref={haze} map={glowTexture()} color="#b05ad0" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    </group>
  );
}

