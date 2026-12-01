import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";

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

const CHIP_WAVE = 0.07; // same wave as Skills (brief: 60–90ms)

export function Education() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return; // reduced motion: all chips visible at once
    const list = el.querySelector("[data-coursework]");
    gsap.from(el.querySelectorAll("[data-chip]"), {
      y: 10,
      opacity: 0,
      duration: 0.5,
      stagger: CHIP_WAVE,
      delay: 0.15,
      scrollTrigger: { trigger: list, start: "top 85%", once: true },
    });
  }, root);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="education-title">Education</SectionHeading>

        <div data-reveal className="grid grid-cols-1 gap-6 border-t border-foreground/10 pt-8 lg:grid-cols-12 lg:gap-x-8">
          <p className="text-sm font-semibold text-primary-text lg:col-span-4">
            {education.dates}
            <span className="mx-2 text-foreground/70" aria-hidden="true">
              ·
            </span>
            <span className="font-medium text-foreground/80">{education.location}</span>
          </p>

          <div className="lg:col-span-8">
            <h3 className="font-display text-display-md">{education.institution}</h3>
            <p className="mt-2 text-lg font-medium text-foreground">{education.degree}</p>
            <a
              href={education.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-draw mt-3 inline-flex min-h-11 items-center gap-1 text-base font-semibold text-primary-text"
            >
              esprit.tn
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only"> (ESPRIT website, opens in a new tab)</span>
            </a>

            <h4 id="coursework-title" className="mt-8 text-lg font-semibold text-foreground">
              Relevant coursework
            </h4>
            <ul data-coursework aria-labelledby="coursework-title" className="skill-chips mt-4 flex flex-wrap gap-2">
              {education.coursework.map((c) => (
                <li
                  key={c}
                  data-chip
                  className="skill-chip rounded-full border border-foreground/15 px-4 py-1.5 text-base font-medium text-foreground"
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
