/**
 * Hero "assembly": on desktop the hero's pieces start slightly out of place and simulated
 * demo cursors (Figma-style, neutral labels, no real people) drag each one home.
 *
 * Only transforms and opacity are animated. Final positions are the untouched layout: every
 * displacement goes back to exactly 0 and is cleared at the end. The cursors live in one fixed,
 * aria-hidden, pointer-events:none layer and never dispatch pointer events (so the pen trail,
 * which listens to real pointer moves only, never draws for them).
 */
import { gsap } from "@/lib/gsap";

/** Set to false to turn the sequence off: the hero then uses the plain fade-up entrance. */
export const HERO_ASSEMBLY_ENABLED = true;

/** The cursor sequence needs room and a real mouse: 768px+ with a fine, hovering pointer. */
export const CURSOR_MEDIA = "(min-width: 768px) and (hover: hover) and (pointer: fine)";

/** Pieces in the order the cursors take them (DOM order differs: the phone panel comes first). */
export const PIECES = ["[data-hero-badge]", "[data-hero-line]", "[data-hero-in]", "[data-hero-phone]", "[data-phone-float]"];

/** Demo cursor labels: roles only, never names. A fourth cursor (if any) has no label. */
export const LABELS = ["Designer", "Engineer", "Reviewer"] as const;

/** Seconds. One piece = approach + grab + drag + release; pieces start `gap` apart. */
export const TIMING = {
  approach: 0.68,
  grab: 0.1,
  drag: 0.54,
  release: 0.18,
  /** target length of the whole assembly (the scramble follows it) */
  total: 5.1,
  gapMin: 0.4,
  gapMax: 0.7,
  /** px the held piece lifts */
  lift: 4,
} as const;

export const ITEM_DURATION = TIMING.approach + TIMING.grab + TIMING.drag + TIMING.release;

/** Overshoot of the drag ease: back.out(0.6) peaks ~1.25% past the target (limit 2%). */
export const DRAG_EASE = "back.out(0.6)";

/** Hero off screen for longer than this (ms): snap to the final layout instead of resuming. */
export const OFFSCREEN_SNAP_MS = 2000;

/** Same skip inputs as the intro: click, key, wheel, touch. */
export const SKIP_EVENTS = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/** Pressing one of these holds the sequence still; it skips on release, so the click lands where it began. */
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
  /** untransformed centre and hold point, viewport coords */
  c: Vec;
  g: Vec;
  /** the piece this one sits inside (the tags ride on the phone), if any */
  parent?: Piece;
};

type Cursor = { el: HTMLElement; place: (p: Vec) => void };

export type Assembly = {
  timeline: gsap.core.Timeline;
  layer: HTMLElement;
  /** jump to the final layout at once (cursors fade out) */
  skip: () => void;
  /** pause reasons in effect ("offscreen", "hidden", "press") */
  readonly paused: ReadonlySet<string>;
  /** undo everything without calling onDone (unmount / breakpoint change) */
  destroy: () => void;
  readonly done: boolean;
};

let played = false;

/** True once a sequence has run (or been skipped) on this page load: it never replays. */
export function assemblyPlayed() {
  return played;
}

/** Test hook. */
export function resetAssemblyForTests() {
  played = false;
}

/** Mobile / touch fallback: fade and rise, no cursors, no hover. 8 pieces finish in 1.4 s (< 2 s). */
export const FADE = { rise: 12, duration: 0.7, stagger: 0.1 } as const;

/** Pieces for the fade-up: the tags ride along with the phone instead of moving on their own. */
export function fadePieces(hero: HTMLElement): HTMLElement[] {
  return collectPieces(hero).filter((el) => !el.hasAttribute("data-phone-float"));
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

function makeLayer(count: number): { layer: HTMLElement; cursors: Cursor[] } {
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
  document.body.appendChild(layer);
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

/** Current hold point of a piece, following its own and its parent's live transforms. */
function handle(p: Piece): Vec {
  return place(p.g, p);
}

/**
 * Start the sequence on `hero`. Reads every layout value in one batch, then writes. Returns null
 * when there is nothing to assemble (already played, or no piece on screen).
 */
export function createAssembly(hero: HTMLElement, onDone: () => void): Assembly | null {
  if (played) return null;

  // ---- Read (one batch, before any write) ----
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const hr = hero.getBoundingClientRect();
  const view: Box = { left: Math.max(0, hr.left), top: Math.max(0, hr.top), right: Math.min(vw, hr.right), bottom: Math.min(vh, hr.bottom) };
  const measured = collectPieces(hero).map((el) => {
    const r = el.getBoundingClientRect();
    return { el, r, w: el.offsetWidth, h: el.offsetHeight };
  });

  const onScreen = (p: Vec) => p.x >= 0 && p.x <= vw && p.y >= 0 && p.y <= vh;
  const pieces: Piece[] = [];
  measured.forEach(({ el, r, w, h }) => {
    if (!w || !h || !r.width || !r.height) return; // hidden (e.g. the tags below xl)
    const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const g = grabPoint(c, w);
    if (!onScreen(c) || !onScreen(g)) return; // below the fold: left in place
    pieces.push({ el, keep: el.hasAttribute("data-phone-float"), d: displacementFor(pieces.length), c, g });
  });
  if (!pieces.length) return null;
  pieces.forEach((p) => (p.parent = pieces.find((q) => q !== p && q.el.contains(p.el))));

  // ---- Write ----
  const plan = schedule(pieces.length);
  const { layer, cursors } = makeLayer(plan.cursors);
  pieces.forEach((p) => {
    p.el.style.willChange = "transform";
    gsap.set(p.el, { x: p.d.x, y: p.d.y, rotation: p.d.rotation });
  });

  const els = pieces.map((p) => p.el);
  const signature = layoutSignature(hero, els);
  const paused = new Set<string>();
  const shift: Vec = { x: 0, y: 0 }; // how far the hero has moved since the start (scroll)
  let lastScroll = -Infinity;
  let offscreenSince = 0;

  let done = false;
  const reset = () => {
    pieces.forEach((p) => {
      gsap.killTweensOf(p.el);
      p.el.removeAttribute("data-grabbed");
      p.el.style.willChange = "";
      if (p.keep) gsap.set(p.el, { x: 0, y: 0, rotation: 0 });
      else gsap.set(p.el, { clearProps: "transform" });
    });
  };
  const finish = (fadeCursors: boolean) => {
    if (done) return;
    done = true;
    played = true;
    unlisten();
    tl.kill();
    reset();
    if (fadeCursors) gsap.to(layer, { autoAlpha: 0, duration: 0.15, ease: "none", onComplete: () => layer.remove() });
    else layer.remove();
    onDone();
  };

  // Re-read where each piece's untransformed box is now (fonts settling, reflow): one batch of reads.
  // Centre = box centre minus the live translate (rotation is about the centre, so it drops out).
  const remeasure = () => {
    const h = hero.getBoundingClientRect();
    shift.x = h.left - hr.left;
    shift.y = h.top - hr.top;
    const boxes = pieces.map((p) => ({ r: p.el.getBoundingClientRect(), w: p.el.offsetWidth }));
    pieces.forEach((p, i) => {
      const { r, w } = boxes[i];
      if (!r.width) return;
      p.c = unplace({ x: r.left + r.width / 2 - shift.x, y: r.top + r.height / 2 - shift.y }, p);
      p.g = grabPoint(p.c, w);
    });
  };

  const setPaused = (reason: string, on: boolean) => {
    if (on) paused.add(reason);
    else paused.delete(reason);
    tl.paused(paused.size > 0);
  };

  // ---- Skip: same inputs as the intro ----
  const onSkip = (e: Event) => {
    const target = e.target as Element | null;
    if (e.type === "pointerdown" && target?.closest?.(INTERACTIVE)) {
      setPaused("press", true); // hold still under the press; skip on release
      return;
    }
    finish(true);
  };
  const onRelease = () => paused.has("press") && finish(true);

  // ---- Off screen: pause; back within 2 s resumes, longer snaps to the end ----
  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          if (!entry) return;
          if (!entry.isIntersecting) {
            if (!paused.has("offscreen")) offscreenSince = performance.now();
            setPaused("offscreen", true);
          } else if (paused.has("offscreen")) {
            if (performance.now() - offscreenSince > OFFSCREEN_SNAP_MS) finish(false);
            else setPaused("offscreen", false);
          }
        })
      : null;

  // ---- Hidden tab: pause, resume when visible ----
  const onVisibility = () => setPaused("hidden", document.hidden);

  // ---- Resize / rotation: re-read the layout; if it changed, snap to the final layout ----
  let resizeFrame = 0;
  const onResize = () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (layoutSignature(hero, els) !== signature) finish(false);
      else remeasure();
    });
  };
  // Size changes without a window resize (web fonts arriving): re-read the targets, keep going.
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => !done && remeasure()) : null;

  // ---- Scroll: the layer follows the hero so cursors stay on their pieces ----
  const onScroll = () => {
    lastScroll = performance.now();
  };
  const track = () => {
    if (performance.now() - lastScroll > 1200) return; // smooth scrolling settles within ~1 s
    const h = hero.getBoundingClientRect();
    shift.x = h.left - hr.left;
    shift.y = h.top - hr.top;
    gsap.set(layer, { x: shift.x, y: shift.y });
  };

  SKIP_EVENTS.forEach((t) => window.addEventListener(t, onSkip, { passive: true, capture: true }));
  window.addEventListener("pointerup", onRelease, true);
  window.addEventListener("pointercancel", onRelease, true);
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  io?.observe(hero);
  els.forEach((el) => ro?.observe(el));
  function unlisten() {
    SKIP_EVENTS.forEach((t) => window.removeEventListener(t, onSkip, true));
    window.removeEventListener("pointerup", onRelease, true);
    window.removeEventListener("pointercancel", onRelease, true);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onResize);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    cancelAnimationFrame(resizeFrame);
    io?.disconnect();
    ro?.disconnect();
  }

  const tl = gsap.timeline({ onComplete: () => finish(false), onUpdate: track });
  pieces.forEach((p, i) => {
    const cur = cursors[i % plan.cursors];
    const follow = () => cur.place(handle(p));
    const s = i * plan.gap;
    const g = s + TIMING.approach;
    const r = g + TIMING.grab + TIMING.drag;
    const proxy = { t: 0 };
    let from: Vec = p.g;
    let ctrl: Vec = p.g;

    // Approach: in from outside the hero on a curve, fading in.
    tl.to(
      proxy,
      {
        t: 1,
        duration: TIMING.approach,
        ease: "power2.inOut",
        onStart: () => {
          const end = handle(p);
          from = entryPoint(end, view, i); // `view` and `end` share the start frame (layer follows scroll)
          ctrl = controlPoint(from, end, i);
        },
        onUpdate: () => cur.place(quad(from, ctrl, handle(p), proxy.t)),
      },
      s,
    );
    tl.fromTo(cur.el, { autoAlpha: 0, scale: 1 }, { autoAlpha: 1, duration: 0.15, ease: "none", immediateRender: false }, s);

    // Grab: the cursor presses (0.9), the piece lifts with a soft shadow.
    tl.call(() => p.el.setAttribute("data-grabbed", ""), undefined, g);
    tl.to(cur.el, { scale: 0.9, duration: TIMING.grab, ease: "power2.out" }, g);
    tl.to(p.el, { y: p.d.y - TIMING.lift, duration: TIMING.grab, ease: "power2.out", onUpdate: follow }, g);

    // Drag home, with a small overshoot.
    tl.to(p.el, { x: 0, y: -TIMING.lift, rotation: 0, duration: TIMING.drag, ease: DRAG_EASE, onUpdate: follow }, g + TIMING.grab);

    // Release: the piece settles, the cursor lets go and fades.
    tl.call(() => p.el.removeAttribute("data-grabbed"), undefined, r);
    tl.to(p.el, { y: 0, duration: TIMING.release, ease: "power2.out", onUpdate: follow }, r);
    tl.to(cur.el, { scale: 1, autoAlpha: 0, duration: TIMING.release, ease: "power1.out" }, r);
  });

  return {
    timeline: tl,
    layer,
    skip: () => finish(true),
    paused,
    destroy: () => {
      if (done) return;
      done = true;
      if (tl.time() > 0.05) played = true; // a sequence that was under way does not start over
      unlisten();
      tl.kill();
      reset();
      layer.remove();
    },
    get done() {
      return done;
    },
  };
}
