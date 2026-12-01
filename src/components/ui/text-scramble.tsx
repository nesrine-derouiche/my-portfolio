import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/pointer";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&/";

interface TextScrambleProps {
  text: string;
  className?: string;
  /** ms to wait after the element comes into view (and `active` is true). */
  delay?: number;
  /** Hold the scramble until this becomes true (e.g. after the intro). */
  active?: boolean;
  /** ms for all characters to settle. */
  duration?: number;
}

/**
 * Characters cycle briefly, then settle left to right on `text`. Runs once, the first time
 * the element is in view. Screen readers only get the sr-only final text; an invisible copy
 * reserves the exact space so nothing shifts while the overlay scrambles. Reduced motion (or no
 * IntersectionObserver): the final text shows immediately.
 */
export function TextScramble({ text, className, delay = 0, active = true, duration = 700 }: TextScrambleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const played = useRef(false);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el || !active || played.current || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setDisplay(text);
      return;
    }
    let raf = 0;
    let timer = 0;

    const run = () => {
      played.current = true;
      el.dataset.scramble = "running";
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const settled = Math.floor(p * text.length);
        setDisplay(
          [...text].map((ch, i) => (i < settled || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""),
        );
        if (p < 1) raf = requestAnimationFrame(tick);
        else {
          setDisplay(text);
          el.dataset.scramble = "done";
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      timer = window.setTimeout(run, delay);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      if (el.dataset.scramble === "running") {
        setDisplay(text);
        el.dataset.scramble = "done";
      }
    };
  }, [active, delay, duration, text]);

  return (
    <span ref={ref} className={cn("relative inline-block", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" data-scramble-overlay className="absolute inset-0">
        {display}
      </span>
    </span>
  );
}
