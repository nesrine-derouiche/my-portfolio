import { ScrollTrigger } from "@/lib/gsap";

/**
 * jsdom has no scrolling: give the window a scroll position the tests control, and make `hero`
 * report its box relative to it (top = -scrollY), so ScrollTrigger measures a real exit range.
 * `to(y)` scrolls and, unless `settle` is false, lets every scrub catch up at once.
 */
export function fakeScroll(hero: HTMLElement, { width = 1440, height = 900 } = {}) {
  let y = 0;
  const def = (o: object, k: string, get: () => number, set?: (v: number) => void) =>
    Object.defineProperty(o, k, { configurable: true, get, set });
  def(window, "scrollY", () => y);
  def(window, "pageYOffset", () => y);
  def(document.documentElement, "scrollTop", () => y, (v) => (y = v));
  def(document.documentElement, "scrollHeight", () => 6000);
  def(document.body, "scrollHeight", () => 6000);
  window.scrollTo = ((_x: number, top: number) => {
    y = top;
  }) as typeof window.scrollTo;
  hero.getBoundingClientRect = () =>
    ({ left: 0, top: -y, width, height, right: width, bottom: height - y, x: 0, y: -y, toJSON: () => ({}) }) as DOMRect;
  return {
    to(next: number, settle = true) {
      y = next;
      ScrollTrigger.update();
      if (settle) ScrollTrigger.getAll().forEach((t) => t.getTween()?.progress(1));
    },
    reset() {
      y = 0;
    },
  };
}

/** Run every GSAP animation `factor`x faster for `ms` of real time (the load play takes ~5 s). */
export async function fastForward(ms = 120, factor = 1000) {
  const { gsap } = await import("@/lib/gsap");
  gsap.globalTimeline.timeScale(factor);
  await new Promise((r) => setTimeout(r, ms));
  gsap.globalTimeline.timeScale(1);
}
