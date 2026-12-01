const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Pointer-driven effects (magnetic, tilt) run only with a fine pointer and motion allowed. */
export function fineMotionEnabled(win: Window = window): boolean {
  return win.matchMedia(FINE_POINTER).matches && !win.matchMedia(REDUCED_MOTION).matches;
}

/** True when the user asked for reduced motion. */
export function prefersReducedMotion(win: Window = window): boolean {
  return win.matchMedia(REDUCED_MOTION).matches;
}

/**
 * Tilt angles (degrees) for a pointer at normalised position nx, ny in [-0.5, 0.5]
 * relative to the element centre, clamped to ±max.
 */
export function tiltFor(nx: number, ny: number, max = 8): { rotateX: number; rotateY: number } {
  const clamp = (v: number) => Math.max(-max, Math.min(max, v));
  return { rotateX: clamp(-ny * 2 * max), rotateY: clamp(nx * 2 * max) };
}
