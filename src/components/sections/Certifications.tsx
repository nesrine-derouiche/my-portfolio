import { useRef, useState, type UIEvent } from "react";
import { CertDialog, CertLinks } from "./CertDialog";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, ScrollSmoother } from "@/lib/gsap";
import { depthFor, dwell, counterLabel, type Depth } from "@/lib/cert-depth";
import { SectionHeading } from "@/components/SectionHeading";
import { useNearViewport } from "@/components/ProjectImage";
import { certifications, certSrcSet, type Certification } from "@/data/certifications";

// Entries, wording and dates: src/data/certifications.ts, checked against each certificate image
// (AUDIT-CERTS.md). Descriptions and their sources: HANDOFF.md.

const CARD_SIZES = "(min-width: 768px) 45vw, 92vw";

/** One card's place in the depth stack: transform, opacity and (neighbours only) blur. */
function applyDepth(el: HTMLElement, d: Depth) {
  el.style.transform = `translate3d(${d.x - 50}%, ${d.y - 50}%, ${d.z}px)`;
  el.style.opacity = String(d.opacity);
  el.style.filter = d.blur > 0.05 ? `blur(${d.blur}px)` : "";
  el.style.zIndex = String(d.zIndex);
  el.style.pointerEvents = d.interactive ? "" : "none";
}
const clearDepth = (el: HTMLElement) => ["transform", "opacity", "filter", "z-index", "pointer-events"].forEach((k) => el.style.removeProperty(k));

type CardProps = { c: Certification; load: boolean; eager: boolean; onOpen: () => void; opener: (el: HTMLButtonElement | null) => void };

function CertCard({ c, load, eager, onOpen, opener }: CardProps) {
  return (
    <li className="cert-item">
      {/* Name: title, issuer and date (the visible text). The image is described in the dialog. */}
      <button ref={opener} type="button" className="cert-card" aria-haspopup="dialog" onClick={onOpen}>
        {/* The frame is there before its image loads, so the page keeps its height */}
        {c.image && (
          <span className="cert-card__media">
            {load && (
              <picture>
                <source type="image/webp" srcSet={certSrcSet(c.image)} sizes={CARD_SIZES} />
                <img src={c.image.src} width={c.image.width} height={c.image.height} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
              </picture>
            )}
          </span>
        )}
        <span className="cert-card__text">
          <span lang={c.lang} className="cert-card__title">
            {c.title}
          </span>
          <span className="cert-card__issuer">{c.issuer}</span>
          {c.date && (
            <time className="cert-card__date" dateTime={c.dateTime}>
              {c.date}
            </time>
          )}
        </span>
      </button>
      <p className="cert-card__desc">{c.description}</p>
      <CertLinks c={c} />
    </li>
  );
}

export function Certifications() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const near = useNearViewport(root);
  const openers = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const openedFrom = useRef(0); // the card that opened the dialog gets focus back on close
  const [current, setCurrent] = useState(0); // swipe row position, for the dots
  useReveal(root);

  const onRowScroll = (e: UIEvent<HTMLUListElement>) => {
    const row = e.currentTarget;
    const first = row.firstElementChild as HTMLElement | null;
    if (!first?.offsetWidth || getComputedStyle(row).overflowX !== "auto") return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(row).columnGap || "0");
    const i = Math.max(0, Math.min(certifications.length - 1, Math.round(row.scrollLeft / step)));
    if (i !== current) setCurrent(i);
  };

  // Desktop (fine pointer, motion allowed): the stage pins and the cards move through depth,
  // scrubbed by scroll. The layout is a pure function of the focus position (lib/cert-depth),
  // so scrolling back plays the same motion in reverse. Touch, narrow and reduced motion keep
  // the CSS layouts (swipe row or grid); gsap.matchMedia undoes all of this on a breakpoint change.
  useGsap(({ motion, desktop }) => {
    const stage = stageRef.current;
    if (!stage || !motion || !desktop) return;
    const items = gsap.utils.toArray<HTMLElement>(".cert-item", stage);
    const count = stage.querySelector<HTMLElement>("[data-cert-count]");
    const n = items.length;
    const state = { p: 0 };
    const render = () => {
      const focus = dwell(state.p);
      items.forEach((el, i) => applyDepth(el, depthFor(i - focus)));
      if (count) count.textContent = counterLabel(focus, n);
    };
    stage.dataset.depth = "on";
    render();
    const tween = gsap.to(state, {
      p: n - 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: stage,
        start: "top top",
        end: () => `+=${(n - 1) * window.innerHeight * 0.5}`,
        pin: true,
        scrub: 0.8, // eases the scrubbed motion; still exactly reversible
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    // Keyboard: focusing a card scrolls the stack to it, so a focused card is never hidden.
    const onFocus = (e: FocusEvent) => {
      const i = items.indexOf((e.target as HTMLElement).closest<HTMLElement>(".cert-item")!);
      const st = tween.scrollTrigger;
      if (i < 0 || !st || Math.abs(i - dwell(state.p)) < 0.5) return;
      const y = st.start + (i / (n - 1)) * (st.end - st.start);
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.scrollTo(y, false);
      else window.scrollTo(0, y);
    };
    stage.addEventListener("focusin", onFocus);
    ScrollTrigger.refresh(); // pin spacing shifts every trigger below this section
    return () => {
      stage.removeEventListener("focusin", onFocus);
      delete stage.dataset.depth;
      items.forEach(clearDepth);
    };
  }, root);

  return (
    <section ref={root} id="certifications" aria-labelledby="certifications-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="certifications-title">Certifications</SectionHeading>
        <div ref={stageRef} className="cert-stage">
          {/* Position on the scroll timeline (depth stack only); every card is in the list below */}
          <div className="cert-stage__bar" aria-hidden="true">
            <span>Certifications</span>
            <span data-cert-count>{counterLabel(0, certifications.length)}</span>
          </div>
          <ul className="cert-list" aria-labelledby="certifications-title" onScroll={onRowScroll}>
            {certifications.map((c, i) => (
              <CertCard
                key={c.id}
                c={c}
                load={near}
                eager={i === 0}
                onOpen={() => {
                  openedFrom.current = i;
                  setOpen(i);
                }}
                opener={(el) => (openers.current[i] = el)}
              />
            ))}
          </ul>
          {/* Swipe row only: position, not content (every card is in the list above) */}
          <div className="cert-dots" aria-hidden="true">
            {certifications.map((c, i) => (
              <span key={c.id} className="case-dot" data-on={i === current || undefined} />
            ))}
          </div>
        </div>
        <CertDialog
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          returnFocus={() => openers.current[openedFrom.current]?.focus({ preventScroll: true })}
        />
      </div>
    </section>
  );
}
