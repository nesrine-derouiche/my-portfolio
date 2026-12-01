import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";

// Skill categories based on the GitHub README source of truth
const skillCategories = [
  {
    title: "Programming Languages",
    skills: ["Python", "Dart", "JavaScript", "TypeScript", "Java", "Kotlin", "Swift", "PHP", "C", "C++"],
    accentColor: "primary",
  },
  {
    title: "Mobile Development",
    skills: ["Flutter", "Android", "iOS"],
    accentColor: "accent",
  },
  {
    title: "Frontend",
    skills: ["React", "HTML", "CSS", "Bootstrap"],
    accentColor: "primary",
  },
  {
    title: "Backend & APIs",
    skills: ["Node.js", "Express", "Spring Boot", "Flask"],
    accentColor: "accent",
  },
  {
    title: "Databases & Cloud",
    skills: ["MySQL", "PostgreSQL", "SQLite", "MongoDB", "Firebase"],
    accentColor: "primary",
  },
  {
    title: "Tools & DevOps",
    skills: ["Git", "GitHub", "Docker", "Postman", "Figma"],
    accentColor: "accent",
  },
];

export function Skills() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="skills" className="section-padding">
      <div className="container mx-auto">
        <SectionHeading>Skills &amp; Expertise</SectionHeading>

        <div data-reveal-group className="space-y-14 md:space-y-20">
          {skillCategories.map((category) => (
            <div key={category.title} className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-x-8">
              <h3 className="font-display text-3xl lg:col-span-4 lg:text-4xl">{category.title}</h3>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-2xl text-foreground md:text-3xl lg:col-span-8">
                {category.skills.map((skill) => (
                  <li
                    key={skill}
                    className="cursor-default transition-[color,transform] duration-300 ease-out hover:-translate-y-1 hover:text-primary"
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
