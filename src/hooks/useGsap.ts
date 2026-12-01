import { useLayoutEffect, type DependencyList, type RefObject } from "react";
import { gsap, MEDIA } from "@/lib/gsap";

export type MotionConditions = {
  desktop: boolean;
  mobile: boolean;
  motion: boolean;
  reduce: boolean;
};

/**
 * Runs `setup` inside a gsap.context scoped to `scope` and a gsap.matchMedia
 * that re-runs when breakpoints / reduced-motion change. Everything created in
 * `setup` (tweens, ScrollTriggers, SplitText) is reverted on cleanup.
 */
export function useGsap(
  setup: (conditions: MotionConditions) => void | (() => void),
  scope: RefObject<HTMLElement>,
  deps: DependencyList = [],
) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia(scope.current ?? undefined);
    mm.add(MEDIA, (ctx) => setup(ctx.conditions as unknown as MotionConditions));
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
