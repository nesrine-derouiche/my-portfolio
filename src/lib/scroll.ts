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

/** Approved section order (AUDIT.md §9). Consumers link only the sections present on the page. */
export const SECTION_LINKS = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#education", label: "Education" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

/**
 * Scroll to a section and move keyboard focus to it once it is visibly in view.
 * (Focusing an off-screen element makes ScrollSmoother jump and desync; the native
 * scroll settles instantly while the smoothed view lags, so we poll on the ticker.)
 */
export function jumpToSection(href: string) {
  scrollToTarget(href);
  const section = document.querySelector<HTMLElement>(href);
  if (!section) return;
  const started = performance.now();
  const waitInView = () => {
    const top = section.getBoundingClientRect().top;
    if ((top > -2 && top < window.innerHeight / 2) || performance.now() - started > 3000) {
      gsap.ticker.remove(waitInView);
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  };
  gsap.ticker.add(waitInView);
}
