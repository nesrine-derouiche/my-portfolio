import { MEDIA } from "@/lib/gsap";

const KEY = "nd-intro-seen";

/** The intro plays once per session, never under reduced motion. Decided once at load. */
function decide(): boolean {
  if (typeof window === "undefined" || window.matchMedia(MEDIA.reduce).matches) return false;
  try {
    if (window.sessionStorage.getItem(KEY)) return false;
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    /* storage blocked: play it, harmless */
  }
  return true;
}

export const introWillPlay = decide();

let done = !introWillPlay;
let skipped = false;
const listeners = new Set<() => void>();

/** Run `cb` when the intro hands off to the page (immediately if there is no intro). */
export function onIntroDone(cb: () => void): () => void {
  if (done) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** True when the visitor skipped the intro (click, key, wheel, touch): the hero skips its entrance too. */
export function wasIntroSkipped() {
  return skipped;
}

export function markIntroDone(byUser = false) {
  if (done) return;
  done = true;
  skipped = byUser;
  listeners.forEach((cb) => cb());
  listeners.clear();
}
