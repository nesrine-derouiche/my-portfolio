import { useRef } from "react";
import { createPortal } from "react-dom";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, summary, [data-cursor='tilt']";

/**
 * A trailing ring that follows the pointer. Desktop fine-pointer + motion only:
 * on touch or reduced motion it is never shown. The native cursor stays visible
 * (the ring is purely additive), and the ring grows over interactive elements.
 */
export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);

  useGsap(({ desktop, motion }) => {
    const el = ring.current;
    if (!desktop || !motion || !el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50 });
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { autoAlpha: 1, duration: 0.3 });
      }
      x(e.clientX);
      y(e.clientY);
      const hot = (e.target as Element | null)?.closest(INTERACTIVE);
      gsap.to(el, { scale: hot ? 1.9 : 1, duration: 0.3, overwrite: "auto" });
    };
    const onLeave = () => {
      shown = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      gsap.set(el, { clearProps: "all" });
    };
  }, ring);

  return createPortal(
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none invisible fixed left-0 top-0 z-[300] h-9 w-9 rounded-full border-2 border-primary opacity-0"
    />,
    document.body,
  );
}
