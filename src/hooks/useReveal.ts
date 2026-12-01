import type { DependencyList, RefObject } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { revealStagger } from "@/lib/motion";

/**
 * Section entrance. Inside `scope`:
 *  - `[data-reveal]`        each element rises + fades once as it enters
 *  - `[data-reveal-group]`  its direct children rise + fade with a stagger
 * Nothing is hidden when motion is reduced. Re-run via `deps` when content changes.
 */
export function useReveal(scope: RefObject<HTMLElement>, deps: DependencyList = []) {
  useGsap(({ motion }) => {
    const root = scope.current;
    if (!motion || !root) return;
    gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => revealStagger(el, el, { stagger: 0 }));
    gsap.utils.toArray<HTMLElement>("[data-reveal-group]", root).forEach((el) => revealStagger(el.children, el));
    ScrollTrigger.refresh();
  }, scope, deps);
}
