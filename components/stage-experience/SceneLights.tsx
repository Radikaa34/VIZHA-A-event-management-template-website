"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useProgress } from "@/lib/three/progress";
import { seg, smooth } from "@/lib/utils/math";

/** Image-based reflections generated locally (no HDR download). */
export function useStudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), room = new RoomEnvironment();
    const rt = pm.fromScene(room, 0.04);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); room.dispose(); };
  }, [gl, scene]);
}

/**
 * A fixed set of real lights whose intensities are scrubbed. The light count never changes,
 * so three.js never recompiles shaders mid-scroll.
 */
export function SceneLights({ shadows }: { shadows: boolean }) {
  useStudioEnvironment();
  const progress = useProgress();
  const scene = useThree((s) => s.scene);
  const hemi = useRef<THREE.HemisphereLight>(null), key = useRef<THREE.DirectionalLight>(null), spot = useRef<THREE.SpotLight>(null);
  const sides = useRef<THREE.PointLight[]>([]), wash = useRef<THREE.PointLight>(null), back = useRef<THREE.PointLight>(null);
  const floral = useRef<THREE.PointLight[]>([]), chand = useRef<THREE.PointLight>(null), hall = useRef<THREE.PointLight[]>([]);
  useFrame(() => {
    const p = progress.current, r = (a: number, b: number) => smooth(seg(p, a, b));
    const work = r(0.1, 0.17), final = r(0.82, 0.85);
    scene.environmentIntensity = 0.12 + r(0.35, 0.38) * 0.04 + final * 0.02 + r(0.94, 0.98) * 0.03;
    if (hemi.current) hemi.current.intensity = 0.55 - work * 0.15 + r(0.355, 0.38) * 0.1 + r(0.95, 0.98) * 0.08;
    if (key.current) key.current.intensity = 0.6 + work * 0.27 - r(0.8, 0.83) * 0.5 + r(0.855, 0.885) * 0.25;
    if (spot.current) spot.current.intensity = r(0.318, 0.328) * 80 + r(0.855, 0.88) * 12;
    sides.current.forEach((l) => (l.intensity = r(0.34, 0.36) * 20 + r(0.862, 0.89) * 12));
    if (wash.current) wash.current.intensity = r(0.355, 0.375) * 7 + r(0.88, 0.912) * 11;
    if (back.current) back.current.intensity = r(0.46, 0.5) * 4 + r(0.885, 0.915) * 6;
    floral.current.forEach((l) => (l.intensity = r(0.9, 0.93) * 8));
    if (chand.current) chand.current.intensity = r(0.9, 0.935) * 13;
    hall.current.forEach((l) => (l.intensity = 16 * (1 - work) + r(0.358, 0.38) * 12 + r(0.935, 0.965) * 48));
  });
  const reg = (arr: React.RefObject<THREE.PointLight[]>, i: number) => (l: THREE.PointLight | null) => { if (l) arr.current[i] = l; };
  return (
    <>
      <hemisphereLight ref={hemi} args={["#b9a99a", "#1a120d", 0.1]} />
      <directionalLight ref={key} position={[5, 11, 13]} color="#ffeedb" intensity={0.07} castShadow={shadows} shadow-mapSize={[1024, 1024]} shadow-camera-left={-13} shadow-camera-right={13} shadow-camera-top={13} shadow-camera-bottom={-6} shadow-bias={-0.0006} shadow-normalBias={0.03} />
      <spotLight ref={spot} position={[0, 9, 4.5]} angle={0.55} penumbra={0.8} color="#ffdfb0" intensity={0} decay={1.5} />
      {[-7, 7].map((x, i) => <pointLight key={x} ref={reg(sides, i)} position={[x, 5.5, 2.5]} color="#ffbd80" intensity={0} decay={1.6} />)}
      <pointLight ref={wash} position={[0, 2, 4.2]} color="#ffc27a" intensity={0} decay={1.5} />
      <pointLight ref={back} position={[0, 4.6, -1.8]} color="#ffb877" intensity={0} decay={1.6} />
      {[-5.8, 5.8].map((x, i) => <pointLight key={x} ref={reg(floral, i)} position={[x, 3, 2]} color="#ffd9c4" intensity={0} decay={1.8} />)}
      <pointLight ref={chand} position={[0, 5.8, 0.8]} color="#ffd097" intensity={0} decay={1.6} />
      {[-12.5, 12.5].map((x, i) => <pointLight key={x} ref={reg(hall, i)} position={[x, 6, 3]} color="#e89a62" intensity={0} decay={1.5} />)}
    </>
  );
}
