import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Button } from "@/components/ui/button";

const contactLinks = [
  {
    label: "Email",
    value: "nesrine.derouiche15@gmail.com",
    href: "mailto:nesrine.derouiche15@gmail.com",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/nesrine-derouiche",
    href: "https://linkedin.com/in/nesrine-derouiche",
  },
  {
    label: "GitHub",
    value: "github.com/nesrine77",
    href: "https://github.com/nesrine77",
  },
];

export function Contact() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    // Fixed dark ink on the coral field keeps text contrast in both themes
    <section ref={root} id="contact" className="section-padding bg-primary text-[hsl(0_10%_10%)]">
      <div className="container mx-auto">
        <SectionHeading>Get In Touch</SectionHeading>

        <a
          data-reveal
          href="mailto:nesrine.derouiche15@gmail.com"
          className="group block break-words font-display text-[clamp(1.5rem,5.2vw,4.75rem)] leading-[1.1] tracking-tight"
        >
          nesrine.derouiche15
          <wbr />
          @gmail.com
          <ArrowUpRight
            className="ml-2 inline h-[0.7em] w-[0.7em] transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </a>

        <div className="mt-16 grid grid-cols-1 gap-10 md:mt-24 lg:grid-cols-12 lg:gap-x-8">
          <div data-reveal-group className="space-y-5 text-lg leading-relaxed lg:col-span-6">
            <p className="text-xl md:text-2xl">
              I am actively seeking opportunities to contribute to innovative software engineering projects,
              whether through internships, collaborative ventures, or full-time positions.
            </p>
            <p>
              With expertise in mobile development, full-stack engineering, and a commitment to delivering
              high-quality solutions, I welcome the opportunity to discuss how my skills and passion for
              technology can add value to your organization or project. I look forward to connecting with
              industry professionals, academic partners, and forward-thinking companies.
            </p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <ul data-reveal-group className="space-y-2">
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex items-baseline justify-between gap-4 py-3 transition-transform duration-300 hover:translate-x-2"
                  >
                    <span className="font-display text-3xl">{link.label}</span>
                    <span className="min-w-0 truncate text-sm md:text-base">{link.value}</span>
                  </a>
                </li>
              ))}
            </ul>

            <Button
              asChild
              size="lg"
              className="group mt-10 gap-2 rounded-none bg-[hsl(0_10%_10%)] px-8 text-[hsl(0_33%_92%)] hover:bg-[hsl(0_10%_20%)]"
            >
              <a href="mailto:nesrine.derouiche15@gmail.com">
                Let's Connect
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
