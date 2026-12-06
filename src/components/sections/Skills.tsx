import { useRef } from "react";
import { SectionHeading } from "@/components/SectionHeading";
import { skillGroups } from "@/data/profile";

// Source: CV "Skills", verbatim and in CV order (shared with the hero phone's Stack view).
// One colour layer per group. Default markup is a plain stack of cards (no JS, reduced motion,
// touch, < 1024px); the pinned sideways stack is layered on by script on desktop.
export function Skills() {
  const root = useRef<HTMLElement>(null);

  return (
    <section ref={root} id="skills" className="section-padding skills">
      <div className="container mx-auto" data-skills-pin>
        <SectionHeading>Skills</SectionHeading>

        <div className="skills-stage" data-skills-stage>
          {skillGroups.map((group, i) => (
            <section
              key={group.id}
              aria-labelledby={`skills-${group.id}`}
              className="skill-layer"
              data-layer={i + 1}
            >
              <span className="skill-spine" aria-hidden="true">
                {group.title}
              </span>
              <div className="skill-layer-body">
                <h3 id={`skills-${group.id}`} className="skill-layer-title" data-layer-title>
                  {group.title}
                </h3>
                <ul className="skill-chips">
                  {group.skills.map((skill) => (
                    <li key={skill} data-chip className="skill-chip">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
          <p className="skills-progress" aria-hidden="true">
            <span data-skills-count>01</span> / {String(skillGroups.length).padStart(2, "0")}
          </p>
        </div>
      </div>
    </section>
  );
}
