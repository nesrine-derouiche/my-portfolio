import { useRef, useState, type UIEvent } from "react";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { TiltCard } from "@/components/ui/tilt-card";
import { ProjectImage, useNearViewport } from "@/components/ProjectImage";
import { featured, secondary, type FeaturedProject, type Shot } from "@/data/projects";
import { applyStep, clearStep, stepFor } from "@/lib/project-sequence";

/** sizes for a screen letterboxed in the 16:10 frame (50vw desktop, 86vw swipe slide): a
 *  portrait shot is height-bound, so it is shown narrower than the frame. */
const frameSizes = (s: Shot) => {
  const f = Math.min(1, s.width / s.height / 1.6);
  return `(min-width: 1024px) ${Math.ceil(50 * f)}vw, ${Math.ceil(86 * f)}vw`;
};

/**
 * Featured screens, three layouts from one list (CSS picks, see index.css):
 *  - desktop pin (fine pointer, motion): stacked in one frame, cross-fading in sequence;
 *  - touch / narrow: a horizontal snap row with dots; native scrolling, so vertical page
 *    scroll still passes through;
 *  - reduced motion: a plain stack.
 */
function FeaturedMedia({ project }: { project: FeaturedProject }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useNearViewport(box);
  const [current, setCurrent] = useState(0);
  const onScroll = (e: UIEvent<HTMLUListElement>) => {
    const row = e.currentTarget;
    const first = row.firstElementChild as HTMLElement | null;
    if (!first || !first.offsetWidth) return;
    const step = first.offsetWidth + parseFloat(getComputedStyle(row).columnGap || "0");
    const i = Math.max(0, Math.min(project.media.length - 1, Math.round(row.scrollLeft / step)));
    if (i !== current) setCurrent(i);
  };
  return (
    <div ref={box}>
      <ul className="case-media" aria-label={`${project.name} screens`} onScroll={onScroll}>
        {project.media.map((s) => (
          <li key={s.src} data-shot className="case-shot">
            <ProjectImage shot={s} sizes={frameSizes(s)} load={near} className="case-shot__img" />
          </li>
        ))}
      </ul>
      {/* Position only; each screen is in the list above with its own description */}
      <div className="case-dots" aria-hidden="true">
        {project.media.map((s, i) => (
          <span key={s.src} className="case-dot" data-on={i === current || undefined} />
        ))}
      </div>
    </div>
  );
}

export function Projects() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!el || !motion || !desktop) return; // mobile + reduced motion: stacked, no pinning

    // Desktop: each case study pins while its media steps through its screens, one step per
    // text line. Created inside gsap.matchMedia, so the pins are killed on breakpoint change.
    const blocks = gsap.utils.toArray<HTMLElement>("[data-case]", el);
    blocks.forEach((block) => {
      const steps = Number(block.dataset.steps) || 1;
      block.dataset.sequence = "on";
      clearStep(block);
      applyStep(block, 0);
      ScrollTrigger.create({
        trigger: block,
        start: "top top",
        end: `+=${steps * 40}%`,
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self) => applyStep(block, stepFor(self.progress, steps)),
      });
    });
    ScrollTrigger.refresh(); // pin spacing shifts every trigger below this section
    return () =>
      blocks.forEach((b) => {
        delete b.dataset.sequence;
        clearStep(b);
      });
  }, root);

  return (
    <section ref={root} id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionHeading>Projects</SectionHeading>

        <div className="space-y-24 lg:space-y-0">
          {featured.map((p, i) => {
            const mediaLeft = i % 2 === 1;
            return (
              <article
                key={p.id}
                data-case
                data-steps={p.stages.length}
                aria-labelledby={`${p.id}-title`}
                className="project-case grid grid-cols-1 items-center gap-10 lg:min-h-screen lg:grid-cols-12 lg:gap-x-12 lg:py-16"
              >
                <div className={`lg:col-span-5 ${mediaLeft ? "lg:order-2 lg:col-start-8" : ""}`}>
                  {p.dates && (
                    <p data-reveal className="mb-3 text-sm font-semibold text-primary-text">
                      {p.dates}
                    </p>
                  )}
                  <h3 id={`${p.id}-title`} data-reveal className="font-display text-display-lg">
                    {p.name}
                  </h3>
                  {p.kind && (
                    <p data-reveal className="mt-2 text-lg font-medium text-foreground">
                      {p.kind}
                    </p>
                  )}
                  {p.description && (
                    <p data-reveal className="mt-5 text-base leading-relaxed text-foreground md:text-lg">
                      {p.description}
                    </p>
                  )}

                  {/* Stage captions: the active one is highlighted while the block is pinned (desktop) */}
                  <ol data-reveal-group className="project-stages mt-6 space-y-2 border-l border-foreground/15">
                    {p.stages.map((s) => (
                      <li key={s} className="project-stage -ml-px border-l-2 border-transparent py-1 pl-4 text-base text-foreground">
                        {s}
                      </li>
                    ))}
                  </ol>

                  {p.stack && (
                    <ul data-reveal-group className="mt-7 flex flex-wrap gap-2" aria-label={`${p.name} technologies`}>
                      {p.stack.map((t) => (
                        <li key={t} className="rounded-full border border-foreground/15 px-3 py-1 text-sm font-medium text-foreground">
                          {t}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div data-reveal className={`lg:col-span-6 ${mediaLeft ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                  {/* Tilt is decoration only (desktop fine pointer, motion allowed) */}
                  <TiltCard className="rounded-lg">
                    <FeaturedMedia project={p} />
                  </TiltCard>
                </div>
              </article>
            );
          })}
        </div>

        {/* Secondary work: lighter, compact, after the CV-based case studies */}
        <div className="mt-28 md:mt-36">
          <h3 className="font-display text-display-md">More work</h3>
          <p className="mt-3 max-w-2xl text-lg text-foreground">Earlier team projects, all on GitHub.</p>

          <ul data-reveal-group className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {secondary.map((w) => (
              <li key={w.name} className="work-card relative flex flex-col rounded-lg border border-foreground/10 bg-section-alt p-6">
                <h4 className="font-display text-2xl">{w.name}</h4>
                <p className="mt-1 text-sm font-medium text-foreground/80">{w.credit}</p>
                <p className="mt-4 text-base leading-relaxed text-foreground">{w.description}</p>
                <p className="mt-4 text-sm text-foreground/80">
                  <span className="sr-only">Technologies: </span>
                  {w.stack.join(" · ")}
                </p>
                <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-5" aria-label={`${w.name} on GitHub`}>
                  {w.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-draw inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-text"
                      >
                        {l.label}
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only"> (GitHub, opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
