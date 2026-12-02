import { afterEach, describe, expect, it, vi } from "vitest";
import { PenTrail, TRAIL, fadeFor, idleFadeFor, prune, smoothPath, widthForSpeed, type TrailPoint, type Vec } from "./pen-trail";

/** Largest change of direction (degrees) between consecutive segments of a polyline. */
function maxTurn(pts: Vec[]): number {
  let max = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
    const b = Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
    let d = Math.abs(b - a);
    if (d > Math.PI) d = 2 * Math.PI - d;
    max = Math.max(max, (d * 180) / Math.PI);
  }
  return max;
}

/** Manual frame driver: lets a test step the loop and see whether it asked for another frame. */
function fakeClock() {
  let now = 0;
  const queue: Array<(t: number) => void> = [];
  return {
    now: () => now,
    raf: {
      request: (cb: (t: number) => void) => queue.push(cb),
      cancel: () => queue.splice(0),
    },
    pending: () => queue.length,
    frame(ms = 16) {
      now += ms;
      const cb = queue.shift();
      cb?.(now);
    },
  };
}

// jsdom has no 2D canvas; the engine skips drawing when the context is null.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
afterEach(() => vi.restoreAllMocks());

describe("pen trail smoothing", () => {
  it("joins coarse samples on a circle with curves that have no sharp corners", () => {
    const circle: Vec[] = Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return { x: 100 + 80 * Math.cos(a), y: 100 + 80 * Math.sin(a) };
    });
    expect(maxTurn(circle)).toBeGreaterThan(29); // the raw samples turn 30° per corner
    const smooth = smoothPath(circle, 8);
    expect(smooth.length).toBeGreaterThan(circle.length * 6);
    expect(maxTurn(smooth)).toBeLessThan(10);
  });

  it("varies width subtly with speed: slow is thicker, fast is thinner", () => {
    expect(widthForSpeed(0)).toBeGreaterThan(widthForSpeed(3));
    expect(widthForSpeed(0) / TRAIL.width).toBeLessThanOrEqual(1.15);
    expect(widthForSpeed(10) / TRAIL.width).toBeGreaterThanOrEqual(0.8 - 1e-9);
  });
});

describe("pen trail fade", () => {
  it("fades opacity and width with age and removes points after the set time", () => {
    expect(fadeFor(0).alpha).toBe(1);
    expect(fadeFor(TRAIL.life / 2).alpha).toBeLessThan(1);
    expect(fadeFor(TRAIL.life).alpha).toBe(0);
    const pts: TrailPoint[] = [0, 100, 200].map((t) => ({ x: t, y: 0, t, w: 2, start: false }));
    prune(pts, 100 + TRAIL.life);
    expect(pts.map((p) => p.t)).toEqual([200]);
    prune(pts, 200 + TRAIL.life);
    expect(pts).toHaveLength(0);
  });

  it("fades the whole stroke within the idle time once the pointer stops", () => {
    expect(idleFadeFor(0)).toBe(1);
    expect(idleFadeFor(TRAIL.idleFade / 2)).toBeCloseTo(0.5);
    expect(idleFadeFor(TRAIL.idleFade)).toBe(0);
    expect(TRAIL.idleFade).toBeLessThanOrEqual(1000);
  });

  it("keeps the buffer bounded", () => {
    const pts: TrailPoint[] = Array.from({ length: 500 }, (_, i) => ({ x: i, y: 0, t: 1000, w: 2, start: false }));
    prune(pts, 1000);
    expect(pts).toHaveLength(TRAIL.maxPoints);
    expect(pts[0].x).toBe(500 - TRAIL.maxPoints); // the oldest went first
  });
});

describe("pen trail loop", () => {
  it("stops requesting frames once the buffer is empty", () => {
    const clock = fakeClock();
    const trail = new PenTrail({ color: () => "0 0% 0%", raf: clock.raf, now: clock.now });
    trail.move(10, 10);
    trail.move(200, 120);
    expect(trail.running).toBe(true);
    for (let i = 0; i < 20; i++) clock.frame();
    expect(trail.points.length).toBeGreaterThan(1);
    // Pointer at rest: the stroke is gone within ~1 s (pen catch-up + idle fade), then the loop stops.
    let frames = 0;
    while (clock.pending() && frames < 200) {
      clock.frame();
      frames++;
    }
    expect(frames * 16).toBeLessThanOrEqual(1100);
    expect(trail.points).toHaveLength(0);
    expect(clock.pending()).toBe(0);
    expect(trail.running).toBe(false);
  });

  it("clear() empties the stroke and stops the loop (scroll, hidden tab)", () => {
    const clock = fakeClock();
    const trail = new PenTrail({ color: () => "0 0% 0%", raf: clock.raf, now: clock.now });
    trail.move(0, 0);
    trail.move(300, 0);
    for (let i = 0; i < 5; i++) clock.frame();
    trail.clear();
    expect(trail.points).toHaveLength(0);
    expect(trail.running).toBe(false);
  });

  it("re-reads its colour on refresh (theme switch)", () => {
    let value = "5 65% 42%";
    const trail = new PenTrail({ color: () => value });
    expect(trail.color).toBe("5 65% 42%");
    value = "5 65% 57%";
    trail.refreshColor();
    expect(trail.color).toBe("5 65% 57%");
  });

  it("makes a decorative, non-interactive canvas", () => {
    const trail = new PenTrail({ color: () => "0 0% 0%" });
    expect(trail.canvas.style.pointerEvents).toBe("none");
    expect(trail.canvas.getAttribute("aria-hidden")).toBe("true");
    expect(trail.canvas.hasAttribute("tabindex")).toBe(false);
  });
});
