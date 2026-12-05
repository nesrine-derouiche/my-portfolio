/**
 * Education motion, as pure functions of scroll progress p (0 … 1), so the same scroll
 * position always gives the same state, scrolling down or back up.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const round = (v: number) => Math.round(v * 1000) / 1000 || 0;

/** Dimmest word opacity: 0.68 of ink keeps body text above AA in both themes (≥5:1). */
export const DIM = 0.68;
/** Width of the soft edge between lit and dim, in words. */
export const EDGE = 1.5;

/** Opacity of word i of n at light-up progress p. The lit front moves forward with p. */
export function wordOpacity(i: number, n: number, p: number): number {
  const head = clamp01(p) * (n + EDGE);
  const t = clamp01((head - i) / EDGE);
  const e = t * t * (3 - 2 * t); // smoothstep: soft edge
  return round(DIM + (1 - DIM) * e);
}
