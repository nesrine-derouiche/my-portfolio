import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { litOpacity, tagState } from "@/lib/edu-motion";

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

// The degree line lights up letter by letter with scroll (AUDIT-EDUCATION.md)
const DEGREE_WORDS = education.degree.split(" ");
const LIT_COUNT = education.degree.replace(/ /g, "").length;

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

  // Light-up: each letter's opacity follows scroll (scrubbed, reversible). Reduced motion: full ink.
  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return;
    const letters = gsap.utils.toArray<HTMLElement>("[data-lit]", el);
    const state = { p: 0 };
    const render = () => letters.forEach((l, i) => (l.style.opacity = String(litOpacity(i, LIT_COUNT, state.p))));
    render();
    gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: el.querySelector("[data-degree]"),
        start: "top 60%", // same range as the template: text top from 60% to 30% of the viewport
        end: "top 30%",
        scrub: 0.6,
      },
    });
    return () => letters.forEach((l) => l.style.removeProperty("opacity"));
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
            <p data-degree className="mt-3 text-xl font-medium text-foreground md:text-2xl">
              <LitText text={education.degree} words={DEGREE_WORDS} />
            </p>

            <h4 id="coursework-title" className="mt-8 text-lg font-semibold text-foreground">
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
    </section>
  );
}
