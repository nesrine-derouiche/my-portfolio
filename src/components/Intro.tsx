import { useLayoutEffect, useRef, useState } from "react";
import { gsap, EASE } from "@/lib/gsap";
import { introWillPlay, markIntroDone } from "@/lib/intro";
import nesrineLogo from "/assets/nesrine-logo.png";

const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/**
 * Brand intro (~1.1s): the monogram appears, then the coral field wipes up and hands
 * off to the hero. Once per session, skipped by any click, key, wheel or touch.
 * aria-hidden and never focusable, so screen readers reach the content straight away.
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(introWillPlay);

  useLayoutEffect(() => {
    const el = root.current;
    if (!show || !el) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => setShow(false) });
      tl.fromTo("img", { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: 0.35 })
        .add(markIntroDone, "+=0.15")
        .to(el, { yPercent: -100, duration: 0.6, ease: EASE.inOut }, "<");

      const skip = () => {
        markIntroDone(true);
        tl.progress(1);
      };
      SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { once: true, passive: true }));
      return () => SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
    }, el);

    return () => {
      ctx.revert();
      markIntroDone();
    };
  }, [show]);

  if (!show) return null;
  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-[400] flex items-center justify-center bg-primary will-change-transform"
    >
      <img src={nesrineLogo} alt="" className="h-20 w-20 object-contain opacity-0" />
    </div>
  );
}
