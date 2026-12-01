import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";

const focusAreas = [
  {
    title: "Mobile Development",
    description: "Building cross-platform mobile applications with Flutter and native technologies.",
  },
  {
    title: "Full-Stack Engineering",
    description: "Creating end-to-end web solutions with modern frameworks and best practices.",
  },
  {
    title: "Backend Systems",
    description: "Designing robust APIs and server-side logic with Node.js and Spring Boot.",
  },
  {
    title: "UI/UX Design",
    description: "Crafting intuitive user interfaces with a focus on user experience.",
  },
  {
    title: "Scalable Architectures",
    description: "Building systems that grow seamlessly with business needs.",
  },
];

export function About() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section ref={root} id="about" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading>About Me</SectionHeading>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-x-8">
          <p data-reveal className="text-display-md lg:col-span-8">
            I'm a passionate <span className="text-primary">Software &amp; Mobile Engineering student</span> with a
            strong foundation in full-stack development.
          </p>
          <div data-reveal-group className="space-y-5 text-lg leading-relaxed text-foreground lg:col-span-5 lg:col-start-6">
            <p>
              My journey in tech is driven by a desire to create innovative solutions that make a real impact. I thrive
              in collaborative environments and love tackling complex problems with creative, scalable approaches.
            </p>
            <p>
              With hands-on experience in <span className="font-semibold text-primary">Flutter, React, Node.js, and Python</span>,
              I bring ideas to life through clean code and thoughtful design. I'm constantly learning and adapting to new
              technologies, always seeking to improve my craft.
            </p>
          </div>
        </div>

        {/* Focus areas: an editorial list, not cards */}
        <ul data-reveal-group className="mt-20 md:mt-28">
          {focusAreas.map((area) => (
            <li
              key={area.title}
              className="group grid grid-cols-1 gap-2 py-6 transition-colors duration-300 hover:bg-background/60 md:grid-cols-12 md:gap-x-8 md:px-4 md:py-8"
            >
              <h3 className="font-display text-3xl transition-transform duration-500 ease-out group-hover:translate-x-2 group-hover:text-primary md:col-span-6 md:text-4xl">
                {area.title}
              </h3>
              <p className="text-lg text-foreground md:col-span-5 md:col-start-8 md:self-center">{area.description}</p>
            </li>
          ))}
        </ul>

        <p data-reveal className="mt-16 max-w-3xl text-lg text-foreground">
          Beyond technical skills, I bring <span className="font-medium text-primary">adaptability</span>,{" "}
          <span className="font-medium text-primary">problem-solving mindset</span>, and{" "}
          <span className="font-medium text-primary">excellent teamwork</span> to every project.
        </p>
      </div>
    </section>
  );
}
