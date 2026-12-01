import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText);

/** Motion tokens (mirror --dur-* / --ease-* in src/styles/tokens.css). */
export const EASE = { out: "expo.out", inOut: "power4.inOut", spring: "back.out(1.4)" } as const;
export const DUR = { micro: 0.15, base: 0.4, reveal: 0.9, hero: 1.4 } as const;
export const STAGGER = 0.08;

gsap.defaults({ ease: EASE.out, duration: DUR.reveal });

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
  // The font stylesheet loads without blocking render, so fonts.ready can resolve before the web
  // fonts are even requested. Once the stylesheet has loaded, load the two families explicitly and
  // refresh (works in every engine); also refresh on "loadingdone" where FontFaceSet events exist.
  document.fonts?.addEventListener?.("loadingdone", refresh);
  const fontsLink = document.querySelector<HTMLLinkElement>('link[href*="fonts.googleapis.com/css"]');
  const loadFonts = () =>
    requestAnimationFrame(() => {
      if (!document.fonts?.load) return;
      Promise.all(["400 1em Fraunces", "400 1em Inter"].map((f) => document.fonts.load(f))).then(refresh, refresh);
    });
  if (fontsLink && fontsLink.rel !== "stylesheet") fontsLink.addEventListener("load", loadFonts, { once: true });
  else loadFonts();
  if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });
}

export { gsap, ScrollTrigger, ScrollSmoother, SplitText };
