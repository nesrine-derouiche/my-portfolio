import { gsap, ScrollTrigger, SplitText, STAGGER } from "@/lib/gsap";

/**
 * Line-by-line masked heading reveal. Each line is wrapped in an overflow-hidden
 * mask and slides up. Triggers once when the element enters the viewport.
 * Call inside useGsap() (needs the active gsap context for cleanup).
 */
export function revealLines(el: Element, opts: { trigger?: boolean; delay?: number } = {}) {
  const { trigger = true, delay = 0 } = opts;
  SplitText.create(el, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: "power4.out",
        stagger: STAGGER,
        delay,
        scrollTrigger: trigger ? { trigger: el, start: "top 80%", once: true } : undefined,
      }),
  });
}

/** Staggered rise+fade for a group of children, once on enter. */
export function revealStagger(targets: gsap.TweenTarget, trigger: Element, opts: { y?: number; stagger?: number } = {}) {
  return gsap.from(targets, {
    y: opts.y ?? 20,
    // opacity, not autoAlpha: visibility:hidden would drop not-yet-revealed links out of the tab order
    opacity: 0,
    // hand transform back to CSS afterwards, so hover lifts on revealed cards still work
    clearProps: "transform",
    stagger: opts.stagger ?? STAGGER,
    scrollTrigger: { trigger, start: "top 80%", once: true },
  });
}

/** Scroll-linked vertical drift. `amount` is a percentage of the element height. */
export function parallax(el: Element, amount = 12, trigger: Element = el) {
  return gsap.fromTo(
    el,
    { yPercent: -amount },
    { yPercent: amount, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true } },
  );
}

/** Magnetic pull toward the pointer. Desktop (fine pointer) only — call within the `desktop` condition. */
export function magnetic(el: HTMLElement, strength = 0.35) {
  const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
  const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    x((e.clientX - (r.left + r.width / 2)) * strength);
    y((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const leave = () => {
    x(0);
    y(0);
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
  };
}

export { ScrollTrigger };
