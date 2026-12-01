import { useEffect, useRef, useState } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget } from "@/lib/scroll";
import { useTheme } from "@/components/ThemeProvider";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, ScrollSmoother } from "@/lib/gsap";
import { magnetic } from "@/lib/motion";
import nesrineLogo from "/assets/nesrine-logo.png";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#certifications", label: "Certifications" },
  { href: "#contact", label: "Contact" },
];

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState("");
  const { theme, setTheme } = useTheme();
  const header = useRef<HTMLElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const motionOk = useRef(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Active-section tracking, full-screen menu timeline, magnetic links
  useGsap(({ motion, desktop }) => {
    motionOk.current = motion;
    const triggers = navLinks.map(({ href }) => {
      const section = document.querySelector(href);
      if (!section) return null;
      return ScrollTrigger.create({
        trigger: section,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => self.isActive && setActive(href),
      });
    });
    // Back at the hero: clear the indicator
    const hero = document.querySelector("main section");
    if (hero) {
      triggers.push(
        ScrollTrigger.create({ trigger: hero, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setActive("") }),
      );
    }

    const ov = overlay.current;
    if (ov && motion) {
      gsap.set(ov, { autoAlpha: 0 });
      menuTl.current = gsap
        .timeline({ paused: true, defaults: { ease: "power4.out" } })
        .to(ov, { autoAlpha: 1, duration: 0.01 })
        .fromTo(ov, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" }, 0)
        .from(ov.querySelectorAll("[data-menu-line]"), { yPercent: 110, stagger: 0.06, duration: 0.8 }, 0.25)
        .reverse(0);
    }

    const cleanups: Array<() => void> = [];
    if (desktop) header.current?.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((m) => cleanups.push(magnetic(m, 0.25)));

    return () => {
      triggers.forEach((t) => t?.kill());
      menuTl.current?.kill();
      menuTl.current = null;
      cleanups.forEach((c) => c());
    };
  }, header);

  // Menu starts inert (set imperatively: React 18 types lack `inert`)
  useEffect(() => overlay.current?.setAttribute("inert", ""), []);

  // Open / close the full-screen menu
  useEffect(() => {
    const ov = overlay.current;
    if (!ov) return;
    if (isOpen) ov.removeAttribute("inert");
    else ov.setAttribute("inert", "");
    ScrollSmoother.get()?.paused(isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";

    if (motionOk.current && menuTl.current) {
      if (isOpen) menuTl.current.timeScale(1).play();
      else menuTl.current.timeScale(1.4).reverse();
    } else {
      gsap.set(ov, { autoAlpha: isOpen ? 1 : 0, clipPath: "none" });
    }

    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const handleNavClick = (href: string) => {
    const wasOpen = isOpen;
    setIsOpen(false);
    // let the menu lock release before scrolling
    window.setTimeout(() => scrollToTarget(href), wasOpen ? 60 : 0);
  };

  const themeButton = (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );

  return (
    <>
      <header
        ref={header}
        className={`fixed left-0 right-0 top-0 z-[70] transition-colors duration-300 ${isScrolled ? "bg-background" : "bg-transparent"}`}
      >
        <nav className="container mx-auto flex items-center justify-between py-4" aria-label="Primary">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
              scrollToTarget(0);
            }}
            className="relative z-[70] flex items-center gap-2"
            aria-label="Nesrine Derouiche — back to top"
          >
            <img
              src={nesrineLogo}
              alt="ND Logo"
              className={`h-10 w-auto object-contain transition-[filter] duration-300 ${isOpen ? "brightness-0 invert" : ""}`}
            />
          </a>

          {/* Desktop */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-magnetic
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                aria-current={active === link.href ? "true" : undefined}
                className={`relative font-medium transition-colors duration-200 hover:text-primary ${
                  active === link.href ? "text-primary" : "text-foreground/80"
                }`}
              >
                {link.label}
                <span
                  className={`absolute -bottom-1.5 left-0 h-0.5 w-full origin-left bg-primary transition-transform duration-300 ${
                    active === link.href ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            ))}
            {themeButton}
          </div>

          {/* Mobile */}
          <div className="relative z-[70] flex items-center gap-1 md:hidden">
            {themeButton}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen((o) => !o)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </nav>
      </header>

      {/* Full-screen mobile menu */}
      <div
        id="mobile-menu"
        ref={overlay}
        className="invisible fixed inset-0 z-[60] flex flex-col justify-center bg-primary px-6 text-primary-foreground md:hidden"
      >
        <ul className="space-y-1">
          {navLinks.map((link) => (
            <li key={link.href} className="overflow-hidden">
              <a
                data-menu-line
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="block py-1 font-display text-5xl leading-[1.15] tracking-tight"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
