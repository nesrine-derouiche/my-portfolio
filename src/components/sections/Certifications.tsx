import { useRef, useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Award, ArrowUpRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";

const certifications = [
  {
    id: 1,
    title: "Career Essentials in Generative AI",
    issuer: "Microsoft & LinkedIn",
    year: "2024",
    category: "AI",
    link: "https://www.linkedin.com/learning/certificates/0afad67766444e6c2bac4f9accd460b9400b1506f91adf4a0497daf32a9d8f18",
  },
  {
    id: 2,
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy",
    year: "2025",
    category: "Programming",
    image: "/assets/certifications/python-essentials1-certif.jpeg",
  },
  {
    id: 3,
    title: "Python Essentials 2",
    issuer: "Cisco Networking Academy",
    year: "2025",
    category: "Programming",
    image: "/assets/certifications/python-essentials2-certif.jpeg",
  },
  {
    id: 4,
    title: "JavaScript Essentials 2",
    issuer: "Cisco Networking Academy",
    year: "2025",
    category: "Programming",
    image: "/assets/certifications/javascript-essentials2-certif.jpeg",
  },
  {
    id: 5,
    title: "Certificate of bal CDIO 2023",
    issuer: "CDIO Initiative",
    year: "2023",
    category: "Achievement",
    image: "/assets/certifications/Certificate-of-bal-CDIO-2023.jpeg",
  },
  {
    id: 6,
    title: "Certificate of bal CDIO 2024",
    issuer: "CDIO Initiative",
    year: "2024",
    category: "Achievement",
    image: "/assets/certifications/Certificate-of-bal-CDIO-2024.jpeg",
  },
  {
    id: 7,
    title: "2nd Place - Best Video Game Design",
    issuer: "Competition 2023",
    year: "2023",
    category: "Award",
    highlight: true,
  },
];

export function Certifications() {
  const root = useRef<HTMLElement>(null);
  const [selectedCert, setSelectedCert] = useState<(typeof certifications)[0] | null>(null);
  const [imageErrors, setImageErrors] = useState<Set<number>>(new Set());
  useReveal(root);

  const handleImageError = (certId: number) => {
    setImageErrors((prev) => new Set(prev).add(certId));
  };

  const featured = certifications.find((c) => c.highlight);
  const others = certifications.filter((c) => !c.highlight);

  const renderMedia = (cert: (typeof certifications)[0]) =>
    cert.image && !imageErrors.has(cert.id) ? (
      <img
        src={cert.image}
        alt={cert.title}
        width={800}
        height={600}
        loading="lazy"
        onError={() => handleImageError(cert.id)}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground">
        <Award className="h-14 w-14 stroke-[1]" aria-hidden="true" />
      </div>
    );

  return (
    <section ref={root} id="certifications" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading>Certifications &amp; Awards</SectionHeading>

        {featured && (
          <div data-reveal className="mb-16 bg-foreground p-8 text-background md:mb-24 md:p-16">
            <p className="text-lg">{featured.issuer} · {featured.year}</p>
            <p className="mt-4 max-w-4xl text-display-md font-display">{featured.title}</p>
          </div>
        )}

        <ul data-reveal-group className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((cert) => {
            const hasImage = cert.image && !imageErrors.has(cert.id);
            const inner = (
              <>
                <div className="aspect-[4/3] overflow-hidden bg-muted">{renderMedia(cert)}</div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">{cert.title}</h3>
                    <p className="mt-1 text-foreground">{cert.issuer}</p>
                    <p className="text-foreground/80">
                      {cert.category} · {cert.year}
                    </p>
                  </div>
                  {cert.link && (
                    <ArrowUpRight
                      className="mt-1 h-6 w-6 flex-shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </>
            );
            return (
              <li key={cert.id}>
                {cert.link ? (
                  <a
                    href={cert.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${cert.title} (opens certificate)`}
                    className="group block text-left"
                  >
                    {inner}
                  </a>
                ) : hasImage ? (
                  <button
                    type="button"
                    onClick={() => setSelectedCert(cert)}
                    aria-label={`View certificate: ${cert.title}`}
                    className="group block w-full text-left"
                  >
                    {inner}
                  </button>
                ) : (
                  <div className="group">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Image Preview Dialog */}
        <Dialog open={!!selectedCert} onOpenChange={() => setSelectedCert(null)}>
          <DialogContent className="w-[95vw] max-w-4xl overflow-hidden border-none bg-background p-0">
            <DialogClose className="absolute right-4 top-4 z-50 rounded-full bg-foreground p-2 text-background transition-opacity hover:opacity-80">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </DialogClose>
            {selectedCert?.image && (
              <div>
                <img
                  src={selectedCert.image}
                  alt={selectedCert.title}
                  className="h-auto max-h-[80vh] w-full object-contain"
                />
                <div className="p-6">
                  <h3 className="font-display text-2xl">{selectedCert.title}</h3>
                  <p className="text-foreground">
                    {selectedCert.issuer} • {selectedCert.year}
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}
