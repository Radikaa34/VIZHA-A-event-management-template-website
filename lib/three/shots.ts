type V = [number, number, number];
/** The shot list. p = scroll progress. Edit these to re-direct the film. */
export const SHOTS: { p: number; pos: V; look: V }[] = [
  { p: 0, pos: [0, 6.4, 25], look: [0, 4.2, 0] },
  { p: 0.12, pos: [0, 6.2, 24.4], look: [0, 4, 0] },
  { p: 0.25, pos: [-1.6, 5.6, 20.5], look: [0, 3.2, 0] },
  { p: 0.36, pos: [0.6, 4.2, 22], look: [0, 5.2, 0] },
  { p: 0.49, pos: [0.4, 4.6, 19.5], look: [0, 4.3, -1] },
  { p: 0.58, pos: [-5.6, 3.9, 15.6], look: [-1.8, 3.9, -1] },
  { p: 0.68, pos: [4.8, 4.4, 17], look: [1, 4.3, -1] },
  { p: 0.8, pos: [0.8, 5.8, 22.5], look: [0, 4, 0] },
  { p: 0.9, pos: [0, 5.2, 23], look: [0, 4.2, 0] },
  { p: 1, pos: [0, 4.4, 18.4], look: [0, 4.15, -0.5] },
];
