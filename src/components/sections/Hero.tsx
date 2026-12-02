import { Fragment, useRef } from "react";
import { ArrowDown, ArrowUpRight, Mail, Github } from "lucide-react";
import { scrollToTarget } from "@/lib/scroll";
import { Button } from "@/components/ui/button";
import { PhoneObject } from "@/components/PhoneObject";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, EASE } from "@/lib/gsap";
import { onIntroDone, wasIntroSkipped } from "@/lib/intro";
import { magnetic } from "@/lib/motion";
import {
  CURSOR_MEDIA,
  FADE,
  REVEAL,
  HERO_ASSEMBLY_ENABLED,
  assemblyPlayed,
  createAssembly,
  driveByScroll,
  fadePieces,
  type Assembly,
  type Drive,
} from "@/lib/hero-assembly";

// Source: CV header (AUDIT.md §9, row 1)
const LINKEDIN = "https://www.linkedin.com/in/nesrine-derouiche/";
const GITHUB = "https://github.com/nesrine-derouiche";
const EMAIL = "nesrine.derouiche15@gmail.com";
const IDENTITY = "AI & Software Engineer";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!el || !motion) return;
    const q = gsap.utils.selector(el);
    const cleanups: Array<() => void> = [];
    const assemblyOn = HERO_ASSEMBLY_ENABLED && window.matchMedia(CURSOR_MEDIA).matches;
    // Pointer tilt and tag parallax run only while the pieces are home (progress 1); they ease back
    // to rest as soon as a scroll starts taking the hero apart.
    let settled = !assemblyOn;
    let unsettle = () => {};
    const onProgress = (p: number) => {
      const s = p >= 1;
      if (s === settled) return;
      settled = s;
      if (!s) unsettle();
    };

    if (assemblyOn) {
      // --- Entry (desktop): demo cursors assemble the hero, then the scroll scrubs the same timeline ---
      // The text stays painted from first render (transform only), so LCP is unaffected.
      const panel = gsap.timeline({ paused: true }).from(q("[data-hero-panel]"), { autoAlpha: 0, duration: 1, ease: EASE.out });
      let assembly: Assembly | null = null;
      let cancelled = false;
      cleanups.push(
        onIntroDone(() => {
          panel.play();
          // A microtask (still before the next paint): the hand-off runs inside the intro's GSAP
          // callback, and tweens created there would belong to the intro and be reverted with it.
          queueMicrotask(() => {
            if (cancelled) return;
            // A skipped intro skips the load play too: the scroll scrub alone, from the final layout.
            assembly = createAssembly(el, {
              play: !assemblyPlayed() && !wasIntroSkipped(),
              onRender: onProgress,
            });
            if (!assembly) settled = true;
          });
        }),
        () => {
          cancelled = true;
          assembly?.destroy();
        },
      );
    } else {
      // --- Entry (mobile, touch, or assembly off): each piece fades and rises 12px, no hover needed ---
      // With the intro, the text is painted fully composed under its curtain (keeps mobile LCP early)
      // and only fades at the hand-off. Started in a microtask for the same reason as the assembly.
      // The same timeline then follows the scroll: it plays in reverse as the hero leaves.
      let drive: Drive | null = null;
      let fade: gsap.core.Timeline | null = null;
      let panel: gsap.core.Tween | null = null;
      let cancelled = false;
      cleanups.push(
        onIntroDone(() =>
          queueMicrotask(() => {
            if (cancelled) return;
            panel = gsap.from(q("[data-hero-panel]"), { yPercent: 6, autoAlpha: 0, duration: 1, ease: EASE.out });
            fade = gsap
              .timeline({ paused: true, defaults: { ease: EASE.out } })
              .from(fadePieces(el), { y: FADE.rise, opacity: 0, duration: FADE.duration, stagger: FADE.stagger }, 0)
              // The identity line's words rise from their masks in its place in the order (after the name).
              .from(q("[data-identity-word]"), { yPercent: REVEAL.from, duration: REVEAL.duration, stagger: REVEAL.stagger, ease: REVEAL.ease }, 3 * FADE.stagger);
            drive = driveByScroll(fade, el, { play: true });
          }),
        ),
        () => {
          cancelled = true;
          drive?.kill();
          fade?.revert();
          panel?.revert();
        },
      );
    }

    // --- Ambient grain on the coral field: runs only while the hero is on screen ---
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      toggleClass: { targets: q("[data-hero-panel]"), className: "is-live" },
    });

    // --- Scroll: the phone turns as the hero leaves (all devices, cheap transform) ---
    gsap.to(q("[data-phone-body]"), {
      rotationY: desktop ? 28 : 14,
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
    });

    if (desktop) {
      // --- Type tracks at ~0.6x page speed and fades; About slides over it ---
      // Only with the assembly off: with it on, the scroll takes the pieces apart instead.
      if (!assemblyOn) {
        gsap.to(q("[data-hero-type]"), {
          y: () => el.offsetHeight * 0.4,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
      }

      // --- Pointer-responsive tilt + depth parallax on floating chips (inner layer: the assembly owns the tag itself) ---
      const tiltEl = q("[data-phone-tilt]")[0];
      const rx = gsap.quickTo(tiltEl, "rotationX", { duration: 0.9, ease: "power3.out" });
      const ry = gsap.quickTo(tiltEl, "rotationY", { duration: 0.9, ease: "power3.out" });
      const floats = q("[data-float-inner]").map((f, i) => ({
        x: gsap.quickTo(f, "x", { duration: 1.1, ease: "power3.out" }),
        y: gsap.quickTo(f, "y", { duration: 1.1, ease: "power3.out" }),
        depth: 18 + i * 10,
      }));
      const aim = (nx: number, ny: number) => {
        ry(nx * 24);
        rx(-ny * 16);
        floats.forEach((f) => {
          f.x(nx * f.depth);
          f.y(ny * f.depth);
        });
      };
      unsettle = () => aim(0, 0);
      const onMove = (e: PointerEvent) => {
        if (!settled) return;
        aim(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
      };
      el.addEventListener("pointermove", onMove);
      cleanups.push(() => el.removeEventListener("pointermove", onMove));

      q("[data-magnetic]").forEach((m) => cleanups.push(magnetic(m as HTMLElement, 0.3)));
    }

    return () => cleanups.forEach((c) => c());
  }, root);

  return (
    <section ref={root} className="relative flex min-h-screen flex-col overflow-hidden lg:flex-row lg:items-stretch">
      {/* Coral field holding the phone */}
      <div
        data-hero-panel
        className="hero-grain relative order-2 flex items-center justify-center bg-primary py-20 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[42%] lg:py-0"
      >
        <PhoneObject ref={phone} />
      </div>

      {/* Type */}
      <div
        data-hero-type
        className="order-1 flex flex-col justify-center px-4 pb-16 pt-32 md:px-8 lg:w-[58%] lg:pb-20 lg:pr-12"
      >
        <a
          data-hero-badge
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget("#contact");
          }}
          className="mb-8 inline-flex min-h-11 w-fit items-center gap-3 rounded-full border border-foreground/15 px-4 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary"
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          Open to international relocation · Available January 2027
        </a>

        <h1 data-hero-title className="text-display-xl font-display">
          <span data-hero-line className="block">
            Nesrine
          </span>{" "}
          <span data-hero-line className="block">
            Derouiche
          </span>
        </h1>
        {/* Each word rises from its own mask. One accessible string; the split words are hidden from
            assistive tech. The fixed line-height keeps the box the same height whether or not it moves. */}
        <p data-hero-identity className="hero-identity mt-6 font-display text-display-md text-primary-text">
          <span className="sr-only">{IDENTITY}</span>
          <span aria-hidden="true">
            {IDENTITY.split(" ").map((w, i, all) => (
              <Fragment key={w}>
                <span className="identity-mask">
                  <span data-identity-word className="inline-block">
                    {w}
                  </span>
                </span>
                {i < all.length - 1 && " "}
              </Fragment>
            ))}
          </span>
        </p>
        <p data-hero-in className="mt-5 max-w-xl text-lg text-foreground md:text-xl">
          Final-year Computer Engineering student building full-stack web and mobile applications with AI-powered
          features.
        </p>

        <div data-hero-in className="mt-9 flex flex-col gap-4 sm:flex-row">
          {/* Labels are 19px bold: "large text" for WCAG, so the coral fill stays on-brand at AA */}
          <span data-magnetic className="inline-block">
            <Button
              size="lg"
              onClick={() => scrollToTarget("#projects")}
              className="h-12 w-full text-[1.1875rem] font-bold sm:w-auto"
            >
              View my work
            </Button>
          </span>
          <span data-magnetic className="inline-block">
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 w-full text-[1.1875rem] font-bold hover:bg-foreground hover:text-background sm:w-auto"
            >
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </Button>
          </span>
        </div>

        <div data-hero-in className="mt-8 flex flex-wrap items-center gap-3">
          <a
            href={GITHUB}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-muted p-3 transition-colors duration-300 hover:bg-foreground hover:text-background"
            aria-label="GitHub"
          >
            <Github className="h-5 w-5" />
          </a>
          <a
            href={`mailto:${EMAIL}`}
            className="flex min-h-11 items-center gap-2 rounded-full bg-muted px-4 py-3 transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span className="text-sm font-medium">{EMAIL}</span>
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
  );
}
