import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";

// Source: CV summary, experience and projects (AUDIT.md §9, row 2). Each term's evidence is a CV fact.
const evidence = [
  {
    id: "fullstack",
    title: "Full-stack web & mobile",
    detail: "STEG internship management platform (Angular, Flutter, Node.js), Fight Zone (Next.js), Farmy (Flutter, Node.js).",
  },
  {
    id: "ai",
    title: "AI integration",
    detail: "Google Gemini API at STEG and in Fight Zone; AI-powered product ranking in Farmy.",
  },
  {
    id: "realtime",
    title: "Real-time systems",
    detail: "WebSocket live leaderboard at STAR Assurances; Socket.IO in Farmy; real-time notifications in Fight Zone.",
  },
  {
    id: "automation",
    title: "Workflow automation",
    detail: "AI document verification and an administrative assistant for STEG's internship workflows.",
  },
];

function Term({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span data-term={id} className="about-term">
      {children}
    </span>
  );
}

export function About() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGsap(({ motion }) => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    // Highlights live on the paragraphs (stable); the term spans may be re-created by SplitText.
    const light = (host: HTMLElement) => {
      host.dataset.lit = "1";
      host.querySelectorAll("[data-term]").forEach((t) => t.classList.add("is-lit"));
    };
    const hosts = q("[data-term-host]") as HTMLElement[];

    if (!motion) {
      hosts.forEach(light);
      return;
    }

    // Statement brightens line by line, tied to scroll position (not a one-shot).
    const statement = q("[data-about-statement]")[0] as HTMLElement;
    SplitText.create(statement, {
      type: "lines",
      // Lines keep whole words, so screen readers read them as-is; "auto" would put a
      // prohibited aria-label on the <p>.
      aria: "none",
      autoSplit: true,
      onSplit: (self) => {
        if (statement.dataset.lit) light(statement);
        return gsap.fromTo(
          self.lines,
          // Floor 0.7 keeps not-yet-brightened lines >= 3:1 (28px+ text) at any scroll position,
          // including the coral key terms (#b13125 needs >= 0.66).
          { opacity: 0.7 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.5,
            scrollTrigger: { trigger: statement, start: "top 80%", end: "bottom 45%", scrub: true },
          },
        );
      },
    });

    // Key terms get a one-time highlight sweep as they reach the reading zone.
    hosts.forEach((host) =>
      ScrollTrigger.create({ trigger: host, start: "top 70%", once: true, onEnter: () => light(host) }),
    );

    // Hovering a term (or its evidence row) links the two. Delegated so split clones work too.
    const onOver = (e: PointerEvent) => {
      const hit = (e.target as Element).closest<HTMLElement>("[data-term], [data-term-row]");
      el.dataset.active = hit?.dataset.term ?? hit?.dataset.termRow ?? "";
    };
    el.addEventListener("pointerover", onOver);
    return () => el.removeEventListener("pointerover", onOver);
  }, root);

  return (
    <section ref={root} id="about" className="section-padding relative z-10 bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading>About</SectionHeading>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-8">
          <p data-about-statement data-term-host className="text-display-md font-display lg:col-span-9">
            I'm a final-year Computer Engineering student specializing in Computer and Mobile Systems. I build{" "}
            <Term id="fullstack">full-stack web and mobile applications</Term> and integrate{" "}
            <Term id="ai">AI-powered features</Term> into them.
          </p>
          <div data-reveal-group className="space-y-5 text-lg leading-relaxed text-foreground lg:col-span-6 lg:col-start-4">
            <p data-term-host>
              My experience spans frontend and backend development, RESTful APIs, relational databases,
              authentication and authorization, <Term id="realtime">real-time communication</Term> and{" "}
              <Term id="automation">workflow automation</Term>.
            </p>
            <p>
              I'm looking for a <strong className="font-semibold">six-month Final-Year Project internship</strong>{" "}
              starting <strong className="font-semibold">January 2027</strong>, and I'm open to international
              relocation.
            </p>
          </div>
        </div>

        {/* Where each highlighted term comes from: always visible, so nothing depends on hover */}
        <ul data-reveal-group className="mt-20 md:mt-28" aria-label="Where I've applied this">
          {evidence.map((row) => (
            <li
              key={row.id}
              data-term-row={row.id}
              className="about-row grid grid-cols-1 gap-2 border-t border-foreground/10 py-6 md:grid-cols-12 md:gap-x-8 md:py-8"
            >
              <h3 className="about-row__title w-fit font-display text-3xl md:col-span-5 md:text-4xl">{row.title}</h3>
              <p className="text-lg text-foreground md:col-span-6 md:col-start-7 md:self-center">{row.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
