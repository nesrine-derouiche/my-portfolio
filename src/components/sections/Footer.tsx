import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGsap } from "@/hooks/useGsap";
import { REACH_EM, easeToward, waveScale } from "@/lib/name-wave";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { scrollToTarget, jumpToSection, SECTION_LINKS } from "@/lib/scroll";

// Source: CV header only (AUDIT.md §9). Same accessible names as the Contact section.
const NAME = "Nesrine Derouiche";
const NAME_WORDS = NAME.split(" ");
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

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

  // Name wave: each letter scales with the pointer's distance from its centre (closest 1.12, falling
  // off smoothly), eased per frame, and returns to rest when the pointer leaves the footer.
  // Transform only; layout is read in event handlers, never in the frame loop.
  useGsap(
    ({ motion }) => {
      const el = footer.current;
      const nameEl = name.current;
      // Fine hovering pointer and motion only. Touch, reduced motion and no JS keep the plain name.
      if (!el || !nameEl || !motion || !window.matchMedia(FINE_POINTER).matches) return;
      el.dataset.nameFx = "on";
      const letters = gsap.utils.toArray<HTMLElement>("[data-letter]", nameEl);
      const scale = letters.map(() => 1);
      const target = letters.map(() => 1);
      let cx: number[] = [];
      let cy: number[] = [];
      let reach = 1;
      const measure = () => {
        cx = letters.map((l) => l.offsetLeft + l.offsetWidth / 2);
        cy = letters.map((l) => l.offsetTop + l.offsetHeight / 2);
        reach = parseFloat(getComputedStyle(nameEl).fontSize) * REACH_EM;
      };
      let pointer: { x: number; y: number } | null = null; // client coordinates while in the footer
      const aim = () => {
        if (!pointer) return target.fill(1);
        const r = nameEl.getBoundingClientRect();
        const x = pointer.x - r.left;
        const y = pointer.y - r.top;
        letters.forEach((_, i) => (target[i] = waveScale(Math.hypot(x - cx[i], y - cy[i]), reach)));
      };
      let running = false;
      let onScreen = false;
      const write = (i: number) => (letters[i].style.transform = scale[i] === 1 ? "" : `scale(${scale[i].toFixed(4)})`);
      const tick = (_t: number, deltaMs: number) => {
        const dt = Math.min(deltaMs, 50) / 1000;
        let busy = false;
        for (let i = 0; i < letters.length; i++) {
          if (scale[i] === target[i]) continue;
          scale[i] = easeToward(scale[i], target[i], dt);
          write(i);
          busy = true;
        }
        if (!busy) stop(); // everything at rest: no work until the pointer moves again
      };
      const start = () => {
        if (running || !onScreen) return;
        running = true;
        gsap.ticker.add(tick);
      };
      const stop = () => {
        running = false;
        gsap.ticker.remove(tick);
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        pointer = { x: e.clientX, y: e.clientY };
        aim();
        start();
      };
      const onLeave = () => {
        pointer = null;
        aim();
        start();
      };
      const onScroll = () => {
        if (!pointer) return;
        aim(); // the name moved under a still pointer
        start();
      };
      measure();
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          onScreen = self.isActive;
          if (onScreen) return;
          // off screen: no loop; letters back to rest at once
          stop();
          pointer = null;
          target.fill(1);
          scale.fill(1);
          letters.forEach((_, i) => write(i));
        },
      });
      onScreen = st.isActive;
      ScrollTrigger.addEventListener("refresh", measure);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        stop();
        st.kill();
        ScrollTrigger.removeEventListener("refresh", measure);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("scroll", onScroll);
        letters.forEach((l) => (l.style.transform = ""));
        delete el.dataset.nameFx;
      };
    },
    footer,
  );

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
