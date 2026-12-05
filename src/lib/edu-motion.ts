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

/**
 * Coursework rows (AUDIT-EDUCATION.md): the eight real tags split 3 / 3 / 2 in their order,
 * each row's set repeated so it always covers the row. Rows drift on time, alternate direction,
 * and scroll speeds them up and sets their direction.
 */
export const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7]] as const;
/** Copies of each row's set; the narrowest set (2 tags) still covers 1920 px plus one set. */
export const COPIES = 8;
/** Idle drift per row, px/s (about 13% under round 2: the template drifts at 19–32 px/s). */
export const ROW_SPEED = [19, 24, 16] as const;
/** Base direction per row: 1 moves left, −1 moves right. */
export const ROW_DIR = [1, -1, 1] as const;
/** Fastest a row ever moves, even during a fast scroll, px/s. */
export const MAX_SPEED = 60;
/** Lowest tag opacity (row edges); 0.68 of ink keeps tag text above AA. */
export const TAG_MIN = 0.68;

/** Offset within one set: the row translates by −wrap(offset), so a wrap lands on an identical copy. */
export function wrap(offset: number, setWidth: number): number {
  return ((offset % setWidth) + setWidth) % setWidth;
}

/** Signed target speed of a row (px/s) for a scroll velocity (px/s) and last scroll direction (1 down, −1 up). */
export function targetSpeed(row: number, scrollVelocity: number, scrollDir: number): number {
  const boost = Math.min(Math.abs(scrollVelocity) / 600, 1.5);
  return ROW_DIR[row] * (scrollDir < 0 ? -1 : 1) * Math.min(ROW_SPEED[row] * (1 + boost), MAX_SPEED);
}

/** Eases the current speed toward the target over about 0.35 s, so speed and direction never jump. */
export function easeSpeed(current: number, target: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-dt / 0.35));
}

/** Emphasis of a tag whose centre is at x in a row of the given width: 1 in the centre band, 0 at the edges. */
export function emphasis(x: number, width: number): number {
  const d = Math.abs(x - width / 2) / (width / 2);
  const t = clamp01((d - 0.3) / 0.45);
  return round(1 - t * t * (3 - 2 * t));
}
