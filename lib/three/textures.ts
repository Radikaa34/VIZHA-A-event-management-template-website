import * as THREE from "three";
import { rng } from "../utils/math";

function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  draw(el.getContext("2d")!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const memo = <T,>(f: () => T) => { let v: T; return () => (v ??= f()); };

export const woodTexture = memo(() => canvas(512, 512, (c) => {
  const r = rng(3);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = `hsl(22,28%,${11 + r() * 7}%)`; c.fillRect(i * 64, 0, 64, 512);
    for (let j = 0; j < 90; j++) {
      c.strokeStyle = `rgba(${r() > 0.5 ? "190,140,95" : "0,0,0"},${r() * 0.12})`;
      const x = i * 64 + r() * 64; c.beginPath(); c.moveTo(x, 0);
      c.bezierCurveTo(x + r() * 8 - 4, 170, x + r() * 8 - 4, 340, x, 512); c.stroke();
    }
    c.fillStyle = "#0008"; c.fillRect(i * 64, 0, 1.5, 512);
  }
}));

export const marbleTexture = memo(() => canvas(512, 512, (c) => {
  const r = rng(9);
  c.fillStyle = "#d9d0c2"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 38; i++) {
    c.strokeStyle = `rgba(110,92,74,${0.05 + r() * 0.2})`; c.lineWidth = r() * 2;
    let x = r() * 512, y = r() * 512; c.beginPath(); c.moveTo(x, y);
    for (let k = 0; k < 14; k++) { x += r() * 50 - 15; y += r() * 40 - 20; c.lineTo(x, y); }
    c.stroke();
  }
}));

export const glowTexture = memo(() => canvas(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,240,215,.55)"); g.addColorStop(1, "rgba(255,220,180,0)");
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
}));
