import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Magnetic } from "@/components/ui/magnetic";
import { CopyEmailButton } from "@/components/ui/copy-email-button";

// Source: CV header only (AUDIT.md §9, row 10). No other contact methods.
const EMAIL = "nesrine.derouiche15@gmail.com";
const PHONE = { display: "+216 54 033 861", href: "tel:+21654033861" };
const LOCATION = "Tunis, Tunisia";
const AVAILABILITY = [
  "Open to International Relocation",
  "Seeking a six-month Final-Year Project internship starting January 2027.",
];
const EXTERNAL = [
  { label: "LinkedIn", text: "linkedin.com/in/nesrine-derouiche", href: "https://www.linkedin.com/in/nesrine-derouiche/" },
  { label: "GitHub", text: "github.com/nesrine-derouiche", href: "https://github.com/nesrine-derouiche" },
  { label: "Portfolio", text: "nesrine-derouiche.is-a.dev", href: "https://nesrine-derouiche.is-a.dev/" },
];

/*
 * Contrast: the coral band (#d95448) gives 3.98:1 with dark ink, which passes AA only for large text.
 * So every piece of text here is >= 24px regular or >= 18.66px bold, and the focus ring turns ink
 * (a coral ring would vanish on coral). See .contact-band in index.css.
 */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="contact-band section-padding bg-primary text-[hsl(0_10%_10%)]"
    >
      <div className="container mx-auto">
        <SectionHeading id="contact-title">Contact</SectionHeading>

        {/* Intro = the CV availability statement, with the Hero's pulse (motion-safe only) */}
        <p data-reveal className="flex max-w-3xl items-start gap-3 text-2xl leading-snug">
          <span className="relative mt-2.5 flex h-3 w-3 flex-none" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-[hsl(0_10%_10%)] opacity-50 motion-safe:animate-ping" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-[hsl(0_10%_10%)]" />
          </span>
          <span>
            {AVAILABILITY[0]}. {AVAILABILITY[1]}
          </span>
        </p>

        {/* Oversized headline: the address itself, as a real mailto: link (works without the copy script) */}
        <a
          data-reveal
          href={`mailto:${EMAIL}`}
          className="link-draw mt-12 inline-block max-w-full break-words font-display text-[clamp(1.75rem,6vw,5rem)] leading-[1.1] tracking-tight [overflow-wrap:anywhere] md:mt-16"
        >
          {EMAIL}
          <span className="sr-only"> (send an email)</span>
        </a>

        <div className="mt-12 grid grid-cols-1 gap-12 md:mt-16 lg:grid-cols-12 lg:gap-x-8">
          <div data-reveal className="lg:col-span-5">
            <Magnetic>
              <CopyEmailButton
                email={EMAIL}
                className="min-h-14 rounded-full bg-[hsl(0_10%_10%)] px-8 py-3 text-[1.1875rem] font-bold text-[hsl(0_33%_92%)] transition-colors hover:bg-[hsl(0_10%_20%)]"
                statusClassName="text-xl font-bold"
              />
            </Magnetic>
          </div>

          <dl data-reveal-group className="space-y-6 text-2xl lg:col-span-6 lg:col-start-7">
            <div>
              <dt className="font-display text-3xl">Phone</dt>
              <dd>
                <a href={PHONE.href} className="link-draw inline-flex min-h-11 items-center">
                  {PHONE.display}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-display text-3xl">Location</dt>
              <dd>{LOCATION}</dd>
            </div>
            {EXTERNAL.map((l) => (
              <div key={l.label}>
                <dt className="font-display text-3xl">{l.label}</dt>
                <dd>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-draw inline-block max-w-full py-2 [overflow-wrap:anywhere]"
                  >
                    {l.text}
                    <ArrowUpRight className="ml-1 inline h-5 w-5 align-[-0.15em]" aria-hidden="true" />
                    <span className="sr-only">
                      {" "}
                      ({l.label}, opens in a new tab)
                    </span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
