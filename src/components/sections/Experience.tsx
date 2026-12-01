import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";

const experiences = [
  {
    company: "STAR ASSURANCES",
    role: "Corporate Immersion Internship",
    duration: "June 2025 - August 2025",
    location: "Tunis, Tunisia",
    description:
      "Developed a comprehensive insurance challenge platform with real-time features and modern architecture.",
    contributions: [
      "Built cross-platform Flutter mobile application for agents",
      "Developed Node.js backend with Express and Socket.IO for real-time updates",
      "Implemented JWT authentication and secure API endpoints",
      "Created admin dashboard using React and Material UI",
      "Designed and optimized SQLite database schema",
    ],
    technologies: ["Flutter", "Node.js", "Socket.IO", "JWT", "React", "Material UI", "SQLite", "Full-Stack", "Front Office", "Back Office"],
  },
  {
    company: "Tunisie Telecom",
    role: "Human Resources Internship",
    duration: "June 2023 - July 2023",
    location: "Tunis, Tunisia",
    description:
      "Contributed to the development of an e-commerce web platform using modern React ecosystem.",
    contributions: [
      "Developed responsive UI components with ReactJS",
      "Implemented product catalog and shopping cart features",
      "Integrated REST APIs for product data management",
      "Collaborated with design team to improve user experience",
    ],
    technologies: ["ReactJS", "JavaScript", "CSS3", "REST APIs"],
  },
];

export function Experience() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="experience" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading>Experience</SectionHeading>

        <div className="space-y-24 md:space-y-36">
          {experiences.map((exp) => (
            <article key={exp.company} data-reveal className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-8">
              <header className="lg:col-span-5">
                <p className="font-display text-4xl text-primary md:text-5xl">{exp.company}</p>
                <h3 className="mt-3 text-xl font-semibold text-foreground">{exp.role}</h3>
                <p className="mt-4 text-foreground">{exp.duration}</p>
                <p className="text-foreground/80">{exp.location}</p>
              </header>

              <div className="lg:col-span-7">
                <p className="text-display-md font-display">{exp.description}</p>
                <ul className="mt-8 space-y-3 text-lg text-foreground">
                  {exp.contributions.map((contribution) => (
                    <li key={contribution} className="flex items-start gap-3">
                      <span className="mt-3 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      {contribution}
                    </li>
                  ))}
                </ul>
                <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-medium text-foreground">
                  {exp.technologies.map((tech) => (
                    <li key={tech} className="transition-colors hover:text-primary">
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
