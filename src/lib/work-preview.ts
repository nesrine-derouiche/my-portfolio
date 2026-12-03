/**
 * "More work" floating preview: maths and the follow loop. Desktop fine pointer with motion only
 * (WorkIndex decides). The card trails the pointer with a per-frame lerp, never snaps, leans a
 * little with horizontal speed, stays inside the visible band between the header and the
 * footer, and flips to the other side of the pointer near an edge. Transform only.
 */

export const PREVIEW = {
  /** follow per 60fps frame (brief: 0.12–0.18) */
  lerp: 0.15,
  /** the box every preview image is fitted into, CSS px */
  box: { w: 360, h: 260 },
  /** gap between pointer and card */
  offset: 28,
  /** minimum distance from the viewport edges */
  margin: 16,
  /** lean in degrees at most, and per px of lag */
  maxTilt: 5,
  tiltPerPx: 0.035,
  /** grace before hiding after the pointer leaves the index (no flicker at row gaps) */
  hideDelay: 140,
} as const;

export type Size = { w: number; h: number };
export type Bounds = { left: number; top: number; right: number; bottom: number };

/** Fit an image of intrinsic size w×h inside `box`, keeping its aspect ratio. */
export function fitBox(w: number, h: number, box: Size = PREVIEW.box): Size {
  const k = Math.min(box.w / w, box.h / h);
  return { w: Math.round(w * k), h: Math.round(h * k) };
}

/**
 * Top-left of a w×h card for a pointer at (px, py): to the right of the pointer and centred on
 * it vertically; flipped to the left when it would cross the right edge; then clamped inside
 * `bounds` (which already exclude header, footer and margins).
 */
export function placeCard(px: number, py: number, size: Size, bounds: Bounds, offset: number = PREVIEW.offset) {
  let x = px + offset;
  const flipX = x + size.w > bounds.right;
  if (flipX) x = px - offset - size.w;
  let y = py - size.h / 2;
  const clamp = (v: number, lo: number, hi: number) => (hi < lo ? lo : Math.max(lo, Math.min(hi, v)));
  x = clamp(x, bounds.left, bounds.right - size.w);
  y = clamp(y, bounds.top, bounds.bottom - size.h);
  return { x, y, flipX };
}

/** Frame-rate independent lerp factor: `k` per 60fps frame, for a frame of `dt` ms. */
export function lerpFactor(k: number, dt: number) {
  return 1 - Math.pow(1 - k, Math.min(4, Math.max(0.25, dt / (1000 / 60))));
}

type Raf = { request: (cb: FrameRequestCallback) => number; cancel: (id: number) => void };

/**
 * Drives one card element. `aim` sets where the card should go (already placed and clamped);
 * the loop eases toward it and stops once settled. `jump` places it at once (first show).
 */
export class Follower {
  x = 0;
  y = 0;
  tilt = 0;
  private tx = 0;
  private ty = 0;
  private frame = 0;
  private last = 0;
  private raf: Raf;
  private now: () => number;

  constructor(
    private el: HTMLElement,
    opts: { raf?: Raf; now?: () => number } = {},
  ) {
    this.raf = opts.raf ?? { request: (cb) => requestAnimationFrame(cb), cancel: (id) => cancelAnimationFrame(id) };
    this.now = opts.now ?? (() => performance.now());
  }

  get running() {
    return this.frame !== 0;
  }

  aim(x: number, y: number) {
    this.tx = x;
    this.ty = y;
    if (!this.frame) {
      this.last = this.now();
      this.frame = this.raf.request(this.tick);
    }
  }

  jump(x: number, y: number) {
    this.stop();
    this.x = this.tx = x;
    this.y = this.ty = y;
    this.tilt = 0;
    this.write();
  }

  /** One frame; returns false once settled. */
  step(now: number): boolean {
    const dt = Math.max(1, now - this.last);
    this.last = now;
    const k = lerpFactor(PREVIEW.lerp, dt);
    const dx = this.tx - this.x;
    this.x += dx * k;
    this.y += (this.ty - this.y) * k;
    const lean = Math.max(-PREVIEW.maxTilt, Math.min(PREVIEW.maxTilt, dx * PREVIEW.tiltPerPx));
    this.tilt += (lean - this.tilt) * k;
    const settled = Math.abs(this.tx - this.x) < 0.3 && Math.abs(this.ty - this.y) < 0.3 && Math.abs(this.tilt) < 0.05;
    if (settled) {
      this.x = this.tx;
      this.y = this.ty;
      this.tilt = 0;
    }
    this.write();
    return !settled;
  }

  stop() {
    if (this.frame) this.raf.cancel(this.frame);
    this.frame = 0;
  }

  private tick = () => {
    this.frame = 0;
    if (this.step(this.now())) this.frame = this.raf.request(this.tick);
  };

  private write() {
    this.el.style.transform = `translate3d(${this.x.toFixed(2)}px, ${this.y.toFixed(2)}px, 0) rotate(${this.tilt.toFixed(3)}deg)`;
  }
}
