import { useEffect, useRef, type ReactNode } from "react";
import { gsap, EASE } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Magnetic pull runs only with a fine pointer and motion allowed (never on touch / reduced motion). */
export function magneticEnabled(win: Window = window): boolean {
  return win.matchMedia(FINE_POINTER).matches && !win.matchMedia(REDUCED_MOTION).matches;
}

interface MagneticProps {
  children: ReactNode;
  /** Extra reach around the element, in px, within which the pull starts. */
  radius?: number;
  /** Share of the pointer offset the element travels (0–1). */
  strength?: number;
  className?: string;
}

/**
 * Wraps a control and pulls it toward the pointer when the pointer is within `radius`
 * of its edges, then springs back. Transform only, on the wrapper, so the child's own
 * transforms (e.g. press scale) are untouched. Inert on touch and under reduced motion.
 */
export function Magnetic({ children, radius = 80, strength = 0.3, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !magneticEnabled()) return;
    let pulled = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;
      if (near) {
        pulled = true;
        gsap.to(el, { x: dx * strength, y: dy * strength, duration: 0.4, ease: EASE.out, overwrite: true });
      } else if (pulled) {
        pulled = false;
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true });
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [radius, strength]);

  return (
    <span ref={ref} className={cn("inline-block", className)}>
      {children}
    </span>
  );
}
