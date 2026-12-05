import { createContext, useContext, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
/** The single source of truth for construction: a number 0..1 written by GSAP, read every frame. */
export type Progress = { current: number };
export const ProgressContext = createContext<Progress>({ current: 1 });
export const useProgress = () => useContext(ProgressContext);

/** Runs fn only when progress changed (and once on mount). */
export function useScrub(fn: (p: number) => void) {
  const progress = useProgress();
  const last = useRef(-1);
  useFrame(() => {
    if (Math.abs(progress.current - last.current) < 0.00005) return;
    last.current = progress.current;
    fn(progress.current);
  });
}
export type Ref<T> = RefObject<T | null>;
