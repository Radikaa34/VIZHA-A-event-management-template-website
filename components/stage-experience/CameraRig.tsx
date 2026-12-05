"use client";
import { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useProgress } from "@/lib/three/progress";
import { SHOTS } from "@/lib/three/shots";
import { lerp, seg, smooth } from "@/lib/utils/math";

export function CameraRig({ instant = false }: { instant?: boolean }) {
  const progress = useProgress();
  const size = useThree((s) => s.size);
  const pos = useRef(new THREE.Vector3(...SHOTS[0].pos)), look = useRef(new THREE.Vector3(...SHOTS[0].look));
  const tp = useRef(new THREE.Vector3()), tl = useRef(new THREE.Vector3());
  const first = useRef(true);
  useFrame(({ camera, clock }, dt) => {
    const p = progress.current;
    let i = 0; while (i < SHOTS.length - 2 && p > SHOTS[i + 1].p) i++;
    const a = SHOTS[i], b = SHOTS[i + 1], k = smooth(seg(p, a.p, b.p));
    tp.current.set(lerp(a.pos[0], b.pos[0], k), lerp(a.pos[1], b.pos[1], k), lerp(a.pos[2], b.pos[2], k));
    tl.current.set(lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k), lerp(a.look[2], b.look[2], k));
    // keep the stage framed on narrow screens
    const aspect = size.width / size.height, cam = camera as THREE.PerspectiveCamera;
    const narrow = Math.max(0, 1.6 - aspect);
    const fov = 40 + narrow * 19;
    tp.current.sub(tl.current).multiplyScalar(1 + narrow * 0.32).add(tl.current);
    if (aspect < 1) tl.current.y -= (1 - aspect) * 2.4;
    const d = instant || first.current ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    first.current = false;
    pos.current.lerp(tp.current, d); look.current.lerp(tl.current, d);
    camera.position.copy(pos.current);
    if (!instant) camera.position.x += Math.sin(clock.elapsedTime * 0.23) * 0.05;
    camera.lookAt(look.current);
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  });
  return null;
}
