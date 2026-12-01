import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";

// Source: the 7 certifications already on the site, checked 2026-12-01 against the certificate images
// in public/assets/certifications (AUDIT.md §9, row 9 and C5). Wording follows the certificate;
// dates are the printed issue dates, shown in one format. No expiry dates are printed on any of them.
// Items 1 and 7 have no image: their text is kept as on the site (see HANDOFF.md).
type Cert = { title: string; issuer: string; date: string; lang?: string; link?: { href: string; label: string } };

const certifications: Cert[] = [
  {
    title: "Career Essentials in Generative AI",
    issuer: "Microsoft & LinkedIn",
    date: "2024",
    link: {
      href: "https://www.linkedin.com/learning/certificates/0afad67766444e6c2bac4f9accd460b9400b1506f91adf4a0497daf32a9d8f18",
      label: "View on LinkedIn Learning",
    },
  },
  {
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG Python Institute",
    date: "28 Sep 2025",
    link: { href: "/assets/certifications/python-essentials1-certif.jpeg", label: "View certificate" },
  },
  {
    title: "Python Essentials 2",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG Python Institute",
    date: "1 Oct 2025",
    link: { href: "/assets/certifications/python-essentials2-certif.jpeg", label: "View certificate" },
  },
  {
    title: "JavaScript Essentials 2",
    issuer: "Cisco Networking Academy, in collaboration with OpenEDG JavaScript Institute",
    date: "5 Oct 2025",
    link: { href: "/assets/certifications/javascript-essentials2-certif.jpeg", label: "View certificate" },
  },
  {
    title: "Attestation de participation · Bal des Projets, 10ème édition",
    issuer: "ESPRIT",
    date: "28 Jul 2023",
    lang: "fr",
    link: { href: "/assets/certifications/Certificate-of-bal-CDIO-2023.jpeg", label: "View certificate" },
  },
  {
    title: "Attestation de participation · Bal des Projets, 11ème édition",
    issuer: "ESPRIT",
    date: "12 Jun 2024",
    lang: "fr",
    link: { href: "/assets/certifications/Certificate-of-bal-CDIO-2024.jpeg", label: "View certificate" },
  },
  {
    title: "2nd Place - Best Video Game Design",
    issuer: "Competition 2023",
    date: "2023",
  },
];

export function Certifications() {
  const root = useRef<HTMLElement>(null);
  useReveal(root); // light stagger via [data-reveal-group]; static under reduced motion

  return (
    <section ref={root} id="certifications" aria-labelledby="certifications-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="certifications-title">Certifications</SectionHeading>

        <ul data-reveal-group aria-labelledby="certifications-title" className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {certifications.map((c) => (
            <li key={c.title} className="work-card relative flex flex-col rounded-lg border border-foreground/10 bg-background p-5 md:p-6">
              <p className="text-sm font-semibold text-primary-text">{c.date}</p>
              <h3 lang={c.lang} className="mt-1 text-lg font-semibold leading-snug text-foreground">
                {c.title}
              </h3>
              <p className="mt-1 text-base text-foreground/80">{c.issuer}</p>
              {c.link && (
                <a
                  href={c.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw mt-auto inline-flex min-h-11 w-fit items-center gap-1 pt-3 text-sm font-semibold text-primary-text"
                >
                  {c.link.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">
                    {" "}
                    for {c.title} (opens in a new tab)
                  </span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
