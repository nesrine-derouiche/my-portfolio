import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { gsap, MEDIA } from "@/lib/gsap";

type CursorState = "default" | "link" | "text" | "media" | "drag";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const LINK = "a, button, [role='button'], summary, label, select, input, textarea";
const TEXT = "p, h1, h2, h3, h4, blockquote, li, dd, dt";
const LABELS: Partial<Record<CursorState, string>> = { media: "View", drag: "Drag" };
const DOT_LERP = 0.5;
const RING_LERP = 0.12;

/** Cursor state for the element under the pointer. Explicit `data-cursor` wins. */
function resolve(target: Element | null): { state: CursorState; label: string } {
  const explicit = target?.closest<HTMLElement>("[data-cursor]");
  const value = explicit?.dataset.cursor;
  if (value === "media" || value === "drag") {
    return { state: value, label: explicit?.dataset.cursorLabel ?? LABELS[value] ?? "" };
  }
  if (value || target?.closest(LINK)) return { state: "link", label: "" };
  if (target?.closest(TEXT)) return { state: "text", label: "" };
  return { state: "default", label: "" };
}

/**
 * Dot + ring cursor. Fine pointers only; the native cursor is hidden only while
 * this one is visible (html.has-custom-cursor). Touch input or leaving the window
 * hides it and gives the native cursor back. Reduced motion removes the lag.
 * States: link · text · media ("View") · drag ("Drag"), set with data-cursor.
 */
export function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER);
    const reduce = window.matchMedia(MEDIA.reduce);
    const html = document.documentElement;
    let teardown: (() => void) | null = null;

    const setup = () => {
      const el = root.current;
      const d = dot.current;
      const r = ring.current;
      const l = label.current;
      if (!el || !d || !r || !l) return () => {};

      const target = { x: -100, y: -100 };
      const dotPos = { ...target };
      const ringPos = { ...target };
      let visible = false;
      let current: CursorState = "default";

      const show = (on: boolean) => {
        if (visible === on) return;
        visible = on;
        el.dataset.visible = String(on);
        html.classList.toggle("has-custom-cursor", on);
      };
      const setState = (t: Element | null) => {
        const next = resolve(t);
        if (next.state === current && l.textContent === next.label) return;
        current = next.state;
        el.dataset.state = next.state;
        l.textContent = next.label;
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return show(false);
        target.x = e.clientX;
        target.y = e.clientY;
        if (!visible) {
          Object.assign(dotPos, target);
          Object.assign(ringPos, target);
          show(true);
        }
        setState(e.target as Element);
      };
      const onScroll = () => visible && setState(document.elementFromPoint(target.x, target.y));
      const onLeave = () => show(false);
      const onTouch = () => show(false);

      const tick = () => {
        const ratio = gsap.ticker.deltaRatio(60);
        const k = (f: number) => (reduce.matches ? 1 : 1 - Math.pow(1 - f, ratio));
        dotPos.x += (target.x - dotPos.x) * k(DOT_LERP);
        dotPos.y += (target.y - dotPos.y) * k(DOT_LERP);
        ringPos.x += (target.x - ringPos.x) * k(RING_LERP);
        ringPos.y += (target.y - ringPos.y) * k(RING_LERP);
        d.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0)`;
        r.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onMove, { passive: true });
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      html.addEventListener("pointerleave", onLeave);
      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerdown", onMove);
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("scroll", onScroll);
        html.removeEventListener("pointerleave", onLeave);
        gsap.ticker.remove(tick);
        show(false);
      };
    };

    const sync = () => {
      teardown?.();
      teardown = fine.matches ? setup() : null;
    };
    sync();
    fine.addEventListener("change", sync);
    return () => {
      fine.removeEventListener("change", sync);
      teardown?.();
    };
  }, []);

  return createPortal(
    <div ref={root} className="custom-cursor" data-state="default" data-visible="false" aria-hidden="true">
      <div ref={ring} className="custom-cursor__pos">
        <div className="custom-cursor__ring" />
        <span ref={label} className="custom-cursor__label" />
      </div>
      <div ref={dot} className="custom-cursor__pos">
        <div className="custom-cursor__dot" />
      </div>
    </div>,
    document.body,
  );
}
