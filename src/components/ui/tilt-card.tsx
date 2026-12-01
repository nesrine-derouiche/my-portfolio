import { useEffect, useRef, type ReactNode } from "react";
import { gsap, EASE } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { fineMotionEnabled, tiltFor } from "@/lib/pointer";

interface TiltCardProps {
  children: ReactNode;
  /** Maximum tilt in degrees (brief: up to 8). */
  max?: number;
  className?: string;
}

/**
 * Generalised from the old TiltField. The plane tilts toward the pointer (±`max` degrees)
 * with a light sheen that follows it; both are transform/opacity only. Desktop fine pointer
 * with motion allowed; on touch / reduced motion it renders a plain static block.
 * Purely decorative: content must read the same without it, and it sets no cursor state.
 */
export function TiltCard({ children, max = 8, className }: TiltCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    const p = plane.current;
    const s = sheen.current;
    if (!el || !p || !s || !fineMotionEnabled()) return;
    el.dataset.tilt = "on";

    gsap.set(p, { transformPerspective: 900 });
    const rx = gsap.quickTo(p, "rotationX", { duration: 0.6, ease: EASE.out });
    const ry = gsap.quickTo(p, "rotationY", { duration: 0.6, ease: EASE.out });
    const sx = gsap.quickTo(s, "xPercent", { duration: 0.6, ease: EASE.out });
    const sy = gsap.quickTo(s, "yPercent", { duration: 0.6, ease: EASE.out });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const t = tiltFor(nx, ny, max);
      rx(t.rotateX);
      ry(t.rotateY);
      sx(nx * 50);
      sy(ny * 50);
      gsap.to(s, { opacity: 1, duration: 0.3, overwrite: "auto" });
    };
    const onLeave = () => {
      rx(0);
      ry(0);
      gsap.to(s, { opacity: 0, duration: 0.4, overwrite: "auto" });
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      delete el.dataset.tilt;
      gsap.killTweensOf([p, s]);
      gsap.set([p, s], { clearProps: "all" });
    };
  }, [max]);

  return (
    <div ref={root} className={cn("relative", className)}>
      <div ref={plane} className="relative h-full w-full rounded-[inherit] [transform-style:preserve-3d]">
        {children}
        {/* Sheen: a soft light spot over the content, opacity 0 until the pointer is over it.
            Oversized so it can travel, but clipped to the card: it must never widen the page. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span
            ref={sheen}
            className="absolute -inset-1/2 bg-[radial-gradient(circle_at_center,hsl(0_0%_100%/0.22),transparent_45%)] opacity-0"
          />
        </span>
      </div>
    </div>
  );
}
