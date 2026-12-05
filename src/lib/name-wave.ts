// Footer name: pointer-distance letter wave (AUDIT-FOOTER.md). Pure functions, tested on their own.

/** Scale of the letter closest to the pointer. */
export const MAX_SCALE = 1.12;
/** How far the wave reaches, in em of the name's font size (template: about 0.87 em). */
export const REACH_EM = 0.9;
/** Share of the remaining distance covered per 60 Hz frame. */
export const LERP = 0.15;
/** Below this difference a letter is treated as settled and snaps to its target. */
export const SETTLE = 5e-4;

/** Scale for a letter whose centre is `d` px from the pointer: a smooth bell that ends at `reach`. */
export function waveScale(d: number, reach: number): number {
  const x = Math.min(Math.max(1 - d / reach, 0), 1);
  return 1 + (MAX_SCALE - 1) * x * x * (3 - 2 * x);
}

/** Eases `current` toward `target` (LERP per 60 Hz frame, frame-rate independent). */
export function easeToward(current: number, target: number, dt: number): number {
  const next = current + (target - current) * (1 - Math.pow(1 - LERP, dt * 60));
  return Math.abs(target - next) < SETTLE ? target : next;
}
