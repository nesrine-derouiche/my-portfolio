import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { tagState, wordOpacity } from "@/lib/edu-motion";

// Source: CV "Education", verbatim (AUDIT.md §9, row 6). No grades, GPA or graduation date: the CV gives none.
const education = {
  institution: "ESPRIT School of Engineering",
  degree: "Engineering Degree, Computer Science",
  dates: "Sep 2022 – Present",
  location: "Ariana, Tunisia",
  url: "https://www.esprit.tn",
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

// Words that light up with scroll: the degree line, then the coursework label (one sequence)
const DEGREE_WORDS = education.degree.split(" ");
const LABEL = "Relevant coursework";
const LABEL_WORDS = LABEL.split(" ");
const LIT_COUNT = DEGREE_WORDS.length + LABEL_WORDS.length;

/**
 * One accessible string for screen readers; the per-word spans are a visual layer only
 * (aria-hidden), so the text is never read word by word.
 */
function LitText({ text, words, from }: { text: string; words: string[]; from: number }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} data-lit={from + i} className="edu-lit">
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

export function Education() {
  const root = useRef<HTMLElement>(null);

  // Light-up: each word's opacity follows scroll (scrubbed, reversible). Reduced motion: full ink.
  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return;
    const words = gsap.utils.toArray<HTMLElement>("[data-lit]", el);
    const state = { p: 0 };
    const render = () => words.forEach((w, i) => (w.style.opacity = String(wordOpacity(i, LIT_COUNT, state.p))));
    render();
    gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: el.querySelector("[data-degree]"),
        start: "top 85%",
        endTrigger: el.querySelector("#coursework-title"),
        end: "bottom 55%",
        scrub: 0.6,
      },
    });
    return () => words.forEach((w) => w.style.removeProperty("opacity"));
  }, root);

  // Tag wave: scrubbed straight to scroll (no smoothing), so a tag is never behind its
  // scroll position. Transform and opacity only; the list keeps its size from the first render.
  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return; // reduced motion: tags as they are
    const list = el.querySelector<HTMLElement>("[data-coursework]");
    const tags = gsap.utils.toArray<HTMLElement>("[data-chip]", el);
    const state = { p: 0 };
    const render = () =>
      tags.forEach((t, i) => {
        const s = tagState(i, tags.length, state.p);
        t.style.transform = `translate3d(0, ${s.y}px, 0) scale(${s.scale})`;
        t.style.opacity = String(s.opacity);
      });
    render();
    gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: { trigger: list, start: "top 95%", end: "top 60%", scrub: true },
    });
    return () => tags.forEach((t) => (t.style.removeProperty("transform"), t.style.removeProperty("opacity")));
  }, root);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="education-title">Education</SectionHeading>

        <div className="grid grid-cols-1 gap-6 border-t border-foreground/10 pt-8 lg:grid-cols-12 lg:gap-x-8">
          <p className="edu-meta text-sm font-semibold lg:col-span-4">
            {education.dates}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {education.location}
          </p>

          <div className="lg:col-span-8">
            <h3 className="font-display text-display-md">
              <a href={education.url} target="_blank" rel="noopener noreferrer" className="link-draw edu-inst">
                {education.institution}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </h3>
            <p data-degree className="mt-2 text-lg font-medium text-foreground">
              <LitText text={education.degree} words={DEGREE_WORDS} from={0} />
            </p>

            <h4 id="coursework-title" className="mt-8 text-lg font-semibold text-foreground">
              <LitText text={LABEL} words={LABEL_WORDS} from={DEGREE_WORDS.length} />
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
    </section>
  );
}
