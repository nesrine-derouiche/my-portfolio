import { useEffect } from "react";
import { PenTrail } from "@/lib/pen-trail";
import { fineMotionEnabled } from "@/lib/pointer";

/** Links and buttons thicken and brighten the stroke; text, media and drag areas leave it unchanged. */
const INTERACTIVE = "a[href], button, [role='button'], summary, label, select, input, textarea";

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
      t.hoverTarget = (e.target as Element | null)?.closest?.(INTERACTIVE) ? 1 : 0;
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
    // Theme switches toggle a class on <html>: re-read the tokens at once, mid-fade included.
    const themeObserver = new MutationObserver(() => trail?.refreshColor());
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    const onLeave = () => trail?.lift();
    const onScroll = () => trail?.clear();
    const onResize = () => trail?.resize();
    const onVisibility = () => document.hidden && trail?.clear();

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
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      trail?.destroy();
    };
  }, []);

  return null;
}
