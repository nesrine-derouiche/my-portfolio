import { Fragment, useRef } from "react";
import { ArrowDown, Check, Copy, Github, Linkedin, Mail } from "lucide-react";
import { scrollToTarget } from "@/lib/scroll";
import { Button, buttonVariants } from "@/components/ui/button";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { cn } from "@/lib/utils";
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

// Sources: CV header and summary (AUDIT.md §9, row 1)
import { EMAIL, GITHUB, LINKEDIN } from "@/data/profile";
const IDENTITY = "I build for web, mobile and AI";

/** Phone screen entrance stagger (s): within the 60–90ms the brief allows. */
const PHONE_STAGGER = 0.075;

/** Social row buttons: the hero's outline button style, 44px tall, icon + visible label. */
const SOCIAL = cn(
  buttonVariants({ variant: "outline" }),
  "h-auto min-h-11 px-4 py-2 text-[0.9375rem] font-semibold hover:bg-foreground hover:text-background [&_svg]:size-[1.125rem]",
);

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

    // --- Phone screen entrance: the device settles, then top bar, status and tabs, then the open view's
    // content, 75ms apart, about 1.4s in all. Starts at the hand-off; on stacked layouts, when the
    // panel comes into view. Transform and opacity only; nothing under reduced motion. ---
    let screenIn: gsap.core.Timeline | null = null;
    let screenCancelled = false;
    cleanups.push(
      onIntroDone(() =>
        queueMicrotask(() => {
          if (screenCancelled) return;
          screenIn = gsap
            .timeline({
              defaults: { ease: EASE.out },
              scrollTrigger: { trigger: q("[data-hero-panel]")[0], start: "top 85%", once: true },
            })
            .from(q("[data-phone-settle]"), { y: 18, scale: 0.97, duration: 0.8 }, 0)
            .from(q("[data-phone-in]"), { y: 8, opacity: 0, duration: 0.45, stagger: PHONE_STAGGER }, 0.3)
            .from(
              q("[data-phone-panel]:not([hidden]) [data-phone-item], [data-phone-panel]:not([hidden]) [data-phone-chip]"),
              { y: 10, opacity: 0, duration: 0.4, stagger: PHONE_STAGGER },
              0.5,
            );
        }),
      ),
      () => {
        screenCancelled = true;
        screenIn?.scrollTrigger?.kill();
        screenIn?.revert();
      },
    );

    // --- Ambient grain on the coral field: runs only while the hero is on screen ---
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      toggleClass: { targets: q("[data-hero-panel]"), className: "is-live" },
    });

    // --- Scroll: the phone turns as its panel leaves (all devices, cheap transform). Keyed to the panel,
    // not the hero, so on stacked layouts the phone sits flat while it is being read. ---
    gsap.to(q("[data-phone-body]"), {
      rotationY: desktop ? 28 : 14,
      yPercent: -8,
      ease: "none",
      scrollTrigger: { trigger: q("[data-hero-panel]")[0], start: "top top", end: "bottom top", scrub: 0.6 },
    });

    if (desktop) {
      // --- Type tracks at ~0.6x page speed and fades; About slides over it ---
      // Only with the assembly off: with it on, the column's smaller drift is part of the assembly
      // timeline (DRIFT in hero-assembly.ts).
      if (!assemblyOn) {
        gsap.to(q("[data-hero-type]"), {
          y: () => el.offsetHeight * 0.4,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        });
      }

      // --- Depth parallax on the floating tags (inner layer: the assembly owns the tag itself). The device's
      // own tilt and sheen come from TiltCard in PhoneObject, toward the pointer over the device. ---
      const floats = q("[data-float-inner]").map((f, i) => ({
        x: gsap.quickTo(f, "x", { duration: 1.1, ease: "power3.out" }),
        y: gsap.quickTo(f, "y", { duration: 1.1, ease: "power3.out" }),
        depth: 18 + i * 10,
      }));
      const aim = (nx: number, ny: number) => {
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
    <section ref={root} className="hero">
      {/* Type */}
      <div data-hero-type className="hero-type">
        <a
          data-hero-badge
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget("#contact");
          }}
          className="hero-badge inline-flex min-h-11 w-fit items-center gap-3 rounded-full border border-foreground/15 px-4 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:border-primary"
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
          Open to international relocation · Available January 2027
        </a>

        <h1 data-hero-title className="hero-name font-display">
          <span data-hero-line className="hero-name-line">
            Nesrine
          </span>{" "}
          <span data-hero-line className="hero-name-line">
            Derouiche
          </span>
        </h1>
        {/* Each word rises from its own mask. One accessible string; the split words are hidden from
            assistive tech. The fixed line-height keeps the box the same height whether or not it moves. */}
        <p data-hero-identity className="hero-identity font-display text-primary-text">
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
        <p data-hero-in className="hero-lede max-w-xl text-foreground">
          I'm an AI & Software Engineer finishing my degree at ESPRIT. I work from database to screen, with AI where it
          saves time.
        </p>

        <div data-hero-in className="hero-actions flex">
          {/* Label is 19px bold: "large text" for WCAG, so the coral fill stays on-brand at AA */}
          <span data-magnetic className="inline-block">
            <Button size="lg" onClick={() => scrollToTarget("#projects")} className="h-12 text-[1.1875rem] font-bold">
              View my work
            </Button>
          </span>
        </div>

        {/* Profiles and email: one row of 44px outline buttons with visible labels. The address is shown
            in full; below 768px it may wrap inside its button. Copy uses the same control as Contact. */}
        <ul data-hero-in className="hero-social flex flex-wrap items-start gap-2" aria-label="Profiles and email">
          <li>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={SOCIAL}>
              <Github aria-hidden="true" />
              GitHub
            </a>
          </li>
          <li>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={SOCIAL}>
              <Linkedin aria-hidden="true" />
              LinkedIn
            </a>
          </li>
          <li className="min-w-0 max-w-full">
            <a href={`mailto:${EMAIL}`} className={cn(SOCIAL, "hero-email")}>
              <Mail aria-hidden="true" />
              <span className="min-w-0">{EMAIL}</span>
            </a>
          </li>
          <li className="relative">
            <CopyEmailButton
              email={EMAIL}
              idle={
                <>
                  <Copy aria-hidden="true" />
                  Copy
                </>
              }
              done={
                <>
                  <Check aria-hidden="true" />
                  Copied
                </>
              }
              className={cn(SOCIAL, "whitespace-nowrap")}
            />
          </li>
        </ul>
      </div>

      {/* Coral field holding the phone. After the type in the DOM (the phone is interactive, so it is
          reached after the text by keyboard); CSS order and position keep it where it was. */}
      <div data-hero-panel className="hero-panel hero-grain bg-primary">
        <PhoneObject ref={phone} />
      </div>

      {/* At the coral panel's bottom edge, centred under the phone (position: .hero-scroll-cue). Kept
          after the type in the DOM so it is the last focus stop in the hero. */}
      <button
        onClick={() => scrollToTarget("#about")}
        className="hero-scroll-cue absolute hidden rounded-full bg-muted/60 p-3 transition-colors hover:bg-muted lg:block"
        aria-label="Scroll to the About section"
      >
        <ArrowDown className="h-5 w-5 text-foreground" />
      </button>
    </section>
  );
}
