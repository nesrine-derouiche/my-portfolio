import { gsap, ScrollSmoother, MEDIA } from "@/lib/gsap";

/** Scroll to a selector/element/top, through the smoother when active. */
export function scrollToTarget(target: string | Element | 0) {
  const reduce = window.matchMedia(MEDIA.reduce).matches;
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(target === 0 ? 0 : target, !reduce);
    return;
  }
  if (reduce) {
    if (target === 0) window.scrollTo(0, 0);
    else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView();
    return;
  }
  gsap.to(window, { duration: 1, ease: "power3.inOut", scrollTo: target === 0 ? 0 : target });
}
