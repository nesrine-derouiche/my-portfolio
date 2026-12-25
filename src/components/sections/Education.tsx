import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { COPIES, ROWS, easeSpeed, litLevel, targetSpeed, wrap } from "@/lib/edu-motion";

// Source: CV "Education", verbatim (AUDIT.md §9, row 6). No grades, GPA or graduation date: the CV gives none.
const education = {
  institution: "ESPRIT School of Engineering",
  degree: "Engineering Degree, Computer Science",
  dates: "Sep 2022 – Present",
  location: "Ariana, Tunisia",
  url: "https://www.esprit.tn",
  // AI and mobile terms supplied by the owner (not in the CV's coursework list); to be confirmed against ESPRIT courses.
  description:
    "I'm training in full-stack and mobile engineering, with a focus on artificial intelligence. I've studied machine learning, computer vision and deep learning, including convolutional and recurrent neural networks, alongside iOS, Android and UI/UX design.",
  coursework: [
    "Software Engineering",
    "Software Architecture",
    "Full-Stack Development",
    "Mobile Application Development",
    "AI for Mobile Systems",
    "DevOps and Cloud Computing",
    "Database Systems",
    "UI/UX Design",
  ],
};

// The degree line and the description light up letter by letter with scroll (AUDIT-EDUCATION.md)
const DEGREE_WORDS = education.degree.split(" ");
const DESC_WORDS = education.description.split(" ");

/**
 * One accessible string for screen readers; the per-letter spans are a visual layer only
 * (aria-hidden). Letters are grouped per word in unbreakable inline blocks, so lines still
 * break only between words.
 */
function LitText({ text, words }: { text: string; words: string[] }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="inline-block">
              {[...w].map((ch, ci) => (
                <span key={ci} data-lit={n++}>
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

export function Education() {
  const root = useRef<HTMLElement>(null);

  // Light-up: each letter's lit level (--lit, 0 … 1) follows scroll (scrubbed, reversible); CSS maps
  // it to opacity (from a light ink tint to full ink). Each lit line (degree, description) has the
  // same range relative to its own top. Reduced motion: full ink.
  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return;
    el.dataset.lighting = "on";
    const all: HTMLElement[] = [];
    gsap.utils.toArray<HTMLElement>("[data-litline]", el).forEach((line) => {
      const letters = gsap.utils.toArray<HTMLElement>("[data-lit]", line);
      all.push(...letters);
      const state = { p: 0 };
      const render = () => letters.forEach((l, i) => l.style.setProperty("--lit", String(litLevel(i, letters.length, state.p))));
      render();
      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: line,
          start: "top 60%", // same range as the template: text top from 60% to 30% of the viewport
          end: "top 30%",
          scrub: 0.6,
        },
      });
    });
    return () => {
      delete el.dataset.lighting;
      all.forEach((l) => l.style.removeProperty("--lit"));
    };
  }, root);

  // Coursework rows: a time-driven loop that scroll speeds up and turns around. Runs on the
  // GSAP ticker only while the rows are on screen and the tab is visible.

  useGsap(({ motion }) => {
    const el = root.current;
    const wrapEl = el?.querySelector<HTMLElement>("[data-loop-rows]");
    if (!el || !wrapEl || !motion) return; // reduced motion: the static list only
    el.dataset.loop = "on";
    const tracks = gsap.utils.toArray<HTMLElement>("[data-track]", el);
    let rows: { track: HTMLElement; set: number; offset: number; v: number }[] = [];
    const measure = () => {
      rows = tracks.map((track, r) => {
        const set = (track.firstElementChild as HTMLElement).offsetWidth;
        const prev = rows[r];
        return { track, set, offset: prev?.offset ?? set * 0.37 * r, v: prev?.v ?? 0 };
      });
    };
    let onScreen = false;
    let vel = 0;
    let dir = 1;
    const render = (dt: number) => {
      vel *= Math.exp(-dt / 0.25); // scroll boost fades once scrolling stops
      rows.forEach((row, r) => {
        row.v = easeSpeed(row.v, targetSpeed(r, vel, dir), dt);
        row.offset += row.v * dt;
        const x = row.set > 0 ? -wrap(row.offset, row.set) : 0; // not laid out yet: hold still
        row.track.style.transform = `translate3d(${x}px, 0, 0)`;
      });
    };
    const tick = (_t: number, deltaMs: number) => {
      if (!onScreen || document.hidden) return;
      render(Math.min(deltaMs, 50) / 1000); // a long frame (tab back, hitch) never makes a jump
    };
    measure();
    render(0);
    ScrollTrigger.create({
      trigger: wrapEl,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (onScreen = self.isActive),
      onUpdate: (self) => {
        vel = self.getVelocity();
        dir = self.direction;
      },
    });
    const onRefresh = () => {
      measure();
      render(0);
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      delete el.dataset.loop;
      tracks.forEach((t) => t.style.removeProperty("transform"));
    };
  }, root);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="education-title">Education</SectionHeading>

        <div className="grid grid-cols-1 gap-6 border-t border-foreground/10 pt-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-8 lg:row-start-1">
            <h3 className="font-display text-display-md">
              <a href={education.url} target="_blank" rel="noopener noreferrer" className="link-draw edu-inst">
                {education.institution}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </h3>
            <p data-degree data-litline className="mt-3 text-xl font-medium text-foreground md:text-2xl">
              <LitText text={education.degree} words={DEGREE_WORDS} />
            </p>
            <p data-desc data-litline className="mt-4 max-w-[60rem] text-base leading-relaxed text-foreground md:text-lg">
              <LitText text={education.description} words={DESC_WORDS} />
            </p>
          </div>

          {/* Desktop: right column, top-aligned with the institution name. DOM order = reading order. */}
          <div className="text-sm lg:col-span-4 lg:row-start-1 lg:pt-2 lg:text-right">
            <p className="edu-meta font-semibold">{education.dates}</p>
            <p className="mt-1 font-medium text-foreground">{education.location}</p>
          </div>

          <div className="lg:col-span-8">
            <h4 id="coursework-title" className="text-lg font-semibold text-foreground">
              Relevant coursework
            </h4>
            <ul data-coursework aria-labelledby="coursework-title" className="edu-tags mt-4 flex flex-wrap gap-2">
              {education.coursework.map((c) => (
                <li
                  key={c}
                  data-chip
                  className="edu-tag rounded-full border border-foreground/15 px-4 py-1.5 text-base font-medium text-foreground"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Moving rows (motion on): primary-coloured real tags among pale blank pills, all aria-hidden.
          The list above stays as the screen-reader copy. */}
      <div data-loop-rows className="edu-rows" aria-hidden="true">
        {ROWS.map((row, r) => (
          <div key={r} className="edu-row">
            <div data-track={r} className="edu-track">
              {Array.from({ length: COPIES }, (_, c) => (
                <div key={c} className="edu-set">
                  {row.map((item, k) =>
                    typeof item === "number" ? (
                      <span key={k} data-pill data-tag={item} className="edu-pill edu-pill--tag">
                        {education.coursework[item]}
                      </span>
                    ) : (
                      <span key={k} data-pill data-blank className={`edu-pill edu-pill--blank edu-pill--${item}`} />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
