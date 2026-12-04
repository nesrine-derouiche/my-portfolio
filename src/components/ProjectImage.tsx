import { useEffect, useState, type RefObject } from "react";
import { srcSet, type Shot } from "@/data/projects";

/**
 * True once `ref` is within `margin` of the viewport (default: one viewport height), then stays
 * true. Without IntersectionObserver (old engines, tests) it is true at once.
 */
export function useNearViewport(ref: RefObject<Element>, margin = "100% 0px") {
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}

type Props = {
  shot: Shot;
  /** sizes attribute for the WebP srcset */
  sizes: string;
  /** false: render the sized box only, without requesting the file yet */
  load?: boolean;
  /** Decorative use (the same image is described elsewhere): empty alt */
  decorative?: boolean;
  className?: string;
};

/** The owner's image: WebP srcset with the original as fallback, sized, lazy, async decode. */
export function ProjectImage({ shot, sizes, load = true, decorative = false, className }: Props) {
  const alt = decorative ? "" : shot.alt;
  if (!load) {
    return <span className={className} data-pending style={{ display: "block", aspectRatio: `${shot.width} / ${shot.height}` }} role={decorative ? undefined : "img"} aria-label={decorative ? undefined : alt} aria-hidden={decorative || undefined} />;
  }
  return (
    <picture>
      <source type="image/webp" srcSet={srcSet(shot)} sizes={sizes} />
      <img
        src={shot.src}
        width={shot.width}
        height={shot.height}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
        style={shot.focus ? { objectPosition: shot.focus } : undefined}
      />
    </picture>
  );
}
