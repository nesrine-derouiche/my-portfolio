/**
 * Education motion, as pure functions of scroll progress p (0 … 1), so the same scroll
 * position always gives the same state, scrolling down or back up.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const round = (v: number) => Math.round(v * 1000) / 1000 || 0;

/** Dimmest letter opacity: 0.68 of ink keeps body text above AA in both themes (≥5:1). */
export const DIM = 0.68;
/** Width of the soft edge between lit and dim, in letters (the template steps one letter at a time). */
export const EDGE = 3;

/** Opacity of letter i of n at light-up progress p. The lit front moves forward with p. */
export function litOpacity(i: number, n: number, p: number): number {
  const head = clamp01(p) * (n + EDGE);
  const t = clamp01((head - i) / EDGE);
  const e = t * t * (3 - 2 * t); // smoothstep: soft edge
  return round(DIM + (1 - DIM) * e);
}

/** Tag wave: how far each tag's slice starts after the previous one (fraction of a slice). */
export const STAGGER = 0.3;
/** Largest offset (px) and lowest opacity a tag ever has; 0.68 keeps tag text above AA. */
export const TAG_RISE = 16;
export const TAG_MIN = 0.68;

export type TagState = { y: number; scale: number; opacity: number };

/** Tag i of n at wave progress p: rises from 16 px below, scales 0.96 → 1, never fully faded. */
export function tagState(i: number, n: number, p: number): TagState {
  const total = 1 + STAGGER * (n - 1);
  const t = clamp01(clamp01(p) * total - i * STAGGER);
  const e = 1 - (1 - t) ** 3; // ease-out: settles into place
  return {
    y: round(TAG_RISE * (1 - e)),
    scale: round(0.96 + 0.04 * e),
    opacity: round(TAG_MIN + (1 - TAG_MIN) * e),
  };
}
