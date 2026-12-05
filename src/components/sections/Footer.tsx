import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollTrigger } from "@/lib/gsap";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget, jumpToSection, SECTION_LINKS } from "@/lib/scroll";

// Source: CV header only (AUDIT.md §9). Same accessible names as the Contact section.
const NAME = "Nesrine Derouiche";
const NAME_WORDS = NAME.split(" ");

const EXTERNAL = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nesrine-derouiche/" },
  { label: "GitHub", href: "https://github.com/nesrine-derouiche" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [links, setLinks] = useState(SECTION_LINKS);
  // Link only the sections present on the page (same rule as the header nav).
  useLayoutEffect(() => {
    setLinks(SECTION_LINKS.filter(({ href }) => document.querySelector(href)));
  }, []);
  const footer = useRef<HTMLElement>(null);
  const name = useRef<HTMLParagraphElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const [inFooter, setInFooter] = useState(false);
  const [scrollingUp, setScrollingUp] = useState(false);

  // Back-to-top shows only when it helps and cannot cover content: past the hero, and either
  // scrolling up (same signal that reveals the nav) or with the footer in view.
  useEffect(() => {
    const hero = ScrollTrigger.create({
      trigger: "main section",
      start: "bottom top",
      // enter/leaveBack (not isActive): at the very bottom scroll == end, which reads as inactive
      onEnter: () => setPastHero(true),
      onLeaveBack: () => setPastHero(false),
    });
    const foot = ScrollTrigger.create({
      trigger: footer.current,
      start: "top bottom",
      onEnter: () => setInFooter(true),
      onLeaveBack: () => setInFooter(false),
    });
    let last = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - last;
      if (Math.abs(dy) < 4) return;
      last = window.scrollY;
      setScrollingUp(dy < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      hero.kill();
      foot.kill();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  const showTop = pastHero && (scrollingUp || inFooter);

  return (
    <footer ref={footer} className="bg-foreground text-background">
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-32">
        {/* The name returns at full width. The plain text is what everyone reads (and all that shows
            without the effect); the per-letter layer is a visual copy only, aria-hidden. */}
        <p ref={name} className="footer-name font-display text-[clamp(2.5rem,11vw,10rem)] leading-[1.05] tracking-tight">
          <span className="footer-name__plain">{NAME}</span>
          <span className="footer-name__letters" aria-hidden="true">
            {NAME_WORDS.map((w, wi) => (
              <span key={wi}>
                <span className="footer-name__word">
                  {[...w].map((ch, ci) => (
                    <span key={ci} data-letter className="footer-name__letter">
                      {ch}
                    </span>
                  ))}
                </span>
                {wi < NAME_WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
        </p>

        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2">
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={(e) => {
                      e.preventDefault();
                      jumpToSection(l.href);
                    }}
                    className="link-draw inline-flex min-h-11 items-center text-lg"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex flex-wrap gap-x-6 gap-y-1 md:justify-end">
            {EXTERNAL.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw inline-flex min-h-11 items-center gap-1 text-lg"
                >
                  {l.label}
                  <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  <span className="sr-only"> ({l.label}, opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-16 text-sm text-background/80">© {currentYear} Nesrine Derouiche</p>
      </div>

      {/* Portalled: position:fixed inside the smooth-scroll content would not stay on screen */}
      {createPortal(
        <Button
          variant="outline"
          size="icon"
          onClick={() => scrollToTarget(0)}
          className={`fixed bottom-6 right-6 z-40 h-11 w-11 rounded-full bg-background transition-[opacity,visibility] duration-300 ${
            showTop ? "visible opacity-100" : "invisible opacity-0"
          }`}
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </Button>,
        document.body,
      )}
    </footer>
  );
}
