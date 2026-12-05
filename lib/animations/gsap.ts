"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect } from "react";
gsap.registerPlugin(ScrollTrigger);
export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
export { gsap, ScrollTrigger };
