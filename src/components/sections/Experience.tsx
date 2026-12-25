import { useRef } from "react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, STAGGER } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";

// Sources: CV "Experience" (AUDIT.md §9, row 3) and, for STEG, the internship report (HANDOFF.md). Stack = technologies the CV names for that role.
const experiences = [
  {
    id: "steg",
    role: "Full-Stack & AI Engineering Intern",
    company: "Tunisian Company of Electricity and Gas (STEG)",
    dates: "Jul 2026 – Aug 2026",
    location: "Tunis, Tunisia",
    bullets: [
      "I contributed to a full-stack platform designed to replace the paper files, spreadsheets and emails behind STEG's internships. Its Angular web apps and Flutter app share one Node.js/Express.js API and a PostgreSQL database.",
      "I implemented document verification in a separate Python/FastAPI service. It extracts the text of each file, checks the document type and the candidate's name, and returns a confidence score. HR makes the final decision.",
      "I integrated the Google Gemini API into an assistant that helps administrative staff process information and automate routine steps.",
    ],
    stack: ["Angular", "Flutter", "Node.js", "Express.js", "PostgreSQL", "Python", "FastAPI", "Google Gemini API"],
  },
  {
    id: "star",
    role: "Full-Stack Development Intern",
    company: "STAR Assurances",
    detail: "Corporate Immersion",
    dates: "Jul 2025 – Aug 2025", // owner, 2026-12-04 (the CV says Jun – Jul 2025)
    location: "La Goulette, Tunis, Tunisia",
    bullets: [
      "I developed a module for running sales challenges, with a Flutter app that communicates with a Node.js/Express.js backend through RESTful services.",
      "I secured those services with JWT authentication and role-based access control (RBAC), so each user's role determines what they can see and do.",
      "I added live performance tracking and a leaderboard over WebSockets, so participants can follow a challenge as it unfolds.",
    ],
    stack: ["Flutter", "Node.js", "Express.js", "REST APIs", "JWT", "RBAC", "WebSockets"],
  },
  {
    id: "tt",
    role: "Software Development Intern",
    company: "Tunisie Telecom",
    detail: "Human Resources",
    dates: "Jul 2023",
    location: "El Ghazala Technopark, Ariana, Tunisia",
    bullets: [
      "I developed a React.js e-commerce application, from product catalog management to the pages customers browse.",
      "I connected the interface to its backend, so product data reaches the browsing and navigation screens.",
    ],
    stack: ["React.js"],
  },
];

export function Experience() {
  const root = useRef<HTMLElement>(null);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const list = q("[data-timeline]")[0];
    const nodes = q("[data-tl-node]");

    if (!motion) {
      // Reduced motion: line fully drawn, every node lit, nothing moves.
      nodes.forEach((n) => n.classList.add("is-lit"));
      return;
    }

    // The line draws itself with scroll (scaleY only).
    gsap.fromTo(
      q("[data-tl-fill]"),
      { scaleY: 0 },
      { scaleY: 1, ease: "none", scrollTrigger: { trigger: list, start: "top 65%", end: "bottom 65%", scrub: true } },
    );

    // Each node lights when the drawing line reaches it (and dims again when scrolling back above it).
    nodes.forEach((node) =>
      ScrollTrigger.create({ trigger: node, start: "top 65%", end: "max", toggleClass: { targets: node, className: "is-lit" } }),
    );

    // Cards slide in from their side; chips follow in a short wave.
    q("[data-tl-card]").forEach((card, i) => {
      const fromSide = desktop ? (i % 2 === 0 ? -24 : 24) : 0;
      gsap
        .timeline({ scrollTrigger: { trigger: card, start: "top 80%", once: true } })
        // clearProps hands transform back to CSS so the hover/focus lift works after the entrance
        .from(card, { x: fromSide, y: desktop ? 0 : 20, opacity: 0, clearProps: "transform" })
        .from(card.querySelectorAll("[data-chip]"), { y: 10, opacity: 0, stagger: STAGGER * 0.6, duration: 0.5 }, 0.3);
    });
  }, root);

  return (
    <section ref={root} id="experience" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading>Where I've worked</SectionHeading>

        <ol data-timeline className="relative">
          {/* Track + scroll-drawn fill: left rail on mobile, centre on desktop */}
          <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-px bg-foreground/15 lg:left-1/2" />
          <span
            data-tl-fill
            aria-hidden="true"
            className="absolute bottom-0 left-[10px] top-0 w-[3px] origin-top rounded-full bg-primary lg:left-[calc(50%-1px)]"
          />

          {experiences.map((exp, i) => {
            const right = i % 2 === 1;
            return (
              <li key={exp.id} className="relative pb-16 pl-10 last:pb-0 md:pb-20 lg:grid lg:grid-cols-2 lg:gap-x-24 lg:pl-0">
                <span data-tl-node aria-hidden="true" className="tl-node absolute left-[3px] top-7 lg:left-[calc(50%-8px)]" />

                {/* Desktop: the dates sit opposite the card (decorative duplicate of the card's dates) */}
                <p
                  aria-hidden="true"
                  className={`hidden pt-4 font-display text-display-md text-foreground/70 lg:block ${
                    right ? "lg:col-start-1 lg:row-start-1 lg:text-right" : "lg:col-start-2 lg:row-start-1"
                  }`}
                >
                  {exp.dates}
                </p>

                <article
                  data-tl-card
                  tabIndex={0}
                  aria-labelledby={`${exp.id}-role`}
                  className={`tl-card relative rounded-lg border border-foreground/10 bg-background p-6 md:p-8 ${
                    right ? "lg:col-start-2 lg:row-start-1" : "lg:col-start-1 lg:row-start-1"
                  }`}
                >
                  <p className="text-sm font-semibold text-primary-text">
                    {exp.dates}
                    <span className="mx-2 text-foreground/70" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-foreground/80">{exp.location}</span>
                  </p>
                  <h3 id={`${exp.id}-role`} className="mt-3 font-display text-2xl leading-tight md:text-3xl">
                    {exp.role}
                  </h3>
                  <p className="mt-1 text-lg font-medium text-foreground">
                    {exp.company}
                    {exp.detail && <span className="font-normal text-foreground/80"> · {exp.detail}</span>}
                  </p>

                  <ul className="mt-5 space-y-3 text-base leading-relaxed text-foreground">
                    {exp.bullets.map((b) => (
                      <li key={b} className="flex gap-3">
                        <span className="mt-[0.6em] h-1.5 w-1.5 flex-none rounded-full bg-primary" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>

                  <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                    {exp.stack.map((t) => (
                      <li
                        key={t}
                        data-chip
                        className="rounded-full border border-foreground/15 px-3 py-1 text-sm font-medium text-foreground"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
