import { useRef, useState } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";
import { PenTrailCursor } from "@/components/PenTrailCursor";
import { Button } from "@/components/ui/button";
import { useGsap } from "@/hooks/useGsap";
import { gsap, EASE } from "@/lib/gsap";
import { magnetic } from "@/lib/motion";
import { SECTION_LINKS } from "@/lib/scroll";
import nesrineLogo from "/assets/nesrine-logo.png";

const HEADLINE = "I haven't built this page.";
const SHORTCUTS = SECTION_LINKS.filter(({ label }) => ["About", "Experience", "Projects", "Skills", "Contact"].includes(label));

/**
 * 404. The number's zero is the hero phone, knocked crooked in its slot, with a dashed wireframe on
 * screen: a page that was never built. Pulled away, it springs back. Pointing at (or focusing)
 * "Back to home" straightens it and builds the screen (CSS only: .nf:has(.nf-home:hover)).
 * Links are plain <a>s, not router links: a full load gets the home page's own title, tags and 200 status.
 */
function NotFoundPage() {
  const root = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  // Opened directly (typed, bookmarked, new tab) there is no page to go back to: offer the work instead.
  const [canGoBack] = useState(() => document.referrer !== "" && window.history.length > 1);

  useGsap(({ motion, desktop }) => {
    const el = root.current;
    if (!motion || !el) return;
    const q = gsap.utils.selector(el);
    const phone = q(".nf-phone")[0] as HTMLElement;

    const intro = gsap
      .timeline({ defaults: { ease: EASE.out } })
      .from(q(".nf-digit > span"), { yPercent: 110, duration: 1.1, stagger: 0.1 }, 0.1)
      .from(q(".nf-slot"), { opacity: 0, duration: 0.6 }, 0.5)
      .from(phone, { y: () => -phone.offsetHeight * 1.6, rotation: 24, duration: 1, ease: EASE.spring }, 0.55)
      .from(q("[data-wire]"), { opacity: 0, scale: 0.8, duration: 0.5, stagger: 0.06 }, 1.15)
      .from(q("[data-nf-word]"), { yPercent: 125, duration: 0.9, stagger: 0.06 }, 0.45)
      .from(q("[data-nf-in]"), { y: 16, opacity: 0, duration: 0.8, stagger: 0.08, clearProps: "transform" }, 0.8);

    // Pull the phone out of its slot; on release it springs back.
    let from: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      intro.progress(1);
      from = { x: e.clientX, y: e.clientY };
      phone.setPointerCapture(e.pointerId);
      phone.dataset.grabbed = "";
      gsap.killTweensOf(phone);
    };
    const move = (e: PointerEvent) => {
      if (!from) return;
      const x = e.clientX - from.x;
      gsap.set(phone, { x, y: e.clientY - from.y, rotation: gsap.utils.clamp(-20, 20, x * 0.06) });
    };
    const up = () => {
      if (!from) return;
      from = null;
      delete phone.dataset.grabbed;
      gsap.to(phone, { x: 0, y: 0, rotation: 0, duration: 0.8, ease: EASE.spring });
    };
    phone.addEventListener("pointerdown", down);
    phone.addEventListener("pointermove", move);
    phone.addEventListener("pointerup", up);
    phone.addEventListener("pointercancel", up);
    const releaseMagnet = desktop ? magnetic(q("[data-magnetic]")[0] as HTMLElement, 0.3) : undefined;

    return () => {
      phone.removeEventListener("pointerdown", down);
      phone.removeEventListener("pointermove", move);
      phone.removeEventListener("pointerup", up);
      phone.removeEventListener("pointercancel", up);
      delete phone.dataset.grabbed;
      releaseMagnet?.();
    };
  }, root);

  return (
    <div ref={root} className="nf bg-background text-foreground">
      <PenTrailCursor />
      <div className="nf-stage hero-grain bg-primary">
        <header className="container mx-auto flex items-center justify-between py-3">
          <a href="/" aria-label="Nesrine Derouiche, home" className="flex min-h-11 min-w-11 items-center">
            <img src={nesrineLogo} alt="" className="h-10 w-auto object-contain brightness-0 invert" />
          </a>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="h-11 w-11 rounded-full text-[hsl(0_10%_10%)]"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </header>

        <div className="nf-number font-display" aria-hidden="true">
          <span className="nf-digit">
            <span>4</span>
          </span>
          <div className="nf-zero">
            <span className="nf-slot" />
            <div className="nf-phone">
              <div className="phone-frame">
                <span className="phone-edge" />
                <div className="phone-screen nf-screen">
                  <span className="phone-island" />
                  <span data-wire className="nf-wire nf-wire-photo">
                    <img src="/assets/opt/nesrine-pro-320.webp" alt="" draggable={false} />
                  </span>
                  <span data-wire className="nf-wire nf-wire-title" />
                  <span data-wire className="nf-wire nf-wire-line" />
                  <span className="nf-wire-row">
                    <span data-wire className="nf-wire" />
                    <span data-wire className="nf-wire" />
                  </span>
                  <span data-wire className="nf-wire nf-wire-card" />
                </div>
              </div>
            </div>
          </div>
          <span className="nf-digit">
            <span>4</span>
          </span>
        </div>
      </div>

      <main className="nf-copy container mx-auto md:px-8">
        <h1 className="nf-title font-display">
          <span className="sr-only">Page not found (404). {HEADLINE}</span>
          <span aria-hidden="true">
            {HEADLINE.split(" ").map((word) => (
              <span key={word}>
                <span className="identity-mask">
                  <span data-nf-word className="inline-block">
                    {word}
                  </span>
                </span>{" "}
              </span>
            ))}
          </span>
        </h1>

        <div>
          <p data-nf-in className="max-w-xl text-lg leading-relaxed">
            There's nothing at this address. The link may be out of date, but everything I have built is one step away.
          </p>
          <div data-nf-in className="nf-actions">
            <span data-magnetic className="nf-action">
              <Button asChild size="lg" className="nf-home h-12 w-full text-[1.1875rem] font-bold">
                <a href="/">Back to home</a>
              </Button>
            </span>
            {canGoBack ? (
              <Button
                variant="outline"
                size="lg"
                onClick={() => window.history.back()}
                className="nf-action nf-back h-12 text-base font-semibold hover:bg-foreground hover:text-background"
              >
                <ArrowLeft aria-hidden="true" />
                Go back
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="nf-action h-12 text-base font-semibold hover:bg-foreground hover:text-background"
              >
                <a href="/#projects">View my work</a>
              </Button>
            )}
          </div>
          <nav data-nf-in aria-label="Portfolio sections" className="mt-4">
            <ul className="-mx-2 flex flex-wrap">
              {SHORTCUTS.map(({ href, label }) => (
                <li key={href}>
                  <a href={`/${href}`} className="nf-link">
                    <span>{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
    </div>
  );
}

const NotFound = () => (
  <ThemeProvider defaultTheme="light">
    <NotFoundPage />
  </ThemeProvider>
);

export default NotFound;
