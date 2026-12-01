import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget } from "@/lib/scroll";
import { useTheme } from "@/components/ThemeProvider";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, ScrollSmoother, EASE, DUR, MEDIA } from "@/lib/gsap";
import { magnetic } from "@/lib/motion";
import nesrineLogo from "/assets/nesrine-logo.png";

// Approved section order (AUDIT.md §9). Only sections present on the page are linked.
const ALL_LINKS = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#education", label: "Education" },
  { href: "#languages", label: "Languages" },
  { href: "#contact", label: "Contact" },
];
const SCROLLED_AT = 40;

export function Navigation() {
  const [links, setLinks] = useState(ALL_LINKS);
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState("");
  const { theme, setTheme } = useTheme();
  const header = useRef<HTMLElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const motionOk = useRef(false);
  const openRef = useRef(false);

  // Drop links whose section is not on the page (before first paint).
  useLayoutEffect(() => {
    setLinks(ALL_LINKS.filter(({ href }) => document.querySelector(href)));
  }, []);

  // Scroll state, hide-on-down / show-on-up, active-section tracking, menu timeline, magnetic links.
  useGsap(
    ({ motion, desktop }) => {
      motionOk.current = motion;
      const el = header.current;
      if (!el) return;

      const show = (visible: boolean) =>
        gsap.to(el, { yPercent: visible ? 0 : -100, duration: motion ? DUR.base : 0, ease: EASE.out, overwrite: true });
      // Raw window scroll (not the smoothed position) so the header answers the user's intent at once.
      let last = window.scrollY;
      let shown = true;
      const onScroll = () => {
        const y = window.scrollY;
        const dy = y - last;
        if (Math.abs(dy) < 4) return;
        last = y;
        setIsScrolled(y > SCROLLED_AT);
        // Stay visible near the top, while the menu is open, or while keyboard focus is in the header.
        const next = y < 120 || openRef.current || el.matches(":focus-within") || dy < 0;
        if (next !== shown) {
          shown = next;
          show(next);
        }
      };
      const onFocusIn = () => {
        shown = true;
        show(true);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      el.addEventListener("focusin", onFocusIn);

      // Resolve against document: selector strings would be scoped to the header by the gsap context.
      const triggers = links.map(({ href }) =>
        ScrollTrigger.create({
          trigger: document.querySelector(href),
          start: "top 50%",
          end: "bottom 50%",
          onToggle: (self) => self.isActive && setActive(href),
        }),
      );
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
          .fromTo(ov, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: EASE.inOut }, 0)
          .from(ov.querySelectorAll("[data-menu-line]"), { yPercent: 110, stagger: 0.06, duration: 0.8 }, 0.25)
          .reverse(0);
      }

      const cleanups: Array<() => void> = [];
      if (desktop) el.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((m) => cleanups.push(magnetic(m, 0.25)));

      return () => {
        window.removeEventListener("scroll", onScroll);
        el.removeEventListener("focusin", onFocusIn);
        triggers.forEach((t) => t.kill());
        menuTl.current?.kill();
        menuTl.current = null;
        cleanups.forEach((c) => c());
        gsap.set(el, { clearProps: "transform" });
      };
    },
    header,
    [links],
  );

  // Active indicator: one bar that slides (transform only) to the active link.
  useEffect(() => {
    const bar = indicator.current;
    const box = pill.current;
    if (!bar || !box) return;
    const link = active ? box.querySelector<HTMLElement>(`[data-nav="${active}"]`) : null;
    const instant = !window.matchMedia(MEDIA.motion).matches;
    if (!link) {
      gsap.to(bar, { opacity: 0, duration: instant ? 0 : DUR.micro });
      return;
    }
    gsap.to(bar, {
      x: link.offsetLeft,
      scaleX: link.offsetWidth / 100,
      opacity: 1,
      duration: instant ? 0 : DUR.base,
      ease: EASE.out,
    });
  }, [active, links]);

  // Menu starts inert (set imperatively: React 18 types lack `inert`)
  useEffect(() => overlay.current?.setAttribute("inert", ""), []);

  // Open / close the full-screen menu: inert page, focus trap, focus return.
  useEffect(() => {
    const ov = overlay.current;
    if (!ov) return;
    openRef.current = isOpen;
    ov.toggleAttribute("inert", !isOpen);
    document.getElementById("smooth-wrapper")?.toggleAttribute("inert", isOpen);
    ScrollSmoother.get()?.paused(isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) gsap.set(header.current, { yPercent: 0 });

    if (motionOk.current && menuTl.current) {
      if (isOpen) menuTl.current.timeScale(1).play();
      else menuTl.current.timeScale(1.4).reverse();
    } else {
      gsap.set(ov, { autoAlpha: isOpen ? 1 : 0, clipPath: "none" });
    }

    if (!isOpen) return;
    const items = () => [toggle.current, ...ov.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
    // The menu is still visibility:hidden on this frame; make it focusable before moving focus in.
    gsap.set(ov, { visibility: "visible" });
    items()[1]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i === list.length - 1 ? 0 : i + 1;
      e.preventDefault();
      list[next].focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  /** Scroll to a section and move keyboard focus there (menu links: after the menu closes). */
  const goTo = (href: string) => {
    const wasOpen = isOpen;
    setIsOpen(false);
    window.setTimeout(() => {
      scrollToTarget(href);
      // Move focus only once the section is visibly in view: focusing an off-screen element makes
      // ScrollSmoother jump and desync. (Native scroll settles instantly; the smoothed view lags.)
      const section = document.querySelector<HTMLElement>(href);
      if (!section) return;
      const started = performance.now();
      const waitInView = () => {
        const top = section.getBoundingClientRect().top;
        if ((top > -2 && top < window.innerHeight / 2) || performance.now() - started > 3000) {
          gsap.ticker.remove(waitInView);
          section.tabIndex = -1;
          section.focus({ preventScroll: true });
        }
      };
      gsap.ticker.add(waitInView);
    }, wasOpen ? 60 : 0);
  };

  const themeButton = (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme" className="rounded-full">
      {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );

  return (
    <>
      <header
        ref={header}
        className={`fixed left-0 right-0 top-0 z-[70] border-b transition-[background-color,border-color] duration-300 ${
          isScrolled && !isOpen
            ? "border-foreground/10 bg-background/75 backdrop-blur-md"
            : "border-transparent bg-transparent"
        }`}
      >
        <nav className="container mx-auto flex items-center justify-between py-3" aria-label="Primary">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setIsOpen(false);
              scrollToTarget(0);
            }}
            className="relative z-[70] flex items-center gap-2"
            aria-label="Nesrine Derouiche, back to top"
          >
            <img
              src={nesrineLogo}
              alt=""
              className={`h-10 w-auto object-contain transition-[filter] duration-300 ${isOpen ? "brightness-0 invert" : ""}`}
            />
          </a>

          {/* Desktop: links sit in a solid pill so they stay readable over the coral hero panel */}
          <div className="hidden items-center gap-1 rounded-full border border-foreground/10 bg-background py-1 pl-4 pr-1 lg:flex">
            <div ref={pill} className="relative flex items-center gap-6 pr-3">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  data-nav={link.href}
                  data-magnetic
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(link.href);
                  }}
                  aria-current={active === link.href ? "true" : undefined}
                  className={`py-2 text-[0.9375rem] font-medium transition-colors duration-150 hover:text-primary-text ${
                    active === link.href ? "text-primary-text" : "text-foreground"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <span
                ref={indicator}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-0 h-0.5 w-[100px] origin-left bg-primary-text opacity-0"
              />
            </div>
            {themeButton}
          </div>

          {/* Mobile / tablet */}
          <div className="relative z-[70] flex items-center gap-1 lg:hidden">
            {themeButton}
            <Button
              ref={toggle}
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen((o) => !o)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              className="h-11 w-11"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </nav>
      </header>

      {/* Full-screen menu (white display type on coral = large text, AA 3:1) */}
      <div
        id="mobile-menu"
        ref={overlay}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="invisible fixed inset-0 z-[60] flex flex-col justify-center bg-primary px-6 text-primary-foreground lg:hidden"
      >
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.href} className="overflow-hidden">
              <a
                data-menu-line
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(link.href);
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
