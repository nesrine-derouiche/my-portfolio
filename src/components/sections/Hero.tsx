import { useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, Mail, Linkedin, Github, Facebook, Instagram } from "lucide-react";
import { scrollToTarget } from "@/lib/scroll";
import { Button } from "@/components/ui/button";
import { PhoneObject } from "@/components/PhoneObject";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { revealLines, magnetic } from "@/lib/motion";
import nesrineLogo from "/assets/nesrine-logo.png";

const socialLinks = [
  { icon: Linkedin, href: "https://linkedin.com/in/nesrine-derouiche", label: "LinkedIn" },
  { icon: Github, href: "https://github.com/nesrine77", label: "GitHub" },
  { icon: Facebook, href: "https://facebook.com/derouiche.nesrine", label: "Facebook" },
  { icon: Instagram, href: "https://instagram.com/derouiche.nesrine", label: "Instagram" },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const loader = document.querySelector<HTMLElement>("[data-loader]");

    if (!motion) {
      loader?.remove();
      return;
    }

    // --- Entry sequence: loader wipes up (~1.2s), then the hero assembles ---
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (loader) {
      intro
        .fromTo(loader.querySelector("img"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.45 })
        .to(loader, { yPercent: -100, duration: 0.75, ease: "power4.inOut", delay: 0.2 })
        .set(loader, { display: "none" });
    }
    const heroStart = loader ? "-=0.35" : 0;
    revealLines(q("[data-hero-title]")[0], { trigger: false, delay: loader ? 1.0 : 0.1 });
    intro
      .from(q("[data-hero-in]"), { y: 24, autoAlpha: 0, stagger: 0.09, duration: 0.8 }, heroStart)
      .from(q("[data-hero-panel]"), { yPercent: 6, autoAlpha: 0, duration: 1, ease: "power4.out" }, heroStart)
      .from(
        q("[data-phone-tilt]"),
        { rotationY: -40, rotationX: 12, y: 80, autoAlpha: 0, duration: 1.3, ease: "power4.out" },
        heroStart,
      );

    // --- Scroll: the phone turns as the hero leaves (all devices, cheap transform) ---
    gsap.to(q("[data-phone-body]"), {
      rotationY: desktop ? 28 : 14,
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
    });

    const cleanups: Array<() => void> = [];

    if (desktop) {
      // --- Pointer-responsive tilt + depth parallax on floating chips ---
      const tiltEl = q("[data-phone-tilt]")[0];
      const rx = gsap.quickTo(tiltEl, "rotationX", { duration: 0.9, ease: "power3.out" });
      const ry = gsap.quickTo(tiltEl, "rotationY", { duration: 0.9, ease: "power3.out" });
      const floats = q("[data-phone-float]").map((f, i) => ({
        x: gsap.quickTo(f, "x", { duration: 1.1, ease: "power3.out" }),
        y: gsap.quickTo(f, "y", { duration: 1.1, ease: "power3.out" }),
        depth: 18 + i * 10,
      }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        ry(nx * 24);
        rx(-ny * 16);
        floats.forEach((f) => {
          f.x(nx * f.depth);
          f.y(ny * f.depth);
        });
      };
      el.addEventListener("pointermove", onMove);
      cleanups.push(() => el.removeEventListener("pointermove", onMove));

      q("[data-magnetic]").forEach((m) => cleanups.push(magnetic(m as HTMLElement, 0.3)));
    }

    return () => cleanups.forEach((c) => c());
  }, root);

  return (
    <>
      {/* Page-entry loader (removed by the intro timeline; reduced-motion removes it immediately) */}
      {createPortal(
      <div
        data-loader
        className="fixed inset-0 z-[200] flex items-center justify-center bg-primary"
        aria-hidden="true"
      >
        <img src={nesrineLogo} alt="" className="h-20 w-20 object-contain opacity-0" />
      </div>,
        document.body,
      )}

      <section ref={root} className="relative flex min-h-screen flex-col overflow-hidden lg:flex-row lg:items-stretch">
        {/* Coral field holding the phone */}
        <div
          data-hero-panel
          className="order-2 flex items-center justify-center bg-primary py-20 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[42%] lg:py-0"
        >
          <PhoneObject ref={phone} />
        </div>

        {/* Type */}
        <div className="order-1 flex flex-col justify-center px-4 pb-16 pt-32 md:px-8 lg:w-[58%] lg:pb-20 lg:pr-12">
          <h1 data-hero-title className="text-display-xl font-display">
            Nesrine
            <br />
            Derouiche
          </h1>
          <p data-hero-in className="mt-8 max-w-2xl text-lg text-foreground md:text-xl">
            Software &amp; Mobile Engineering Student | Full-Stack Developer
            <br />
            <span className="font-medium text-primary">Swift, Kotlin, Flutter, Node.js</span>
          </p>

          <div data-hero-in className="mt-8 flex flex-col gap-4 sm:flex-row">
            <span data-magnetic className="inline-block">
              <Button size="lg" onClick={() => scrollToTarget("#projects")} className="w-full font-semibold sm:w-auto">
                View Projects
              </Button>
            </span>
            <span data-magnetic className="inline-block">
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollToTarget("#contact")}
                className="w-full font-semibold sm:w-auto"
              >
                Contact Me
              </Button>
            </span>
          </div>

          <div data-hero-in className="mt-10 flex flex-wrap items-center gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-muted p-3 transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
                aria-label={social.label}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
            <a
              href="mailto:nesrine.derouiche15@gmail.com"
              className="flex items-center gap-2 rounded-full bg-muted px-4 py-3 transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
            >
              <Mail className="h-4 w-4" />
              <span className="hidden text-sm font-medium sm:inline">Email Me</span>
              <span className="sr-only sm:hidden">Email Me</span>
            </a>
          </div>
        </div>

        <button
          onClick={() => scrollToTarget("#about")}
          className="absolute bottom-6 left-4 hidden rounded-full bg-muted/60 p-3 transition-colors hover:bg-muted md:left-8 lg:block"
          aria-label="Scroll to about section"
        >
          <ArrowDown className="h-5 w-5 text-foreground" />
        </button>
      </section>
    </>
  );
}
