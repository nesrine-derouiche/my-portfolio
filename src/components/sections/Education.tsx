import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SectionHeading } from "@/components/SectionHeading";
import { COPIES, ROWS, TAG_MIN, easeSpeed, emphasis, litOpacity, targetSpeed, wrap } from "@/lib/edu-motion";

// Source: CV "Education", verbatim (AUDIT.md §9, row 6). No grades, GPA or graduation date: the CV gives none.
const education = {
  institution: "ESPRIT School of Engineering",
  degree: "Engineering Degree, Computer Science",
  dates: "Sep 2022 – Present",
  location: "Ariana, Tunisia",
  url: "https://www.esprit.tn",
  coursework: [
    "Software Engineering",
    "Software Architecture",
    "Full-Stack Development",
    "Mobile Application Development",
    "AI for Mobile Systems",
    "DevOps and Cloud Computing",
    "Database Systems",
    "UI/UX Design",
  ],
};

// The degree line lights up letter by letter with scroll (AUDIT-EDUCATION.md)
const DEGREE_WORDS = education.degree.split(" ");
const LIT_COUNT = education.degree.replace(/ /g, "").length;

/**
 * One accessible string for screen readers; the per-letter spans are a visual layer only
 * (aria-hidden). Letters are grouped per word in unbreakable inline blocks, so lines still
 * break only between words.
 */
function LitText({ text, words }: { text: string; words: string[] }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="inline-block">
              {[...w].map((ch, ci) => (
                <span key={ci} data-lit={n++}>
                  {ch}
                </span>
              ))}
            </span>
            {wi < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}

export function Education() {
  const root = useRef<HTMLElement>(null);

  // Light-up: each letter's opacity follows scroll (scrubbed, reversible). Reduced motion: full ink.
  useGsap(({ motion }) => {
    const el = root.current;
    if (!el || !motion) return;
    const letters = gsap.utils.toArray<HTMLElement>("[data-lit]", el);
    const state = { p: 0 };
    const render = () => letters.forEach((l, i) => (l.style.opacity = String(litOpacity(i, LIT_COUNT, state.p))));
    render();
    gsap.to(state, {
      p: 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: el.querySelector("[data-degree]"),
        start: "top 60%", // same range as the template: text top from 60% to 30% of the viewport
        end: "top 30%",
        scrub: 0.6,
      },
    });
    return () => letters.forEach((l) => l.style.removeProperty("opacity"));
  }, root);

  // Coursework rows: a time-driven loop that scroll speeds up and turns around. Runs on the
  // GSAP ticker only while the rows are on screen, the tab is visible and the loop is not paused.
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useGsap(({ motion }) => {
    const el = root.current;
    const wrapEl = el?.querySelector<HTMLElement>("[data-loop-rows]");
    if (!el || !wrapEl || !motion) return; // reduced motion: the static list only
    el.dataset.loop = "on";
    const tracks = gsap.utils.toArray<HTMLElement>("[data-track]", el);
    type Pill = { el: HTMLElement; ring: HTMLElement; mid: number; half: number; e: number };
    let rows: { track: HTMLElement; set: number; pills: Pill[]; offset: number; v: number }[] = [];
    let width = 0;
    const measure = () => {
      width = wrapEl.clientWidth;
      rows = tracks.map((track, r) => {
        const set = (track.firstElementChild as HTMLElement).offsetWidth;
        const prev = rows[r];
        const pills = [...track.querySelectorAll<HTMLElement>("[data-pill]")].map((p) => ({
          el: p,
          ring: p.firstElementChild as HTMLElement,
          mid: p.offsetLeft + p.offsetWidth / 2,
          half: p.offsetWidth / 2,
          e: -1,
        }));
        return { track, set, pills, offset: prev?.offset ?? set * 0.37 * r, v: prev?.v ?? 0 };
      });
    };
    let onScreen = false;
    let vel = 0;
    let dir = 1;
    const render = (dt: number) => {
      vel *= Math.exp(-dt / 0.25); // scroll boost fades once scrolling stops
      rows.forEach((row, r) => {
        row.v = pausedRef.current ? 0 : easeSpeed(row.v, targetSpeed(r, vel, dir), dt);
        row.offset += row.v * dt;
        const x = row.set > 0 ? -wrap(row.offset, row.set) : 0; // not laid out yet: hold still
        row.track.style.transform = `translate3d(${x}px, 0, 0)`;
        for (const p of row.pills) {
          const cx = p.mid + x;
          if (cx < -p.half || cx > width + p.half) continue; // off the row: not drawn
          const e = emphasis(cx, width);
          if (Math.abs(e - p.e) < 0.005) continue;
          p.e = e;
          p.el.style.opacity = String(TAG_MIN + (1 - TAG_MIN) * e);
          p.ring.style.opacity = String(e);
        }
      });
    };
    const tick = (_t: number, deltaMs: number) => {
      if (!onScreen || document.hidden) return;
      render(Math.min(deltaMs, 50) / 1000); // a long frame (tab back, hitch) never makes a jump
    };
    measure();
    render(0);
    ScrollTrigger.create({
      trigger: wrapEl,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (onScreen = self.isActive),
      onUpdate: (self) => {
        vel = self.getVelocity();
        dir = self.direction;
      },
    });
    const onRefresh = () => {
      measure();
      rows.forEach((row) => row.pills.forEach((p) => (p.e = -1)));
      render(0);
    };
    ScrollTrigger.addEventListener("refresh", onRefresh);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      delete el.dataset.loop;
      tracks.forEach((t) => t.style.removeProperty("transform"));
      el.querySelectorAll<HTMLElement>("[data-pill], [data-pill] > span").forEach((n) => n.style.removeProperty("opacity"));
    };
  }, root);

  return (
    <section ref={root} id="education" aria-labelledby="education-title" className="section-padding bg-section-alt">
      <div className="container mx-auto">
        <SectionHeading id="education-title">Education</SectionHeading>

        <div className="grid grid-cols-1 gap-6 border-t border-foreground/10 pt-8 lg:grid-cols-12 lg:gap-x-8">
          <p className="edu-meta text-sm font-semibold lg:col-span-4">
            {education.dates}
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            {education.location}
          </p>

          <div className="lg:col-span-8">
            <h3 className="font-display text-display-md">
              <a href={education.url} target="_blank" rel="noopener noreferrer" className="link-draw edu-inst">
                {education.institution}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </h3>
            <p data-degree className="mt-3 text-xl font-medium text-foreground md:text-2xl">
              <LitText text={education.degree} words={DEGREE_WORDS} />
            </p>

            <div className="mt-8 flex items-center justify-between gap-4">
              <h4 id="coursework-title" className="text-lg font-semibold text-foreground">
                Relevant coursework
              </h4>
              <button
                type="button"
                className="edu-pause"
                aria-pressed={paused}
                onClick={() => setPaused((v) => !v)}
              >
                {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
                {paused ? "Play" : "Pause"}
                <span className="sr-only"> coursework motion</span>
              </button>
            </div>
            <ul data-coursework aria-labelledby="coursework-title" className="edu-tags mt-4 flex flex-wrap gap-2">
              {education.coursework.map((c) => (
                <li
                  key={c}
                  data-chip
                  className="edu-tag rounded-full border border-foreground/15 px-4 py-1.5 text-base font-medium text-foreground"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Moving rows: a visual copy of the list above (aria-hidden), shown only when motion is on */}
      <div data-loop-rows className="edu-rows" aria-hidden="true">
        {ROWS.map((row, r) => (
          <div key={r} className="edu-row">
            <div data-track={r} className="edu-track">
              {Array.from({ length: COPIES }, (_, c) => (
                <div key={c} className="edu-set">
                  {row.map((i) => (
                    <span key={i} data-pill className="edu-pill">
                      <span className="edu-pill__ring" />
                      {education.coursework[i]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
