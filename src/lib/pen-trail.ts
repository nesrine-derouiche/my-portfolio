/**
 * Pen-trail cursor engine: a smoothed ink stroke that follows the pointer, fades out by
 * age and has a faint offset "echo" pass. Pure helpers are exported for tests; PenTrail
 * owns one canvas and its own requestAnimationFrame loop (independent of GSAP).
 */

export type TrailPoint = { x: number; y: number; t: number; w: number; start: boolean };
export type Vec = { x: number; y: number };

export const TRAIL = {
  /** ms a point stays visible while the pointer keeps moving (the tail fades by age) */
  life: 1400,
  /** ms for the whole stroke to fade once the pen stops adding points (reference: ~0.8 s) */
  idleFade: 800,
  /** hard cap on stored points; the oldest go first (~1.6 s at 120 Hz) */
  maxPoints: 200,
  /** pen follow per 60fps frame (0..1): lower = more drag behind the pointer */
  follow: 0.38,
  /** stroke width at the head, CSS px */
  width: 2.8,
  /** echo: offset in CSS px, width factor */
  echoOffset: { x: 1.6, y: 1.3 },
  echoWidth: 0.6,
  /** over a "quiet" area (the More work index, whose preview card follows the pointer) the
   *  tail keeps this fraction of its life, so the card leads and the pen stays a short nib */
  quietLife: 0.4,
} as const;

/** Subtle speed response: slow = slightly thicker, fast = slightly thinner. speed in px/ms. */
export function widthForSpeed(speed: number, base: number = TRAIL.width): number {
  const f = 1.15 - Math.min(speed, 3) * 0.12; // 1.15 at rest .. 0.79 at 3 px/ms
  return base * Math.max(0.8, Math.min(1.15, f));
}

/** Opacity and width factor for a point of the given age (0 = new, life = gone). */
export function fadeFor(age: number, life: number = TRAIL.life): { alpha: number; width: number } {
  const k = Math.max(0, 1 - age / life);
  return { alpha: Math.pow(k, 0.8), width: 0.55 + 0.45 * k };
}

/** Whole-stroke opacity `since` ms after the last new point: 1 while drawing, 0 after `idleFade`. */
export function idleFadeFor(since: number, idleFade: number = TRAIL.idleFade): number {
  const k = Math.max(0, Math.min(1, 1 - since / idleFade));
  return k * k * (3 - 2 * k);
}

/** Drop points older than `life` and keep at most `max` (oldest first). Mutates and returns. */
export function prune(points: TrailPoint[], now: number, life: number = TRAIL.life, max: number = TRAIL.maxPoints) {
  let drop = 0;
  while (drop < points.length && now - points[drop].t >= life) drop++;
  if (points.length - drop > max) drop = points.length - max;
  if (drop) points.splice(0, drop);
  if (points.length) points[0].start = true; // the new tail starts a stroke
  return points;
}

/**
 * Smoothing: quadratic curves through the midpoints of consecutive samples, with each
 * sample as the control point. Consecutive curves share a tangent at the midpoints, so
 * the stroke has no corners however coarse the input. Returns one segment per sample.
 */
export function curveSegments(pts: Vec[]): Array<{ from: Vec; ctrl: Vec; to: Vec }> {
  const n = pts.length;
  if (n < 2) return [];
  const mid = (a: Vec, b: Vec) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const segs = [];
  for (let i = 0; i < n - 1; i++) {
    const from = i === 0 ? pts[0] : mid(pts[i - 1], pts[i]);
    const to = i === n - 2 ? pts[n - 1] : mid(pts[i], pts[i + 1]);
    const ctrl = i === 0 ? mid(pts[0], pts[1]) : pts[i];
    segs.push({ from, ctrl, to });
  }
  return segs;
}

/** Sample the smoothed path (for tests / measurement): `steps` points per curve. */
export function smoothPath(pts: Vec[], steps = 8): Vec[] {
  const out: Vec[] = [];
  for (const { from, ctrl, to } of curveSegments(pts)) {
    for (let s = out.length ? 1 : 0; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      out.push({ x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x, y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y });
    }
  }
  return out;
}

type Raf = { request: (cb: (t: number) => void) => number; cancel: (id: number) => void };

export type PenTrailOptions = {
  /** stroke colour as an HSL triplet ("5 65% 42%") */
  color: () => string;
  /** echo opacity relative to the main stroke */
  echoAlpha?: () => number;
  raf?: Raf;
  now?: () => number;
};

export class PenTrail {
  readonly canvas: HTMLCanvasElement;
  readonly points: TrailPoint[] = [];
  private ctx: CanvasRenderingContext2D | null;
  private target: Vec = { x: 0, y: 0 };
  private pen: Vec = { x: 0, y: 0 };
  private lifted = true;
  private frame = 0;
  private last = 0;
  private dpr = 1;
  private colorValue: string;
  private echoAlphaValue: number;
  private raf: Raf;
  private now: () => number;
  /** 0..1 eased emphasis for links/buttons and for pressing */
  hover = 0;
  press = 0;
  hoverTarget = 0;
  pressTarget = 0;
  /** 0..1 eased: shorter tail over [data-trail="quiet"] areas */
  quiet = 0;
  quietTarget = 0;

  /** Current tail life in ms (shortened while quiet). */
  get life() {
    return TRAIL.life * (1 - (1 - TRAIL.quietLife) * this.quiet);
  }

  constructor(private opts: PenTrailOptions) {
    this.raf = opts.raf ?? { request: (cb) => requestAnimationFrame(cb), cancel: (id) => cancelAnimationFrame(id) };
    this.now = opts.now ?? (() => performance.now());
    this.canvas = document.createElement("canvas");
    this.canvas.className = "pen-trail";
    this.canvas.setAttribute("aria-hidden", "true");
    this.canvas.style.pointerEvents = "none";
    this.ctx = this.canvas.getContext("2d");
    this.colorValue = opts.color();
    this.echoAlphaValue = opts.echoAlpha?.() ?? 0.3;
    this.resize();
  }

  get running() {
    return this.frame !== 0;
  }

  get color() {
    return this.colorValue;
  }

  /** Re-read theme values (theme switch); the next frame uses them. */
  refreshColor() {
    this.colorValue = this.opts.color();
    this.echoAlphaValue = this.opts.echoAlpha?.() ?? this.echoAlphaValue;
    if (!this.running) this.draw(this.now());
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.draw(this.now()); // a resize clears the bitmap; redraw the live stroke at once
  }

  /** Raw pointer position (viewport coords). */
  move(x: number, y: number) {
    this.target = { x, y };
    if (this.lifted) {
      this.pen = { x, y };
      this.lifted = false;
      this.points.push({ x, y, t: this.now(), w: widthForSpeed(0), start: true });
    }
    this.start();
  }

  /** Pointer left the window: the next move starts a new stroke. */
  lift() {
    this.lifted = true;
  }

  /** Drop every stroke and stop (scroll, hidden tab). */
  clear() {
    this.points.length = 0;
    this.pen = { ...this.target };
    this.lifted = true;
    this.draw(this.now());
    this.stop();
  }

  start() {
    if (this.frame) return;
    this.last = this.now();
    this.frame = this.raf.request(this.tick);
  }

  stop() {
    if (this.frame) this.raf.cancel(this.frame);
    this.frame = 0;
  }

  destroy() {
    this.stop();
    this.canvas.remove();
  }

  /** One frame: advance the pen, sample, fade, draw. Returns false once idle (loop stops). */
  step(now: number): boolean {
    const dt = Math.min(64, Math.max(1, now - this.last));
    this.last = now;
    const ratio = dt / (1000 / 60);
    const ease = (f: number) => 1 - Math.pow(1 - f, ratio);
    this.hover += (this.hoverTarget - this.hover) * ease(0.2);
    this.press += (this.pressTarget - this.press) * ease(0.35);
    this.quiet += (this.quietTarget - this.quiet) * ease(0.12);

    if (!this.lifted) {
      const k = ease(TRAIL.follow);
      const nx = this.pen.x + (this.target.x - this.pen.x) * k;
      const ny = this.pen.y + (this.target.y - this.pen.y) * k;
      const dist = Math.hypot(nx - this.pen.x, ny - this.pen.y);
      if (dist > 0.4) {
        const emphasis = 1 + 0.35 * this.hover + 0.45 * this.press;
        this.points.push({ x: nx, y: ny, t: now, w: widthForSpeed(dist / dt) * emphasis, start: false });
      }
      this.pen = { x: nx, y: ny };
    }
    prune(this.points, now, this.life);
    const lastT = this.points.length ? this.points[this.points.length - 1].t : now;
    if (now - lastT >= TRAIL.idleFade) this.points.length = 0; // stopped: the whole stroke is gone
    this.draw(now);
    const settled = Math.hypot(this.target.x - this.pen.x, this.target.y - this.pen.y) < 0.4;
    return this.points.length > 0 || !settled;
  }

  private tick = (t: number) => {
    this.frame = 0;
    if (this.step(this.now())) this.frame = this.raf.request(this.tick);
    void t;
  };

  private draw(now: number) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.points.length < 2) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.lineCap = "butt"; // segments meet exactly at the curve midpoints: no overlap dots
    ctx.lineJoin = "round";
    const color = `hsl(${this.colorValue})`;
    ctx.strokeStyle = color;
    const brighten = 1 + 0.25 * this.hover;
    const idle = idleFadeFor(now - this.points[this.points.length - 1].t);
    // Echo first (under the main stroke), then the main stroke.
    this.pass(ctx, now, TRAIL.echoOffset, TRAIL.echoWidth, this.echoAlphaValue * idle);
    this.pass(ctx, now, { x: 0, y: 0 }, 1, Math.min(1, 0.9 * brighten) * idle);
  }

  private pass(ctx: CanvasRenderingContext2D, now: number, off: Vec, wScale: number, aScale: number) {
    // Split into strokes at `start` points, then draw each curve segment with its own width/alpha.
    let from = 0;
    for (let i = 1; i <= this.points.length; i++) {
      if (i === this.points.length || this.points[i].start) {
        this.strokeRun(ctx, now, from, i, off, wScale, aScale);
        from = i;
      }
    }
  }

  private strokeRun(
    ctx: CanvasRenderingContext2D,
    now: number,
    a: number,
    b: number,
    off: Vec,
    wScale: number,
    aScale: number,
  ) {
    const run = this.points.slice(a, b);
    const segs = curveSegments(run.map((p) => ({ x: p.x + off.x, y: p.y + off.y })));
    segs.forEach((s, i) => {
      const p = run[i + 1];
      const f = fadeFor(now - p.t, this.life);
      if (f.alpha <= 0.01) return;
      ctx.globalAlpha = f.alpha * aScale;
      ctx.lineWidth = p.w * f.width * wScale;
      ctx.beginPath();
      ctx.moveTo(s.from.x, s.from.y);
      ctx.quadraticCurveTo(s.ctrl.x, s.ctrl.y, s.to.x, s.to.y);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
}
