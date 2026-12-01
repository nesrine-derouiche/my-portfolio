import { useRef, type ReactNode } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";

interface TiltFieldProps {
  className?: string;
  children: ReactNode;
}

/**
 * Pointer-reactive 3D field (desktop, motion allowed). The inner plane tilts
 * toward the pointer; children marked `data-depth="<px>"` sit at that translateZ,
 * so they shift against the field and read as layers. On touch / reduced
 * motion it is a plain static block.
 */
export function TiltField({ className = "", children }: TiltFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);

  useGsap(({ desktop, motion }) => {
    const el = root.current;
    const p = plane.current;
    if (!desktop || !motion || !el || !p) return;

    gsap.set(p, { transformPerspective: 900 });
    const rx = gsap.quickTo(p, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(p, "rotationY", { duration: 0.6, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ry(nx * 18);
      rx(-ny * 14);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, root);

  return (
    <div ref={root} className={className} data-cursor="tilt">
      <div ref={plane} className="flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
        {children}
      </div>
    </div>
  );
}
