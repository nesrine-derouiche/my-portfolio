import { useEffect } from "react";
import { PenTrail } from "@/lib/pen-trail";
import { fineMotionEnabled } from "@/lib/pointer";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Links and buttons thicken and brighten the stroke; text, media and drag areas leave it unchanged. */
const INTERACTIVE = "a[href], button, [role='button'], summary, label, select, input, textarea";

/** Areas with their own pointer follower (the More work preview): the trail shortens there. */
const QUIET = "[data-trail='quiet']";

const readVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/**
 * Pen-trail cursor: an ink stroke drawn beside the native cursor on one fixed canvas.
 * Fine pointer + motion allowed only; the canvas is created on the first mouse move, and
 * removed again if reduced motion is switched on or the pointer becomes coarse. Touch and
 * reduced motion get no canvas and keep the normal system cursor. Decorative: aria-hidden,
 * pointer-events none, nothing depends on it.
 */
export function PenTrailCursor() {
  useEffect(() => {
    const queries = [window.matchMedia(FINE_POINTER), window.matchMedia(REDUCED_MOTION)];
    let teardown: (() => void) | null = null;
    const sync = () => {
      teardown?.();
      teardown = fineMotionEnabled() ? setup() : null;
    };
    sync();
    queries.forEach((q) => q.addEventListener?.("change", sync));
    return () => {
      queries.forEach((q) => q.removeEventListener?.("change", sync));
      teardown?.();
    };
  }, []);

  return null;
}

/** Listeners for one active session of the trail; returns its cleanup. */
function setup(): () => void {
  let trail: PenTrail | null = null;

  const ensure = () => {
    if (trail) return trail;
    trail = new PenTrail({
      color: () => readVar("--trail", "5 65% 42%"),
      echoAlpha: () => Number(readVar("--trail-echo-alpha", "0.3")),
    });
    document.body.appendChild(trail.canvas);
    return trail;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const t = ensure();
    const el = e.target as Element | null;
    t.hoverTarget = el?.closest?.(INTERACTIVE) ? 1 : 0;
    t.quietTarget = el?.closest?.(QUIET) ? 1 : 0;
    t.move(e.clientX, e.clientY);
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "touch" || !trail) return;
    trail.pressTarget = 1;
    trail.start();
  };
  const onUp = () => {
    if (!trail) return;
    trail.pressTarget = 0;
    trail.start();
  };
  const onLeave = () => trail?.lift();
  const onScroll = () => trail?.clear();
  const onResize = () => trail?.resize();
  const onVisibility = () => document.hidden && trail?.clear();
  // Theme switches toggle a class on <html>: re-read the tokens at once, mid-fade included.
  const themeObserver = new MutationObserver(() => trail?.refreshColor());
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  document.documentElement.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", onVisibility);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("visibilitychange", onVisibility);
    themeObserver.disconnect();
    trail?.destroy();
  };
}
