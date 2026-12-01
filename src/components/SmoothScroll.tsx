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
      const smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.1,
        effects: false,
      });
      // Keyboard focus: bring an off-screen focused element into view through the smoother.
      const onFocus = (e: FocusEvent) => {
        const el = e.target as HTMLElement | null;
        // Skip programmatic targets (tabindex=-1, e.g. a section after a nav jump): the caller scrolls those.
        if (!el?.matches?.(":focus-visible") || el.tabIndex < 0 || !el.closest("#smooth-content")) return;
        const r = el.getBoundingClientRect();
        if (r.top < 96 || r.bottom > window.innerHeight - 24) smoother.scrollTo(el, false, "center center");
      };
      document.addEventListener("focusin", onFocus);
      return () => document.removeEventListener("focusin", onFocus);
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
