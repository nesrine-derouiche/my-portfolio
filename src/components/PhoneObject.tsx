import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { ArrowRight, Github, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { TunisClock } from "@/components/TunisClock";
import { TiltCard } from "@/components/ui/tilt-card";
import { scrollToTarget } from "@/lib/scroll";
import { srcSet } from "@/data/projects";
import { gsap, EASE } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/pointer";
import {
  DRAG,
  SWIPE,
  VIEWS,
  VIEW_CHANGE,
  type ViewId,
} from "@/components/phone-views";
import {
  AVAILABILITY,
  EMAIL,
  GITHUB,
  HEADLINE,
  HIGHLIGHTS,
  LINKEDIN,
  LOCATION,
  PHONE,
  STACK_PINNED,
  SUMMARY,
  WORK,
  skillGroups,
} from "@/data/profile";

/**
 * CSS-3D phone showing an interactive profile card. Structure (outer -> inner):
 *   [data-hero-phone]  perspective wrapper and size container (width set by .hero-phone); assembly piece
 *     [data-phone-settle] entrance settle (Hero)
 *       TiltCard: pointer tilt and sheen (fine pointer only, off under reduced motion)
 *       [data-phone-body] preserve-3d; stacked slabs give the device thickness
 *         .phone-frame (ink bezel) > .phone-screen (profile card: top bar, status, views, tab bar)
 *         [data-phone-float] tags straddling the device edges (assembly pieces)
 * Everything inside is sized in container units (cqw: 1% of the phone's width) with px floors, so
 * the device scales as one object and its text never drops below 10px.
 * Content: CV facts and the owner-supplied headline only (src/data/profile.ts). Only the clock is live.
 */
export const PhoneObject = forwardRef<HTMLDivElement>(
  function PhoneObject(_, ref) {
    const [active, setActive] = useState<ViewId>("overview");
    // The view fading out during a change (still painted, but inert and hidden from assistive tech).
    const [leaving, setLeaving] = useState<ViewId | null>(null);
    const dir = useRef(0);
    const tabs = useRef<Partial<Record<ViewId, HTMLButtonElement | null>>>({});
    const panels = useRef<Partial<Record<ViewId, HTMLDivElement | null>>>({});
    // Each view's scroll offset, kept while it is hidden and restored when it comes back.
    const scrollPos = useRef<Partial<Record<ViewId, number>>>({});
    const uid = useId();
    const tabId = (v: ViewId) => `${uid}-tab-${v}`;
    const panelId = (v: ViewId) => `${uid}-panel-${v}`;
    const index = (v: ViewId) => VIEWS.findIndex((x) => x.id === v);

    const select = (next: ViewId, focus = false) => {
      if (focus) tabs.current[next]?.focus();
      if (next === active) return;
      scrollPos.current[active] = panels.current[active]?.scrollTop ?? 0;
      dir.current = Math.sign(index(next) - index(active));
      // Reduced motion: the view changes at once, nothing slides or fades.
      setLeaving(prefersReducedMotion() ? null : active);
      setActive(next);
    };
    const step = (by: number) =>
      VIEWS[(index(active) + by + VIEWS.length) % VIEWS.length].id;

    // Arrow keys move between tabs (and select: automatic activation), Home / End jump to the ends.
    const onKeyDown = (e: KeyboardEvent) => {
      const next =
        e.key === "ArrowRight"
          ? step(1)
          : e.key === "ArrowLeft"
            ? step(-1)
            : e.key === "Home"
              ? VIEWS[0].id
              : e.key === "End"
                ? VIEWS[VIEWS.length - 1].id
                : null;
      if (!next) return;
      e.preventDefault();
      select(next, true);
    };

    // Pointer on the views. Touch: the browser scrolls the view natively (touch-action: pan-y), and a
    // clearly sideways swipe changes view. Mouse: dragging works like a finger on a real phone, a
    // vertical drag scrolls the view (with momentum on release), a sideways drag changes view. A drag
    // never also counts as a click on the card or row under it.
    const drag = useRef<{
      id: number; x: number; y: number; mouse: boolean; top: number;
      mode: "scroll" | "swipe" | null; lastY: number; lastT: number; v: number;
    } | null>(null);
    const dragged = useRef(false);
    const glide = useRef(0);
    const stopGlide = () => cancelAnimationFrame(glide.current);
    useLayoutEffect(() => stopGlide, []);

    const onPointerDown = (e: PointerEvent) => {
      stopGlide();
      const mouse = e.pointerType === "mouse";
      if (mouse && e.button !== 0) return;
      dragged.current = false;
      drag.current = {
        id: e.pointerId, x: e.clientX, y: e.clientY, mouse,
        top: panels.current[active]?.scrollTop ?? 0,
        mode: null, lastY: e.clientY, lastT: e.timeStamp, v: 0,
      };
    };
    const onPointerMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId || !d.mouse) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.mode) {
        if (Math.abs(dy) > DRAG.start && Math.abs(dy) >= Math.abs(dx)) d.mode = "scroll";
        else if (Math.abs(dx) > DRAG.start) d.mode = "swipe";
        else return;
        dragged.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        (e.currentTarget as HTMLElement).setAttribute("data-dragging", "");
      }
      if (d.mode !== "scroll") return;
      const el = panels.current[active];
      if (el) el.scrollTop = d.top - dy;
      const dt = Math.max(1, e.timeStamp - d.lastT);
      d.v = 0.8 * ((e.clientY - d.lastY) / dt) + 0.2 * d.v;
      d.lastY = e.clientY;
      d.lastT = e.timeStamp;
    };
    const onPointerUp = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      (e.currentTarget as HTMLElement).removeAttribute("data-dragging");
      if (!d || d.id !== e.pointerId) return;
      if (d.mode === "scroll") {
        // Momentum: keep the release speed and let it decay, like a flick on a phone.
        const el = panels.current[active];
        let v = e.timeStamp - d.lastT > 80 ? 0 : d.v; // px per ms; a pause before release stops it
        if (!el || prefersReducedMotion() || Math.abs(v) < 0.05) return;
        let last = performance.now();
        const tick = (now: number) => {
          const dt = Math.min(32, now - last);
          last = now;
          el.scrollTop -= v * dt;
          v *= Math.pow(DRAG.friction, dt / 16);
          if (Math.abs(v) > 0.02) glide.current = requestAnimationFrame(tick);
        };
        glide.current = requestAnimationFrame(tick);
        return;
      }
      if (d.mouse && d.mode !== "swipe") return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (Math.abs(dx) < SWIPE.min || Math.abs(dx) < Math.abs(dy) * SWIPE.ratio)
        return;
      select(step(dx < 0 ? 1 : -1));
    };

    // Restore the shown view's scroll offset (a hidden element loses it).
    useLayoutEffect(() => {
      const el = panels.current[active];
      if (el) el.scrollTop = scrollPos.current[active] ?? 0;
    }, [active]);

    // Mark the active view when its content overflows, so only then does it keep vertical scroll to itself.
    useLayoutEffect(() => {
      const el = panels.current[active];
      if (!el) return;
      const mark = () =>
        el.toggleAttribute(
          "data-scrolls",
          el.scrollHeight > el.clientHeight + 1,
        );
      mark();
      const ro =
        typeof ResizeObserver !== "undefined" ? new ResizeObserver(mark) : null;
      ro?.observe(el);
      return () => ro?.disconnect();
    }, [active]);

    // Shared view change: cross-fade plus a small slide, transform and opacity only.
    useLayoutEffect(() => {
      if (!leaving) return;
      const inEl = panels.current[active];
      const outEl = panels.current[leaving];
      const d = dir.current || 1;
      const tl = gsap
        .timeline({
          onComplete: () => setLeaving(null),
        })
        .fromTo(
          inEl,
          { autoAlpha: 0, x: d * VIEW_CHANGE.slide },
          {
            autoAlpha: 1,
            x: 0,
            duration: VIEW_CHANGE.duration,
            ease: EASE.out,
          },
          0,
        )
        .to(
          outEl,
          {
            autoAlpha: 0,
            x: -d * VIEW_CHANGE.slide,
            duration: VIEW_CHANGE.out,
            ease: EASE.out,
          },
          0,
        );
      return () => {
        tl.kill();
        gsap.set([inEl, outEl], { clearProps: "opacity,visibility,transform" });
      };
    }, [active, leaving]);

    return (
      <div
        ref={ref}
        data-hero-phone
        className="hero-phone [perspective:1400px]"
        role="region"
        aria-label="Profile card"
      >
        <div data-phone-settle className="[transform-style:preserve-3d]">
          <TiltCard
            max={6}
            className="rounded-[13cqw] [transform-style:preserve-3d]"
          >
            <div
              data-phone-body
              className="phone-body relative w-full [transform-style:preserve-3d]"
            >
              {/* thickness slabs */}
              {[-5, -10, -15, -20].map((z) => (
                <div
                  key={z}
                  aria-hidden="true"
                  className="phone-slab"
                  style={{ transform: `translateZ(${z}px)` }}
                />
              ))}
              <div className="phone-frame">
                <span aria-hidden="true" className="phone-edge" />
                <div className="phone-screen">
                  <span aria-hidden="true" className="phone-island" />

                  {/* Compact header on Stack, Work and Contact; Overview carries the large portrait itself. */}
                  {active !== "overview" && (
                    <div data-phone-in className="phone-top">
                      <img
                        src="/assets/opt/nesrine-avatar-40.webp"
                        srcSet="/assets/opt/nesrine-avatar-40.webp 1x, /assets/opt/nesrine-avatar-80.webp 2x"
                        alt=""
                        width={40}
                        height={40}
                        decoding="async"
                        className="phone-avatar"
                      />
                      <p className="phone-name font-display">Nesrine Derouiche</p>
                      <StatusDot />
                      <span className="sr-only">{AVAILABILITY}</span>
                    </div>
                  )}

                  {/* Views */}
                  <div
                    data-phone-views
                    className="phone-views"
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={(e) => {
                      drag.current = null;
                      e.currentTarget.removeAttribute("data-dragging");
                    }}
                    onWheel={stopGlide}
                    onClickCapture={(e) => {
                      if (!dragged.current) return;
                      dragged.current = false;
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onDragStart={(e) => e.preventDefault()}
                  >
                    {VIEWS.map((v) => (
                      <div
                        key={v.id}
                        id={panelId(v.id)}
                        role="tabpanel"
                        aria-labelledby={tabId(v.id)}
                        tabIndex={v.id === active ? 0 : -1}
                        hidden={v.id !== active && v.id !== leaving}
                        aria-hidden={v.id === leaving || undefined}
                        {...(v.id === leaving ? { inert: "" } : {})}
                        ref={(el) => {
                          panels.current[v.id] = el;
                        }}
                        data-phone-panel={v.id}
                        className="phone-panel"
                      >
                        <PanelContent view={v.id} />
                      </div>
                    ))}
                  </div>

                  {/* Tab bar */}
                  <div
                    data-phone-in
                    role="tablist"
                    aria-label="Profile views"
                    className="phone-tabs"
                    onKeyDown={onKeyDown}
                  >
                    {VIEWS.map((v) => (
                      <button
                        key={v.id}
                        id={tabId(v.id)}
                        type="button"
                        role="tab"
                        aria-selected={v.id === active}
                        aria-controls={panelId(v.id)}
                        tabIndex={v.id === active ? 0 : -1}
                        ref={(el) => {
                          tabs.current[v.id] = el;
                        }}
                        onClick={() => select(v.id)}
                        className="phone-tab press-scale"
                      >
                        <v.Icon aria-hidden="true" />
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                  <span aria-hidden="true" className="phone-homebar" />
                </div>
              </div>

              {/* Floating tags on the device edges, beside the island, closer to the viewer. Decorative
              (the same facts are on the screen). The tag itself is moved by the hero assembly; the
              inner layer takes the pointer parallax. */}
              <div
                data-phone-float
                aria-hidden="true"
                className="phone-float phone-float-left"
                style={{ transform: "translateZ(24px)" }}
              >
                <div
                  data-float-inner
                  className="phone-float-tag bg-background text-foreground"
                >
                  Full-Stack
                </div>
              </div>
              <div
                data-phone-float
                aria-hidden="true"
                className="phone-float phone-float-right"
                style={{ transform: "translateZ(32px)" }}
              >
                <div
                  data-float-inner
                  className="phone-float-tag bg-foreground text-background"
                >
                  AI Integration
                </div>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>
    );
  },
);

/** Phone-only short form, "RBAC" for "Role-Based Access Control (RBAC)": the full name is the chip's tooltip and screen-reader text. */
const short = (skill: string) => skill.match(/\(([A-Z]+)\)$/)?.[1];
/** Short chips go first, so "RBAC" sits beside "SQLite" instead of alone after "JWT Authentication". */
const phoneOrder = (skills: string[]) =>
  [...skills].sort((a, b) => Number(!short(a) && a.length > 16) - Number(!short(b) && b.length > 16));

/** Availability dot (static: no live data). */
function StatusDot() {
  return (
    <span className="phone-status-dot" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
      <span className="relative block h-full w-full rounded-full bg-primary" />
    </span>
  );
}

function PanelContent({ view }: { view: ViewId }) {
  switch (view) {
    case "overview":
      return (
        <>
          <div data-phone-item className="phone-hero">
            <TunisClock />
            <img
              data-phone-portrait
              src="/assets/opt/nesrine-pro-160.webp"
              srcSet="/assets/opt/nesrine-pro-160.webp 1x, /assets/opt/nesrine-pro-320.webp 2x"
              alt="Portrait of Nesrine Derouiche"
              width={160}
              height={200}
              decoding="async"
              className="phone-portrait"
            />
          </div>
          <p data-phone-item className="phone-name phone-name-lg font-display">
            Nesrine Derouiche
          </p>
          <p data-phone-item className="phone-headline">{HEADLINE}</p>
          <p data-phone-item className="phone-status">
            <StatusDot />
            {AVAILABILITY}
          </p>
          <p data-phone-item className="mt-[0.9em]">{SUMMARY}</p>
          <ul
            aria-label="Highlighted skills"
            className="phone-chips mt-[0.9em]"
          >
            {HIGHLIGHTS.map((s) => (
              <li key={s} data-phone-chip className="phone-chip">
                {s}
              </li>
            ))}
          </ul>
        </>
      );
    case "stack":
      return (
        <>
          <ul data-phone-item aria-label="Highlights" className="phone-chips phone-pinned">
            {STACK_PINNED.map((s) => (
              <li key={s} data-phone-chip className="phone-chip">
                {s}
              </li>
            ))}
          </ul>
          {skillGroups.map((g) => (
            <div key={g.id} data-phone-item className="phone-group">
              <h3 id={`phone-skills-${g.id}`} className="phone-group-title">
                {g.title}
              </h3>
              <ul aria-labelledby={`phone-skills-${g.id}`} className="phone-chips">
                {phoneOrder(g.skills).map((s) => (
                  <li key={s} data-phone-chip className="phone-chip phone-chip-sm">
                    {short(s) ? <abbr title={s} className="no-underline">{short(s)}<span className="sr-only"> ({s})</span></abbr> : s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      );
    case "work":
      return (
        <ul className="phone-cards">
          {WORK.map((w) => (
            <li key={w.id} data-phone-item>
              <a
                href={`#${w.id}-title`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(`#${w.id}-title`);
                }}
                className="phone-card press-scale"
              >
                <span className="phone-card-media">
                  {w.image ? (
                    <img
                      src={w.image.webp[0].src}
                      srcSet={srcSet(w.image)}
                      sizes="(min-width: 1024px) 300px, 260px"
                      alt=""
                      width={w.image.width}
                      height={w.image.height}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                </span>
                <span className="phone-card-body">
                  <span className="min-w-0 flex-1">
                    <span className="phone-row-title font-display">{w.name}</span>
                    <span className="block">{w.kind}</span>
                    <span className="phone-row-meta">{w.dates}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="phone-row-icon" />
                </span>
                <span className="sr-only">, in Projects</span>
              </a>
            </li>
          ))}
        </ul>
      );
    case "contact":
      return (
        <ul className="phone-rows">
          {/* Email: one line at every size (the address shrinks to fit on narrow devices). */}
          <li data-phone-item>
            <a href={`mailto:${EMAIL}`} className="phone-row press-scale">
              <Mail aria-hidden="true" className="phone-row-icon" />
              <span className="min-w-0 flex-1">
                <span className="phone-row-label">Email</span>
                <span className="phone-email-address">
                  {EMAIL.slice(0, EMAIL.indexOf("@"))}
                  <wbr />
                  {EMAIL.slice(EMAIL.indexOf("@"))}
                </span>
              </span>
            </a>
          </li>
          {[
            { href: LINKEDIN, label: "LinkedIn", value: "nesrine-derouiche", Icon: Linkedin, external: true },
            { href: GITHUB, label: "GitHub", value: "nesrine-derouiche", Icon: Github, external: true },
            { href: PHONE.href, label: "Phone", value: PHONE.display, Icon: Phone, external: false },
          ].map(({ href, label, value, Icon, external }) => (
            <li key={href} data-phone-item>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="phone-row press-scale"
              >
                <Icon aria-hidden="true" className="phone-row-icon" />
                <span className="min-w-0">
                  <span className="phone-row-label">{label}</span>
                  <span className="block [overflow-wrap:anywhere]">{value}</span>
                </span>
              </a>
            </li>
          ))}
          <li data-phone-item className="phone-row">
            <MapPin aria-hidden="true" className="phone-row-icon" />
            <span className="min-w-0">
              <span className="phone-row-label">Location</span>
              <span className="block">{LOCATION}</span>
            </span>
          </li>
        </ul>
      );
  }
}
