import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollTrigger } from "@/lib/gsap";
import { ArrowUp, Mail, Linkedin, Github, Facebook, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget } from "@/lib/scroll";

const socialLinks = [
  { icon: Linkedin, href: "https://linkedin.com/in/nesrine-derouiche", label: "LinkedIn" },
  { icon: Github, href: "https://github.com/nesrine77", label: "GitHub" },
  { icon: Facebook, href: "https://facebook.com/derouiche.nesrine", label: "Facebook" },
  { icon: Instagram, href: "https://instagram.com/derouiche.nesrine", label: "Instagram" },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const footer = useRef<HTMLElement>(null);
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
        {/* The name returns at full width */}
        <p className="font-display text-[clamp(2.5rem,11vw,10rem)] leading-[1.05] tracking-tight">Nesrine Derouiche</p>

        <div className="mt-16 flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <a
            href="mailto:nesrine.derouiche15@gmail.com"
            className="flex items-center gap-2 py-3 text-lg transition-opacity hover:opacity-70"
          >
            <Mail className="h-5 w-5" />
            nesrine.derouiche15@gmail.com
          </a>

          <div className="flex items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-background/10 p-3 transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
                aria-label={social.label}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>

        <p className="mt-16 text-sm opacity-80">© {currentYear} Nesrine Derouiche. All rights reserved.</p>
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
