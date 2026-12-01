import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, EASE } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface ImageRevealProps {
  src: string;
  /** Describe the screen or feature shown; pass "" only for purely decorative images. */
  alt: string;
  /** Intrinsic size: reserves the box so the reveal causes no layout shift. */
  width: number;
  height: number;
  sizes?: string;
  srcSet?: string;
  className?: string;
}

/**
 * Image that wipes in (clip-path, left to right) as it enters at top 80%, while the inner
 * image eases from scale 1.05 to 1. Lazy-loaded with intrinsic size. Reduced motion: shown
 * as is. Touch: same reveal (no pointer dependency). Without JS the image is simply visible.
 */
export function ImageReveal({ src, alt, width, height, sizes, srcSet, className }: ImageRevealProps) {
  const root = useRef<HTMLDivElement>(null);

  useGsap(({ motion }) => {
    const el = root.current;
    const img = el?.querySelector("img");
    if (!motion || !el || !img) return;
    el.dataset.imageReveal = "armed";
    gsap
      .timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true }, defaults: { ease: EASE.out, duration: 1.1 } })
      .fromTo(el, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: EASE.inOut })
      .fromTo(img, { scale: 1.05 }, { scale: 1 }, 0)
      .add(() => (el.dataset.imageReveal = "done"));
    return () => {
      delete el.dataset.imageReveal;
    };
  }, root);

  return (
    <div ref={root} className={cn("overflow-hidden", className)}>
      <img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </div>
  );
}
