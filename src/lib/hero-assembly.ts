/**
 * Hero "assembly": on desktop the hero's pieces start slightly out of place and simulated
 * demo cursors (Figma-style, no real people) drag each one home.
 *
 * One paused timeline describes displaced (progress 0) → assembled (progress 1). Two inputs drive it:
 * the load play (0 → 1 once, on every page load) and the scroll position (assembled at the top,
 * displaced once the hero has left). The progress shown is the smaller of the two, so the two inputs
 * never fight: an early scroll simply holds the pieces back, and scrolling up plays the same timeline
 * forward again. See `driveByScroll`.
 *
 * Only transforms and opacity are animated. At progress 1 every displacement is cleared, so the
 * final layout is the untouched layout. The cursors live in one aria-hidden, pointer-events:none
 * layer inside the hero and never dispatch pointer events (so the pen trail never draws for them).
 */
import { gsap, type ScrollTrigger } from "@/lib/gsap";

/** Set to false to turn the sequence off: the hero then uses the plain fade-up entrance. */
export const HERO_ASSEMBLY_ENABLED = true;

/** The cursor sequence needs room and a real mouse: 768px+ with a fine, hovering pointer. */
export const CURSOR_MEDIA = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

/**
 * Pieces in the order the cursors take them (DOM order differs: the phone panel comes first).
 * The identity line is carried in like the others; its words then rise from their masks once it lands.
 */
export const PIECES = ["[data-hero-badge]", "[data-hero-line]", "[data-hero-identity]", "[data-hero-in]", "[data-hero-phone]", "[data-phone-float]"];

/**
 * Demo cursor labels: what the pieces stand for, in the CV's own words (Nesrine-Derouiche-Resume.md):
 * "full-stack web and mobile applications" (Summary), "AI Integration" (Skills), "Mobile Development"
 * (Skills), "Node.js" (Skills and every experience entry). Never a name, a photo or a job title.
 */
export const LABELS = ["Full-stack", "AI integration", "Mobile", "Node.js"] as const;

/** Seconds. One piece = approach + grab + drag + release; pieces start `gap` apart. */
export const TIMING = {
  approach: 0.68,
  grab: 0.1,
  drag: 0.54,
  release: 0.18,
  /** target length of the whole assembly */
  total: 5.1,
  gapMin: 0.4,
  gapMax: 0.7,
  /** px the held piece lifts */
  lift: 4,
} as const;

export const ITEM_DURATION = TIMING.approach + TIMING.grab + TIMING.drag + TIMING.release;

/** Overshoot of the drag ease: back.out(0.6) peaks ~1.25% past the target (limit 2%). */
export const DRAG_EASE = "back.out(0.6)";

/**
 * Seconds the scrubbed progress takes to catch up with the native scroll position. Chosen over
 * reading ScrollSmoother's eased position: measured on the same wheel scroll down and up at 1440x900,
 * the scrub's frame-to-frame jerk was about half (see HANDOFF.md, "Scroll-linked assembly").
 */
export const SCRUB = 0.8;

/** A scroll that moves the target progress by more than this at once is a jump: snap to it. */
export const JUMP = 0.5;

/** Hero off screen for longer than this (ms) during the load play: finish the load play at once. */
export const OFFSCREEN_SNAP_MS = 2000;

/** Skip inputs during the load play: click or key. Wheel and touch scroll, and scrolling hands over to the scrub. */
export const SKIP_EVENTS = ["pointerdown", "keydown"] as const;

/** Pressing one of these holds the load play still; it skips on release, so the click lands where it began. */
const INTERACTIVE = "a[href], button, [role='button'], summary, label, select, input, textarea";

export type Vec = { x: number; y: number };
export type Box = { left: number; top: number; right: number; bottom: number };
export type Displacement = { x: number; y: number; rotation: number };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Fixed (not random) so every load and every test sees the same layout. Distance 40–120px, |rotation| ≤ 2°.
const OFFSETS: Array<{ angle: number; dist: number; rotation: number }> = [
  { angle: 205, dist: 90, rotation: -1.5 },
  { angle: 160, dist: 110, rotation: 1.2 },
  { angle: 20, dist: 100, rotation: -1 },
  { angle: 250, dist: 70, rotation: 1.8 },
  { angle: 125, dist: 85, rotation: -1.2 },
  { angle: 300, dist: 60, rotation: 1.5 },
  { angle: 55, dist: 95, rotation: -2 },
  { angle: 335, dist: 120, rotation: 1 },
  { angle: 230, dist: 50, rotation: -1.6 },
  { angle: 100, dist: 75, rotation: 2 },
];

/** Start offset of the i-th piece (transform only). */
export function displacementFor(i: number): Displacement {
  const o = OFFSETS[i % OFFSETS.length];
  const a = (o.angle * Math.PI) / 180;
  return { x: Math.round(Math.cos(a) * o.dist), y: Math.round(Math.sin(a) * o.dist), rotation: o.rotation };
}

/** Timing for n pieces: gap between pieces, how many cursors, total length. */
export function schedule(n: number) {
  if (n <= 0) return { gap: 0, cursors: 0, total: 0 };
  if (n === 1) return { gap: 0, cursors: 1, total: ITEM_DURATION };
  const gap = clamp((TIMING.total - ITEM_DURATION) / (n - 1), TIMING.gapMin, TIMING.gapMax);
  // A cursor is busy for ITEM_DURATION, so enough cursors that each is free again before its next piece.
  const cursors = Math.min(n, clamp(Math.ceil(ITEM_DURATION / gap - 1e-9), 2, 4));
  return { gap, cursors, total: gap * (n - 1) + ITEM_DURATION };
}

/** A point just outside the visible hero, on the nearest (even k) or second-nearest (odd k) edge. */
export function entryPoint(p: Vec, b: Box, k: number): Vec {
  const out = 48;
  const edges = [
    { e: "left", d: p.x - b.left },
    { e: "right", d: b.right - p.x },
    { e: "top", d: p.y - b.top },
    { e: "bottom", d: b.bottom - p.y },
  ].sort((a, c) => a.d - c.d);
  const shift = ((k % 3) - 1) * 0.18;
  const h = b.bottom - b.top;
  const w = b.right - b.left;
  switch (edges[k % 2].e) {
    case "left":
      return { x: b.left - out, y: clamp(p.y + shift * h, b.top, b.bottom) };
    case "right":
      return { x: b.right + out, y: clamp(p.y + shift * h, b.top, b.bottom) };
    case "top":
      return { x: clamp(p.x + shift * w, b.left, b.right), y: b.top - out };
    default:
      return { x: clamp(p.x + shift * w, b.left, b.right), y: b.bottom + out };
  }
}

/** Control point that bows the path sideways (alternating sides) so cursors travel on curves. */
export function controlPoint(a: Vec, b: Vec, k: number): Vec {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const side = k % 2 ? 0.22 : -0.22;
  return { x: mx - dy * side, y: my + dx * side };
}

/** Point on the quadratic curve a → b with control c. */
export function quad(a: Vec, c: Vec, b: Vec, t: number): Vec {
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
}

/** Where a cursor holds a piece of size w×h centred on c: on the left part, vertically centred. */
export function grabPoint(c: Vec, w: number): Vec {
  return { x: c.x - w / 2 + Math.min(w * 0.35, 120), y: c.y };
}

type Piece = {
  el: HTMLElement;
  /** floats keep their own translateZ, so their transform is zeroed rather than cleared */
  keep: boolean;
  d: Displacement;
  /** untransformed centre and hold point, hero-local coords */
  c: Vec;
  g: Vec;
  /** the piece this one sits inside (the tags ride on the phone), if any */
  parent?: Piece;
  /** inside the drifting text column */
  drifts: boolean;
  /** cursor path in: start outside the hero, curve control */
  from: Vec;
  ctrl: Vec;
  /** timeline seconds: grabbed from `grab` until `release` */
  grab: number;
  release: number;
};

type Cursor = { el: HTMLElement; place: (p: Vec) => void };

/** Scroll and load inputs for one paused timeline. */
export type Drive = {
  /** progress shown: min(load, 1 - scroll) */
  readonly progress: number;
  /** load play still running (or paused) */
  readonly loading: boolean;
  /** jump the load play to its end (skip) */
  finishLoad: () => void;
  /** hold the load play still for a reason ("offscreen", "hidden", "press"); scrolling still works */
  holdLoad: (reason: string, on: boolean) => void;
  readonly held: ReadonlySet<string>;
  /** the ScrollTrigger that measures the hero's exit (start: hero top at top, end: hero bottom at top) */
  readonly trigger: ScrollTrigger;
  kill: () => void;
};

/**
 * Drive `tl` (paused) from a load play and the scroll position. Load: 0 → 1 over the timeline's own
 * duration (skipped when `play` is false). Scroll: 0 with the hero's top at the viewport top, 1 once
 * its bottom has passed the top. Shown progress = min(load, 1 - scroll), so it is exact at both ends.
 */
export function driveByScroll(
  tl: gsap.core.Timeline,
  hero: HTMLElement,
  { play, onRender, onLoaded }: { play: boolean; onRender?: (p: number) => void; onLoaded?: () => void },
): Drive {
  const state = { load: play ? 0 : 1, scroll: 0 };
  let shown = -1;
  const render = () => {
    const p = Math.min(state.load, 1 - state.scroll);
    if (p === shown) return;
    shown = p;
    tl.progress(p);
    onRender?.(p);
  };

  const held = new Set<string>();
  const load = play
    ? gsap.to(state, {
        load: 1,
        duration: tl.duration(),
        ease: "none",
        onUpdate: render,
        onComplete: () => {
          render();
          onLoaded?.();
        },
      })
    : null;
  if (!play) queueMicrotask(() => onLoaded?.());

  const scrollTween = gsap.fromTo(
    state,
    { scroll: 0 },
    {
      scroll: 1,
      ease: "none",
      onUpdate: render,
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: SCRUB,
        // A jump (anchor link, End key, a very fast fling): snap instead of sweeping through.
        onUpdate: (self) => {
          if (Math.abs(self.progress - state.scroll) > JUMP) self.getTween()?.progress(1);
        },
      },
    },
  );
  const trigger = scrollTween.scrollTrigger!;
  render();

  return {
    get progress() {
      return Math.max(0, shown);
    },
    get loading() {
      return !!load && load.progress() < 1;
    },
    finishLoad: () => {
      if (load && load.progress() < 1) load.progress(1);
    },
    holdLoad: (reason, on) => {
      if (on) held.add(reason);
      else held.delete(reason);
      load?.paused(held.size > 0);
    },
    held,
    trigger,
    kill: () => {
      load?.kill();
      trigger.kill();
      scrollTween.kill();
    },
  };
}

export type Assembly = {
  timeline: gsap.core.Timeline;
  layer: HTMLElement;
  drive: Drive;
  /** jump the load play to its end (the scroll position still applies) */
  skip: () => void;
  /** undo everything (unmount / breakpoint change): final layout, layer removed */
  destroy: () => void;
};

let played = false;

/** True once the load play has run (or been skipped) on this page load. A reload plays it again. */
export function assemblyPlayed() {
  return played;
}

/** Test hook. */
export function resetAssemblyForTests() {
  played = false;
}

/** Identity line: each word rises from below its mask (yPercent), staggered. Same in the assembly and the fade-up. */
export const REVEAL = { from: 110, duration: 0.7, stagger: 0.08, ease: "expo.out" } as const;

/**
 * Text column drift: as the hero leaves, the whole left column sinks up to `y` px and fades to
 * `opacity` (the lowest that keeps its text at WCAG AA: body 8.19:1, identity line 3.59:1 as large
 * text, dark theme). Part of the assembly timeline (displaced at 0, at rest at 1), so it scrubs and
 * reverses with the pieces. On the load play it shows as the column settling in.
 */
export const DRIFT = { y: 24, opacity: 0.85 } as const;

/** Mobile / touch fallback: fade and rise, no cursors, no hover. 7 pieces finish in 1.3 s (< 2 s). */
export const FADE = { rise: 12, duration: 0.7, stagger: 0.1 } as const;

/**
 * Pieces for the fade-up: the tags ride along with the phone instead of moving on their own, and the
 * identity line does not fade as a whole (its words rise from their masks instead). As with the
 * assembly, only pieces that start on the first screen take part: on stacked layouts the phone sits
 * below it, and the scroll-driven reverse would otherwise fade it out just as it scrolls into view.
 */
export function fadePieces(hero: HTMLElement): HTMLElement[] {
  const top = hero.getBoundingClientRect().top;
  return collectPieces(hero).filter(
    (el) =>
      !el.hasAttribute("data-phone-float") &&
      !el.hasAttribute("data-hero-identity") &&
      el.getBoundingClientRect().top - top < window.innerHeight,
  );
}

/**
 * Layout of the pieces relative to the hero, ignoring transforms and scroll (offset* values).
 * Changes only when the layout itself changes (resize, rotation, reflow).
 */
export function layoutSignature(hero: HTMLElement, els: HTMLElement[]): string {
  return els
    .map((el) => {
      let x = 0;
      let y = 0;
      for (let e: HTMLElement | null = el; e && e !== hero; e = e.offsetParent as HTMLElement | null) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      return [x, y, el.offsetWidth, el.offsetHeight].map(Math.round).join(",");
    })
    .join("|");
}

/** The hero pieces in assembly order. */
export function collectPieces(hero: HTMLElement): HTMLElement[] {
  return PIECES.flatMap((sel) => Array.from(hero.querySelectorAll<HTMLElement>(sel)));
}

const ARROW =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M2 2v17.5l4.9-4.6 3.6 7.6 3.1-1.4-3.5-7.4H17z"/></svg>';

/** The cursor layer sits inside the hero, so it scrolls with it (no tracking needed). */
function makeLayer(hero: HTMLElement, count: number): { layer: HTMLElement; cursors: Cursor[] } {
  const layer = document.createElement("div");
  layer.className = "hero-cursors";
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.heroCursors = "";
  const cursors: Cursor[] = [];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "hero-cursor";
    el.innerHTML = ARROW;
    const label = LABELS[i];
    if (label) {
      const tag = document.createElement("span");
      tag.className = "hero-cursor-label";
      tag.textContent = label;
      el.appendChild(tag);
    }
    layer.appendChild(el);
    const sx = gsap.quickSetter(el, "x", "px") as (v: number) => void;
    const sy = gsap.quickSetter(el, "y", "px") as (v: number) => void;
    cursors.push({
      el,
      place: (p) => {
        sx(p.x);
        sy(p.y);
      },
    });
  }
  hero.appendChild(layer);
  return { layer, cursors };
}

/** Live translate/rotation of a piece, from GSAP's cache (no layout read). */
function live(p: Piece) {
  return {
    x: Number(gsap.getProperty(p.el, "x")) || 0,
    y: Number(gsap.getProperty(p.el, "y")) || 0,
    r: ((Number(gsap.getProperty(p.el, "rotation")) || 0) * Math.PI) / 180,
  };
}

/** Where `pt` (untransformed) is drawn once `p` and the pieces it sits in apply their transforms. */
function place(pt: Vec, p: Piece | undefined): Vec {
  for (let q = p; q; q = q.parent) {
    const { x, y, r } = live(q);
    const ox = pt.x - q.c.x;
    const oy = pt.y - q.c.y;
    pt = { x: q.c.x + x + ox * Math.cos(r) - oy * Math.sin(r), y: q.c.y + y + ox * Math.sin(r) + oy * Math.cos(r) };
  }
  return pt;
}

/** Inverse of `place` for a centre: rotation about the centre drops out, so only translations remain. */
function unplace(pt: Vec, p: Piece | undefined): Vec {
  const chain: Piece[] = [];
  for (let q = p; q; q = q.parent) chain.push(q);
  for (let i = chain.length - 1; i >= 0; i--) {
    const q = chain[i];
    const { x, y, r } = live(q);
    if (q === p) {
      pt = { x: pt.x - x, y: pt.y - y };
      continue;
    }
    const ox = pt.x - x - q.c.x;
    const oy = pt.y - y - q.c.y;
    pt = { x: q.c.x + ox * Math.cos(-r) - oy * Math.sin(-r), y: q.c.y + ox * Math.sin(-r) + oy * Math.cos(-r) };
  }
  return pt;
}

/** Current vertical drift of the text column (GSAP's cache, no layout read). */
function drift(column: HTMLElement | null): number {
  return column ? Number(gsap.getProperty(column, "y")) || 0 : 0;
}

/** Current hold point of a piece, following its own, its parent's and the column's live transforms. */
function handle(p: Piece, column: HTMLElement | null): Vec {
  const pt = place(p.g, p);
  return p.drifts ? { x: pt.x, y: pt.y + drift(column) } : pt;
}

/** The displaced hold point (where the cursor first heads), from the plan: no live read. */
function displacedHold(p: Piece): Vec {
  let pt = { x: p.g.x + p.d.x, y: p.g.y + (p.drifts ? DRIFT.y : 0) + p.d.y };
  for (let q = p.parent; q; q = q.parent) pt = { x: pt.x + q.d.x, y: pt.y + q.d.y };
  return pt;
}

/**
 * Build the sequence on `hero` and drive it by the load play (`play`) and the scroll position.
 * Reads every layout value in one batch, then writes. Returns null when no piece is visible.
 */
export function createAssembly(
  hero: HTMLElement,
  { play = !played, onRender, onLoaded }: { play?: boolean; onRender?: (p: number) => void; onLoaded?: () => void } = {},
): Assembly | null {
  // ---- Read (one batch, before any write) ----
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const hr = hero.getBoundingClientRect();
  const column = hero.querySelector<HTMLElement>("[data-hero-type]");
  const measured = collectPieces(hero).map((el) => {
    const r = el.getBoundingClientRect();
    return { el, r, w: el.offsetWidth, h: el.offsetHeight };
  });

  // Hero-local coordinates. Only pieces in the hero's first screen take part.
  let view: Box = { left: 0, top: 0, right: Math.min(hr.width, vw), bottom: Math.min(hr.height, vh) };
  const inView = (p: Vec) => p.x >= 0 && p.x <= view.right && p.y >= 0 && p.y <= view.bottom;
  const pieces: Piece[] = [];
  measured.forEach(({ el, r, w, h }) => {
    if (!w || !h || !r.width || !r.height) return; // hidden (e.g. the tags below xl)
    const c = { x: r.left + r.width / 2 - hr.left, y: r.top + r.height / 2 - hr.top };
    const g = grabPoint(c, w);
    if (!inView(c) || !inView(g)) return; // below the first screen: left in place
    const zero = { x: 0, y: 0 };
    const drifts = !!column?.contains(el);
    pieces.push({ el, keep: el.hasAttribute("data-phone-float"), d: displacementFor(pieces.length), c, g, drifts, from: zero, ctrl: zero, grab: 0, release: 0 });
  });
  if (!pieces.length) return null;
  pieces.forEach((p) => (p.parent = pieces.find((q) => q !== p && q.el.contains(p.el))));
  const route = () =>
    pieces.forEach((p, i) => {
      const end = displacedHold(p);
      p.from = entryPoint(end, view, i);
      p.ctrl = controlPoint(p.from, end, i);
    });
  route();

  // ---- Write ----
  const plan = schedule(pieces.length);
  const { layer, cursors } = makeLayer(hero, plan.cursors);
  const els = pieces.map((p) => p.el);
  let signature = layoutSignature(hero, els);

  const tl = gsap.timeline({ paused: true });
  // Column drift first, so in every render it is updated before the cursors read it.
  if (column) tl.fromTo(column, { y: DRIFT.y, opacity: DRIFT.opacity }, { y: 0, opacity: 1, duration: plan.total, ease: "none" }, 0);
  pieces.forEach((p, i) => {
    const cur = cursors[i % plan.cursors];
    const follow = () => cur.place(handle(p, column));
    const s = i * plan.gap;
    const g = s + TIMING.approach;
    const r = g + TIMING.grab + TIMING.drag;
    p.grab = g;
    p.release = r;
    const proxy = { t: 0 };

    tl.fromTo(p.el, { x: p.d.x, y: p.d.y, rotation: p.d.rotation }, { x: p.d.x, y: p.d.y, rotation: p.d.rotation, duration: 0 }, 0);

    // Approach: in from outside the hero on a curve, fading in.
    tl.to(proxy, { t: 1, duration: TIMING.approach, ease: "power2.inOut", onUpdate: () => cur.place(quad(p.from, p.ctrl, handle(p, column), proxy.t)) }, s);
    tl.fromTo(cur.el, { autoAlpha: 0, scale: 1 }, { autoAlpha: 1, duration: 0.15, ease: "none", immediateRender: false }, s);
    // The label never shows part-faded (its text would drop below AA contrast, and a scroll can stop
    // mid-fade): it appears once the cursor is fully opaque and hides as the release fade begins.
    const tag = cur.el.querySelector<HTMLElement>(".hero-cursor-label");
    if (tag) {
      tl.set(tag, { visibility: "visible" }, s + 0.15);
      tl.set(tag, { visibility: "hidden" }, r);
    }

    // Grab: the cursor presses (0.9), the piece lifts.
    tl.to(cur.el, { scale: 0.9, duration: TIMING.grab, ease: "power2.out" }, g);
    tl.to(p.el, { y: p.d.y - TIMING.lift, duration: TIMING.grab, ease: "power2.out", onUpdate: follow }, g);

    // Drag home, with a small overshoot.
    tl.to(p.el, { x: 0, y: -TIMING.lift, rotation: 0, duration: TIMING.drag, ease: DRAG_EASE, onUpdate: follow }, g + TIMING.grab);

    // Release: the piece settles, the cursor lets go and fades.
    tl.to(p.el, { y: 0, duration: TIMING.release, ease: "power2.out", onUpdate: follow }, r);
    tl.to(cur.el, { scale: 1, autoAlpha: 0, duration: TIMING.release, ease: "power1.out" }, r);
  });

  // Identity line: carried in like the other pieces; once it has landed (release settled) its words rise
  // from their masks. If it is not a piece (below the first screen), they rise after the name lines.
  // Reverses with everything else.
  const words = Array.from(hero.querySelectorAll<HTMLElement>("[data-identity-word]"));
  if (words.length) {
    const identity = pieces.find((p) => p.el.hasAttribute("data-hero-identity"));
    const at = identity
      ? identity.release + TIMING.release
      : (pieces.filter((p) => p.el.hasAttribute("data-hero-line")).at(-1)?.release ?? 0);
    tl.fromTo(words, { yPercent: REVEAL.from }, { yPercent: 0, duration: REVEAL.duration, stagger: REVEAL.stagger, ease: REVEAL.ease }, at);
  }

  // Rest states. At 1 the pieces are cleared to their untouched layout; below 1 they are layers.
  let atRest = false;
  // GSAP's cache is set to zero and only the inline transform is dropped (nothing is re-read from
  // the DOM), so the next scrub frame continues from exactly the same values in both directions.
  const toRest = () => {
    if (column) {
      gsap.set(column, { y: 0, opacity: 1 });
      column.style.transform = "";
      column.style.opacity = "";
    }
    gsap.set(words, { yPercent: 0 });
    words.forEach((w) => (w.style.transform = ""));
    pieces.forEach((p) => {
      p.el.style.willChange = "";
      gsap.set(p.el, { x: 0, y: 0, rotation: 0 });
      if (!p.keep) p.el.style.transform = "";
    });
  };
  const onProgress = (prog: number) => {
    const rest = prog >= 1;
    if (rest !== atRest) {
      atRest = rest;
      if (rest) toRest();
      else pieces.forEach((p) => (p.el.style.willChange = "transform"));
    }
    // Grabbed (lift shadow) is a state of the playhead, so it is right in both directions.
    const t = tl.time();
    pieces.forEach((p) => {
      const on = !rest && t >= p.grab && t < p.release;
      if (on !== p.el.hasAttribute("data-grabbed")) p.el.toggleAttribute("data-grabbed", on);
    });
    onRender?.(prog);
  };

  const drive = driveByScroll(tl, hero, {
    play,
    onRender: onProgress,
    onLoaded: () => {
      played = true;
      unlistenLoad();
      onLoaded?.();
    },
  });

  // Re-read where each piece's untransformed box is now (fonts settling, reflow): one batch of reads.
  const remeasure = () => {
    const h = hero.getBoundingClientRect();
    const boxes = pieces.map((p) => ({ r: p.el.getBoundingClientRect(), w: p.el.offsetWidth }));
    view = { left: 0, top: 0, right: Math.min(h.width, window.innerWidth), bottom: Math.min(h.height, window.innerHeight) };
    const dy = drift(column);
    pieces.forEach((p, i) => {
      const { r, w } = boxes[i];
      if (!r.width) return;
      p.c = unplace({ x: r.left + r.width / 2 - h.left, y: r.top + r.height / 2 - h.top - (p.drifts ? dy : 0) }, p);
      p.g = grabPoint(p.c, w);
    });
    route();
  };

  // ---- Load play only: click or key skips it; a press on a control holds it and skips on release ----
  const onSkip = (e: Event) => {
    const target = e.target as Element | null;
    if (e.type === "pointerdown" && target?.closest?.(INTERACTIVE)) {
      drive.holdLoad("press", true);
      return;
    }
    drive.finishLoad();
  };
  const onRelease = () => drive.held.has("press") && drive.finishLoad();

  // ---- Off screen during the load play: hold; back within 2 s resumes, longer finishes it ----
  let offscreenSince = 0;
  const io =
    play && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          if (!entry) return;
          if (!entry.isIntersecting) {
            if (!drive.held.has("offscreen")) offscreenSince = performance.now();
            drive.holdLoad("offscreen", true);
          } else if (drive.held.has("offscreen")) {
            drive.holdLoad("offscreen", false);
            if (performance.now() - offscreenSince > OFFSCREEN_SNAP_MS) drive.finishLoad();
          }
        })
      : null;

  // ---- Hidden tab: hold the load play, resume when visible ----
  const onVisibility = () => drive.holdLoad("hidden", document.hidden);

  // ---- Resize / rotation: re-read the layout; a changed layout also ends the load play ----
  let resizeFrame = 0;
  const onResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const next = layoutSignature(hero, els);
      if (next !== signature) {
        signature = next;
        drive.finishLoad();
      }
      remeasure();
    });
  };
  // Size changes without a window resize (web fonts arriving): re-read the targets, keep going.
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => remeasure()) : null;

  let loadListening = false;
  if (play) {
    loadListening = true;
    SKIP_EVENTS.forEach((t) => window.addEventListener(t, onSkip, { passive: true, capture: true }));
    window.addEventListener("pointerup", onRelease, true);
    window.addEventListener("pointercancel", onRelease, true);
    document.addEventListener("visibilitychange", onVisibility);
    io?.observe(hero);
  }
  function unlistenLoad() {
    if (!loadListening) return;
    loadListening = false;
    SKIP_EVENTS.forEach((t) => window.removeEventListener(t, onSkip, true));
    window.removeEventListener("pointerup", onRelease, true);
    window.removeEventListener("pointercancel", onRelease, true);
    document.removeEventListener("visibilitychange", onVisibility);
    io?.disconnect();
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  els.forEach((el) => ro?.observe(el));

  let destroyed = false;
  return {
    timeline: tl,
    layer,
    drive,
    skip: () => drive.finishLoad(),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      if (tl.time() > 0.05) played = true; // a sequence that was under way does not start over
      unlistenLoad();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      cancelAnimationFrame(resizeFrame);
      ro?.disconnect();
      drive.kill();
      tl.kill();
      pieces.forEach((p) => {
        gsap.killTweensOf(p.el);
        p.el.removeAttribute("data-grabbed");
      });
      if (column) gsap.killTweensOf(column);
      toRest();
      layer.remove();
    },
  };
}
