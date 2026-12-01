import { useRef, type ElementType } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, SplitText, STAGGER } from "@/lib/gsap";

interface TextRevealProps {
  text: string;
  as?: ElementType;
  /** Split unit. Lines re-split on resize; words do not need to. */
  by?: "lines" | "words";
  id?: string;
  className?: string;
  /** Seconds before the rise starts once the element enters (top 80%). */
  delay?: number;
}

/**
 * Text that rises line by line (or word by word) from a mask as it enters the viewport.
 * Accessibility: screen readers get one visually-hidden copy of the full string; only an
 * aria-hidden duplicate is split, so fragments are never announced. Under reduced motion
 * nothing is split or moved.
 */
export function TextReveal({ text, as: Tag = "p", by = "lines", id, className, delay = 0 }: TextRevealProps) {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLSpanElement>(null);

  useGsap(({ motion }) => {
    const el = visual.current;
    if (!motion || !el || !root.current) return;
    root.current.dataset.textReveal = "split";
    SplitText.create(el, {
      type: by,
      mask: by,
      aria: "none", // accessibility is handled by the sr-only copy
      autoSplit: by === "lines",
      onSplit: (self) =>
        gsap.from(by === "lines" ? self.lines : self.words, {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: STAGGER,
          delay,
          scrollTrigger: { trigger: root.current, start: "top 80%", once: true },
        }),
    });
    return () => {
      if (root.current) delete root.current.dataset.textReveal;
    };
  }, root);

  return (
    <Tag ref={root} id={id} className={className}>
      <span className="sr-only">{text}</span>
      <span ref={visual} aria-hidden="true" className="block">
        {text}
      </span>
    </Tag>
  );
}
