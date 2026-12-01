import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/SectionHeading";
import { TiltCard } from "@/components/ui/tilt-card";

// Source: CV "Projects", verbatim (AUDIT.md §9, row 4). No public repo or demo exists for either,
// so there are no links. The CV gives no role for these projects, so none is shown.
// `stages` split the CV description into its own parts; they drive the pinned sequence.
const featured = [
  {
    id: "fight-zone",
    name: "Fight Zone",
    kind: "Sports Management & Coaching Platform",
    dates: "Jul 2026 – Aug 2026",
    description:
      "Developed a sports management platform to centralize coach–member communication, events, and news, with real-time notifications and AI-generated daily motivational content.",
    stages: [
      "Coach–member communication, events and news in one place",
      "Real-time notifications",
      "AI-generated daily motivational content",
    ],
    stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Google Gemini API"],
  },
  {
    id: "farmy",
    name: "Farmy",
    kind: "Full-Stack AgriTech Platform",
    dates: "Feb 2026 – Jun 2026",
    description:
      "Developed an AI-powered classification system to evaluate and rank organic products using quality, reliability, and customer reviews, helping prioritize offerings from highly rated farmers.",
    stages: [
      "AI-powered classification of organic products",
      "Ranked by quality, reliability and customer reviews",
      "Prioritizing offerings from highly rated farmers",
    ],
    stack: ["Flutter", "Node.js", "MySQL", "Socket.IO", "Firebase", "Stripe", "Hedera"],
  },
];

// Source: current site + each repo's README on GitHub, verified 2026-12-01 (AUDIT.md §9, row 8).
// All are forks of team repositories. `credit` repeats only what a README says about her part.
const GH = "https://github.com/nesrine-derouiche";
const secondary = [
  {
    name: "Tache-Lik",
    description:
      "Learning app for students, teachers and admins, with courses, quizzes, AI-assisted features and real-time capabilities, as native Android and iOS clients.",
    credit: "Team project · listed as Developer in the Android README",
    stack: ["Kotlin", "Jetpack Compose", "Hilt", "Socket.IO", "SwiftUI", "MVVM"],
    links: [
      { label: "Android", href: `${GH}/TacheLik_androidApp` },
      { label: "iOS", href: `${GH}/TacheLik_iosApp` },
    ],
  },
  {
    name: "STAR Challenge",
    description:
      "Gamified challenge platform: a Flutter mobile app with leaderboards, a Node.js/Express backend with REST APIs and real-time Socket.IO updates, and a React admin dashboard with analytics.",
    credit: "Team project · listed among the authors in the backend README",
    stack: ["Flutter", "Material 3", "Node.js", "Express 5", "SQLite", "Socket.IO", "React 19", "Material UI"],
    links: [
      { label: "Mobile app", href: `${GH}/starChallenge_frontend` },
      { label: "Backend", href: `${GH}/starChallenge_backend` },
      { label: "Dashboard", href: `${GH}/starChallenge_dashboard` },
    ],
  },
  {
    name: "eco.net",
    description:
      "Sustainable resource management platform promoting responsible consumption, with a Symfony web app and a JavaFX desktop companion featuring an AI chatbot, face recognition and voice features.",
    credit: "ESPRIT team project (2024–2025) · her module: Forums Management",
    stack: ["Symfony 6.4", "Twig", "MySQL", "Bootstrap", "JavaFX", "Python", "Google Gemini", "OpenCV"],
    links: [
      { label: "Web", href: `${GH}/econet` },
      { label: "Desktop", href: `${GH}/econet-java` },
    ],
  },
  {
    name: "HireUp",
    description: "AI-driven recruitment platform with intelligent matching between talent and opportunities.",
    credit: "Be.net team project · her focus: AI/ML engineering",
    stack: ["PHP 8", "Python", "TensorFlow", "MySQL"],
    links: [{ label: "Repository", href: `${GH}/HireUp` }],
  },
];

/**
 * PLACEHOLDER media panel. No project screenshots exist yet: this is a neutral, on-theme
 * abstract panel (coral field, blush shapes, project name), not a mock product screen.
 * Swap it for a real <img>/<video> with descriptive alt text when the owner supplies media.
 * Shapes respond to the parent's data-stage (0-2) via CSS (.pm-*), transform/opacity only.
 */
function MediaPlaceholder({ name }: { name: string }) {
  return (
    <div data-placeholder className="project-media relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-primary" aria-hidden="true">
      <div className="project-media__inner absolute inset-0">
        <span className="pm-shape pm-a" />
        <span className="pm-shape pm-b" />
        <span className="pm-shape pm-c" />
        <p className="absolute bottom-6 left-6 font-display text-display-md text-primary-foreground md:bottom-8 md:left-8">
          {name}
        </p>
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

    // Desktop: each case study pins briefly while its panel steps through three stages.
    // Created inside gsap.matchMedia, so the pins are killed on breakpoint change and unmount.
    gsap.utils.toArray<HTMLElement>("[data-case]", el).forEach((block) => {
      block.dataset.stage = "0";
      ScrollTrigger.create({
        trigger: block,
        start: "top top",
        end: "+=120%",
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const stage = String(Math.min(2, Math.floor(self.progress * 3)));
          if (block.dataset.stage !== stage) block.dataset.stage = stage;
        },
      });
    });
    ScrollTrigger.refresh(); // pin spacing shifts every trigger below this section
    return () => gsap.utils.toArray<HTMLElement>("[data-case]", el).forEach((b) => delete b.dataset.stage);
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
                aria-labelledby={`${p.id}-title`}
                className="project-case grid grid-cols-1 items-center gap-10 lg:min-h-screen lg:grid-cols-12 lg:gap-x-12 lg:py-16"
              >
                <div className={`lg:col-span-5 ${mediaLeft ? "lg:order-2 lg:col-start-8" : ""}`}>
                  <p data-reveal className="text-sm font-semibold text-primary-text">
                    {p.dates}
                  </p>
                  <h3 id={`${p.id}-title`} data-reveal className="mt-3 font-display text-display-lg">
                    {p.name}
                  </h3>
                  <p data-reveal className="mt-2 text-lg font-medium text-foreground">
                    {p.kind}
                  </p>
                  <p data-reveal className="mt-5 text-base leading-relaxed text-foreground md:text-lg">
                    {p.description}
                  </p>

                  {/* Stage captions: the active one is highlighted while the block is pinned (desktop) */}
                  <ol data-reveal-group className="project-stages mt-6 space-y-2 border-l border-foreground/15">
                    {p.stages.map((s) => (
                      <li key={s} className="project-stage -ml-px border-l-2 border-transparent py-1 pl-4 text-base text-foreground">
                        {s}
                      </li>
                    ))}
                  </ol>

                  <ul data-reveal-group className="mt-7 flex flex-wrap gap-2" aria-label={`${p.name} technologies`}>
                    {p.stack.map((t) => (
                      <li key={t} className="rounded-full border border-foreground/15 px-3 py-1 text-sm font-medium text-foreground">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>

                <div data-reveal className={`lg:col-span-6 ${mediaLeft ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                  {/* Tilt is decoration only (desktop fine pointer, motion allowed) */}
                  <TiltCard className="rounded-lg">
                    <MediaPlaceholder name={p.name} />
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
