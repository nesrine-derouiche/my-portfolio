/**
 * Featured projects: scroll-driven image sequence (desktop pin). Pure helpers, so the step
 * logic is the same whichever way the page scrolls. The block's `data-stage` drives the
 * highlighted text line; each shot's `data-state` (before | active | after) drives its
 * cross-fade in CSS (transform + opacity only).
 */

/** Step (0..steps-1) for pin progress 0..1. Depends only on progress, so reverse = forward. */
export function stepFor(progress: number, steps: number): number {
  if (steps <= 1) return 0;
  const p = Math.max(0, Math.min(1, progress));
  return Math.min(steps - 1, Math.floor(p * steps));
}

export type ShotState = "before" | "active" | "after";

export function shotState(i: number, active: number): ShotState {
  return i < active ? "before" : i === active ? "active" : "after";
}

/** Write the step to the block and its shots. No-op when nothing changed. */
export function applyStep(block: HTMLElement, step: number) {
  const stage = String(step);
  if (block.dataset.stage === stage) return;
  block.dataset.stage = stage;
  const shots = block.querySelectorAll<HTMLElement>("[data-shot]");
  shots.forEach((s, i) => (s.dataset.state = shotState(i, step)));
}

/** Undo applyStep (breakpoint change / unmount). */
export function clearStep(block: HTMLElement) {
  delete block.dataset.stage;
  block.querySelectorAll<HTMLElement>("[data-shot]").forEach((s) => delete s.dataset.state);
}
