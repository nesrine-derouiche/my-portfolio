import { useEffect } from "react";
import { PenTrail } from "@/lib/pen-trail";
import { fineMotionEnabled } from "@/lib/pointer";

const readVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/**
 * Pen-trail cursor: an ink stroke drawn beside the native cursor on one fixed canvas.
 * Fine pointer + motion allowed only; the canvas is created on the first mouse move.
 * Decorative: aria-hidden, pointer-events none, nothing depends on it.
 */
export function PenTrailCursor() {
  useEffect(() => {
    if (!fineMotionEnabled()) return;
    let trail: PenTrail | null = null;

    const ensure = () => {
      if (trail) return trail;
      trail = new PenTrail({ color: () => readVar("--primary", "5 65% 57%") });
      document.body.appendChild(trail.canvas);
      return trail;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ensure().move(e.clientX, e.clientY);
    };
    const onLeave = () => trail?.lift();
    const onScroll = () => trail?.clear();
    const onResize = () => trail?.resize();
    const onVisibility = () => document.hidden && trail?.clear();

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      trail?.destroy();
    };
  }, []);

  return null;
}
