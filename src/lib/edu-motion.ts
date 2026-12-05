/**
 * Education motion, as pure functions of scroll progress p (0 … 1), so the same scroll
 * position always gives the same state, scrolling down or back up.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const round = (v: number) => Math.round(v * 1000) / 1000 || 0;

/**
 * Before-state floor per theme lives in index.css (--lit-dim: 0.65 light, 0.5 dark): the lowest ink
 * tint that still meets AA (4.6:1) on the Education ground. JS only drives the lit level.
 */
/** Width of the soft edge between lit and unlit, in letters (the template steps one letter at a time). */
export const EDGE = 3;

/** Lit level (0 before, 1 after) of letter i of n at light-up progress p. The lit front moves forward with p. */
export function litLevel(i: number, n: number, p: number): number {
  const head = clamp01(p) * (n + EDGE);
  const t = clamp01((head - i) / EDGE);
  return round(t * t * (3 - 2 * t)); // smoothstep: soft edge
}

/**
 * Coursework rows (AUDIT-EDUCATION.md): like the template, each row is a sequence of pills. Most
 * are blank shapes (fixed widths, no text); the eight real tags sit among them, 3 / 3 / 2 in their
 * order. Every pill stays on view and real tags always show their text; a real tag turns active
 * (its fill colour only) while it crosses the centre of its row. Every real tag has at least one
 * blank of 12rem or more (or two smaller ones) on each side, so two real tags are always further
 * apart than the active zone and at most two are active at once.
 */
export type Blank = "s" | "m" | "l" | "xl";
/** Blank pill widths, rem (scaled by 1.25 from 768 px in CSS). */
export const BLANK_REM: Record<Blank, number> = { s: 5, m: 8, l: 12, xl: 16 };
export const ROWS: readonly (readonly (number | Blank)[])[] = [
  [0, "m", "s", 1, "l", 2, "xl", "m"],
  ["s", 3, "l", "m", 4, "xl", 5, "m"],
  [6, "xl", "s", "l", 7, "m", "l", "s"],
];
/** Copies of each row's set; the narrowest set still covers 1920 px plus one set. */
export const COPIES = 3;
/** Idle drift per row, px/s (about 13% under round 2: the template drifts at 19–32 px/s). */
export const ROW_SPEED = [19, 24, 16] as const;
/** Base direction per row: 1 moves left, −1 moves right. */
export const ROW_DIR = [1, -1, 1] as const;
/** Fastest a row ever moves, even during a fast scroll, px/s. */
export const MAX_SPEED = 60;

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

/** Half-width of the active zone at the centre of a row of the given width, px. */
export function activeHalf(width: number): number {
  return Math.min(260, Math.max(130, width * 0.18));
}

/**
 * A real tag is active (solid fill) while its centre is inside the zone at the row centre and
 * the whole pill (half-width `half`) is on screen, so a name is never cut by the screen edge.
 */
export function isActive(x: number, width: number, half = 0): boolean {
  return Math.abs(x - width / 2) < activeHalf(width) && x - half >= 0 && x + half <= width;
}
