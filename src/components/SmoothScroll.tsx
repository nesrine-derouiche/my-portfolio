import { useLayoutEffect, type ReactNode } from "react";
import { gsap, ScrollSmoother, MEDIA, refreshOnLoad } from "@/lib/gsap";

/**
 * Inertial smooth scrolling on desktop (fine pointer, motion allowed) via
 * ScrollSmoother. Touch devices and reduced-motion users keep native scrolling
 * and the wrapper is inert. The fixed navigation must live OUTSIDE this wrapper.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MEDIA.desktop} and ${MEDIA.motion}`, () => {
      ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1.1, effects: false });
    });
    refreshOnLoad();
    return () => mm.revert();
  }, []);

  return (
    <div id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  );
}
