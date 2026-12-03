import { forwardRef, useId, useState } from "react";
import { ArrowRight, Briefcase, Copy, Github, Globe, Layers, Linkedin, Mail, UserRound } from "lucide-react";
import nesrineProfile from "/assets/nesrine-profile.png";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { scrollToTarget } from "@/lib/scroll";
import { AVAILABILITY, EMAIL, GITHUB, HEADLINE, HIGHLIGHTS, LINKEDIN, PORTFOLIO, SUMMARY, WORK, skillGroups } from "@/data/profile";

export const VIEWS = [
  { id: "overview", label: "Overview", Icon: UserRound },
  { id: "stack", label: "Stack", Icon: Layers },
  { id: "work", label: "Work", Icon: Briefcase },
  { id: "contact", label: "Contact", Icon: Mail },
] as const;
export type ViewId = (typeof VIEWS)[number]["id"];

/**
 * CSS-3D phone showing an interactive profile card. Structure (outer -> inner):
 *   [data-hero-phone]  perspective wrapper and size container (width set by .hero-phone); assembly piece
 *     [data-phone-tilt] pointer tilt
 *       [data-phone-body] preserve-3d; stacked slabs give the device thickness
 *         .phone-frame (ink bezel) > .phone-screen (profile card: top bar, status, views, tab bar)
 *         [data-phone-float] tags straddling the device edges (assembly pieces)
 * Everything inside is sized in container units (cqw: 1% of the phone's width) with px floors, so
 * the device scales as one object and its text never drops below 10px.
 * Content: CV facts and the owner-supplied headline only (src/data/profile.ts). Nothing is live.
 */
export const PhoneObject = forwardRef<HTMLDivElement>(function PhoneObject(_, ref) {
  const [active, setActive] = useState<ViewId>("overview");
  const uid = useId();
  const tabId = (v: ViewId) => `${uid}-tab-${v}`;
  const panelId = (v: ViewId) => `${uid}-panel-${v}`;

  return (
    <div ref={ref} data-hero-phone className="hero-phone [perspective:1400px]" role="region" aria-label="Profile card">
      <div data-phone-tilt className="[transform-style:preserve-3d] will-change-transform">
        <div data-phone-body className="phone-body relative w-full [transform-style:preserve-3d]">
          {/* thickness slabs */}
          {[-5, -10, -15, -20].map((z) => (
            <div key={z} aria-hidden="true" className="phone-slab" style={{ transform: `translateZ(${z}px)` }} />
          ))}
          <div className="phone-frame">
            <span aria-hidden="true" className="phone-edge" />
            <div className="phone-screen">
              <span aria-hidden="true" className="phone-island" />

              {/* Top bar */}
              <div data-phone-in className="phone-top">
                <img src={nesrineProfile} alt="" width={600} height={600} className="phone-avatar" />
                <div className="min-w-0">
                  <p className="phone-name font-display">Nesrine Derouiche</p>
                  <p className="phone-headline">{HEADLINE}</p>
                </div>
              </div>

              {/* Availability (static: no live data) */}
              <p data-phone-in className="phone-status">
                <span className="phone-status-dot" aria-hidden="true">
                  <span className="absolute inset-0 rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
                  <span className="relative block h-full w-full rounded-full bg-primary" />
                </span>
                {AVAILABILITY}
              </p>

              {/* Views */}
              <div data-phone-views className="phone-views">
                {VIEWS.map((v) => (
                  <div
                    key={v.id}
                    id={panelId(v.id)}
                    role="tabpanel"
                    aria-labelledby={tabId(v.id)}
                    tabIndex={0}
                    hidden={v.id !== active}
                    data-phone-panel={v.id}
                    className="phone-panel"
                  >
                    <PanelContent view={v.id} />
                  </div>
                ))}
              </div>

              {/* Tab bar */}
              <div data-phone-in role="tablist" aria-label="Profile views" className="phone-tabs">
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    id={tabId(v.id)}
                    type="button"
                    role="tab"
                    aria-selected={v.id === active}
                    aria-controls={panelId(v.id)}
                    tabIndex={v.id === active ? 0 : -1}
                    onClick={() => setActive(v.id)}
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
          <div data-phone-float aria-hidden="true" className="phone-float phone-float-left" style={{ transform: "translateZ(24px)" }}>
            <div data-float-inner className="phone-float-tag bg-background text-foreground">
              Full-Stack
            </div>
          </div>
          <div data-phone-float aria-hidden="true" className="phone-float phone-float-right" style={{ transform: "translateZ(32px)" }}>
            <div data-float-inner className="phone-float-tag bg-foreground text-background">
              AI Integration
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

function PanelContent({ view }: { view: ViewId }) {
  switch (view) {
    case "overview":
      return (
        <>
          <p data-phone-item>{SUMMARY}</p>
          <ul data-phone-item aria-label="Highlighted skills" className="phone-chips mt-[0.9em]">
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
          {skillGroups.map((g) => (
            <div key={g.id} data-phone-item className="phone-group">
              <p id={`phone-skills-${g.id}`} className="phone-group-title">
                {g.title}
              </p>
              <ul aria-labelledby={`phone-skills-${g.id}`} className="phone-chips">
                {g.skills.map((s) => (
                  <li key={s} data-phone-chip className="phone-chip phone-chip-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </>
      );
    case "work":
      return (
        <ul className="phone-rows">
          {WORK.map((w) => (
            <li key={w.id} data-phone-item>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget("#projects");
                }}
                className="phone-row press-scale"
              >
                <span className="min-w-0 flex-1">
                  <span className="phone-row-title font-display">{w.name}</span>
                  <span className="block">{w.kind}</span>
                  <span className="phone-row-meta">{w.dates}</span>
                </span>
                <ArrowRight aria-hidden="true" className="phone-row-icon" />
                <span className="sr-only">, in Projects</span>
              </a>
            </li>
          ))}
        </ul>
      );
    case "contact":
      return (
        <ul className="phone-rows">
          <li data-phone-item className="flex items-stretch gap-[0.4em]">
            <a href={`mailto:${EMAIL}`} className="phone-row press-scale min-w-0 flex-1">
              <Mail aria-hidden="true" className="phone-row-icon" />
              <span className="min-w-0 break-all">{EMAIL}</span>
            </a>
            <CopyEmailButton
              email={EMAIL}
              label={
                <>
                  <Copy aria-hidden="true" className="phone-row-icon" />
                  <span className="sr-only">Copy email address</span>
                </>
              }
              className="phone-icon-button"
              statusClassName="phone-copy-status"
            />
          </li>
          {[
            { href: LINKEDIN, label: "LinkedIn", Icon: Linkedin },
            { href: GITHUB, label: "GitHub", Icon: Github },
            { href: PORTFOLIO.href, label: PORTFOLIO.text, Icon: Globe },
          ].map(({ href, label, Icon }) => (
            <li key={href} data-phone-item>
              <a href={href} target="_blank" rel="noopener noreferrer" className="phone-row press-scale">
                <Icon aria-hidden="true" className="phone-row-icon" />
                <span className="min-w-0 break-all">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      );
  }
}
