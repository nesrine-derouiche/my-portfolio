import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";

// Source: CV "Skills", verbatim: group names, skill names and order (AUDIT.md §9, row 5).
// No proficiency levels: the CV gives none.
const skillGroups = [
  {
    id: "languages",
    title: "Programming Languages",
    skills: ["JavaScript", "TypeScript", "Python", "Dart", "Java", "PHP", "C/C++"],
  },
  {
    id: "frontend-backend",
    title: "Frontend & Backend",
    skills: ["Angular", "React.js", "Next.js", "Node.js", "Express.js", "Spring Boot", "FastAPI", "REST APIs"],
  },
  {
    id: "mobile",
    title: "Mobile Development",
    skills: ["Flutter", "Kotlin", "Swift", "Jetpack Compose", "SwiftUI"],
  },
  {
    id: "databases-security",
    title: "Databases & Security",
    skills: ["PostgreSQL", "MySQL", "SQLite", "JWT Authentication", "Role-Based Access Control (RBAC)"],
  },
  {
    id: "ai-se",
    title: "AI & Software Engineering",
    skills: ["AI Integration", "MVC/MVVM", "WebSocket", "Git"],
  },
];

const CHIP_WAVE = 0.07; // within the brief's 60–90ms stagger

export function Skills() {
  const root = useRef<HTMLElement>(null);
  useReveal(root); // groups rise in order ([data-reveal-group] below)

  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return; // reduced motion: every chip visible at once
    // Within each group, chips follow in a short wave once the group enters.
    gsap.utils.toArray<HTMLElement>("[data-skill-group]", el).forEach((group) => {
      gsap.from(group.querySelectorAll("[data-chip]"), {
        y: 10,
        opacity: 0,
        duration: 0.5,
        stagger: CHIP_WAVE,
        delay: 0.15,
        scrollTrigger: { trigger: group, start: "top 80%", once: true },
      });
    });
  }, root);

  return (
    <section ref={root} id="skills" className="section-padding">
      <div className="container mx-auto">
        <SectionHeading>Skills</SectionHeading>

        <div data-reveal-group className="space-y-12 md:space-y-16">
          {skillGroups.map((group) => (
            <div
              key={group.id}
              data-skill-group
              className="grid grid-cols-1 gap-4 border-t border-foreground/10 pt-8 lg:grid-cols-12 lg:gap-x-8"
            >
              <h3 id={`skills-${group.id}`} className="font-display text-3xl lg:col-span-4 lg:text-4xl">
                {group.title}
              </h3>
              <ul aria-labelledby={`skills-${group.id}`} className="skill-chips flex flex-wrap gap-2 lg:col-span-8 lg:self-center">
                {group.skills.map((skill) => (
                  <li
                    key={skill}
                    data-chip
                    className="skill-chip rounded-full border border-foreground/15 px-4 py-1.5 text-base font-medium text-foreground"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
