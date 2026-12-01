import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText);

gsap.defaults({ ease: "power3.out", duration: 0.9 });

/** Media conditions shared by every animation. */
export const MEDIA = {
  desktop: "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
  mobile: "(max-width: 1023px), (hover: none)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

/** Recalculate trigger positions once fonts and images have settled. */
export function refreshOnLoad() {
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText };
