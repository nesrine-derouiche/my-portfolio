import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";

// Source: CV "Languages", verbatim (AUDIT.md §9, row 7). Labels only: no bars, dots or numeric levels.
const languages = [
  { name: "English", level: "Professional Working Proficiency (B2)" },
  { name: "French", level: "Professional Working Proficiency (B2)" },
  { name: "Arabic", level: "Native" },
];

export function Languages() {
  const root = useRef<HTMLElement>(null);
  useReveal(root); // rows rise with a single short stagger; nothing animates under reduced motion

  return (
    <section ref={root} id="languages" aria-labelledby="languages-title" className="section-padding">
      <div className="container mx-auto">
        <SectionHeading id="languages-title">Languages</SectionHeading>

        {/* Each row reads as one phrase, "English: Professional Working Proficiency (B2)" */}
        <ul data-reveal-group>
          {languages.map((l) => (
            <li
              key={l.name}
              className="grid grid-cols-1 gap-1 border-t border-foreground/10 py-6 last:border-b md:grid-cols-12 md:items-baseline md:gap-x-8"
            >
              <span className="font-display text-3xl md:col-span-4 md:text-4xl">{l.name}</span>
              <span className="sr-only">: </span>
              <span className="text-lg text-foreground md:col-span-8">{l.level}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
