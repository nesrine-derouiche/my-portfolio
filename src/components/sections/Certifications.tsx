import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { useNearViewport } from "@/components/ProjectImage";
import { certifications, certSrcSet, type Certification } from "@/data/certifications";

// Entries, wording and dates: src/data/certifications.ts, checked against each certificate image
// (AUDIT-CERTS.md). Descriptions and their sources: HANDOFF.md.

const CARD_SIZES = "(min-width: 768px) 45vw, 92vw";

function CertCard({ c, load }: { c: Certification; load: boolean }) {
  return (
    <li className="cert-item">
      <div className="cert-card">
        <span className="cert-card__media">
          {c.image && load && (
            <picture>
              <source type="image/webp" srcSet={certSrcSet(c.image)} sizes={CARD_SIZES} />
              <img src={c.image.src} width={c.image.width} height={c.image.height} alt={c.image.alt} loading="lazy" decoding="async" />
            </picture>
          )}
        </span>
        <span className="cert-card__text">
          <span lang={c.lang} className="cert-card__title">
            {c.title}
          </span>
          <span className="cert-card__issuer">{c.issuer}</span>
          {c.date && (
            <time className="cert-card__date" dateTime={c.dateTime}>
              {c.date}
            </time>
          )}
        </span>
      </div>
      <p className="cert-card__desc">{c.description}</p>
      <CertLinks c={c} />
    </li>
  );
}

export function CertLinks({ c }: { c: Certification }) {
  return (
    <span className="cert-links">
      {c.image && (
        <a href={c.image.src} target="_blank" rel="noopener noreferrer" className="link-draw cert-link">
          View certificate
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">
            {": "}
            <span lang={c.lang}>{c.title}</span> (image, opens in a new tab)
          </span>
        </a>
      )}
      {c.link && (
        <a href={c.link.href} target="_blank" rel="noopener noreferrer" className="link-draw cert-link">
          {c.link.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </span>
  );
}

export function Certifications() {
  const root = useRef<HTMLElement>(null);
  const near = useNearViewport(root);
  useReveal(root);

  return (
    <section ref={root} id="certifications" aria-labelledby="certifications-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="certifications-title">Certifications</SectionHeading>
        <ul className="cert-list" aria-labelledby="certifications-title">
          {certifications.map((c) => (
            <CertCard key={c.id} c={c} load={near} />
          ))}
        </ul>
      </div>
    </section>
  );
}
