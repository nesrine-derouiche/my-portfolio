import { describe, it, expect } from "vitest";
import { MAX_SCALE, easeToward, waveScale } from "./name-wave";

describe("Footer name wave", () => {
  const reach = 0.9 * 160; // 0.9 em at the 160 px desktop size

  it("gives the closest letter the largest scale (1.12) and falls off smoothly with distance to rest", () => {
    expect(waveScale(0, reach)).toBeCloseTo(MAX_SCALE, 6);
    expect(MAX_SCALE).toBeLessThanOrEqual(1.12);
    let prev = Infinity;
    for (let d = 0; d <= reach * 1.5; d += 2) {
      const s = waveScale(d, reach);
      expect(s).toBeLessThanOrEqual(prev);
      expect(s).toBeGreaterThanOrEqual(1);
      prev = s;
    }
    expect(waveScale(reach, reach)).toBe(1);
    expect(waveScale(reach * 3, reach)).toBe(1);
    // soft wave: a neighbour half the reach away is about half-way
    expect(waveScale(reach / 2, reach)).toBeCloseTo(1.06, 3);
  });

  it("eases toward the target (no snap) and is frame-rate independent", () => {
    const one = easeToward(1, MAX_SCALE, 1 / 60);
    expect(one - 1).toBeCloseTo(0.15 * 0.12, 6); // 15% of the way in one frame
    let a = 1;
    for (let i = 0; i < 4; i++) a = easeToward(a, MAX_SCALE, 1 / 120);
    let b = 1;
    for (let i = 0; i < 2; i++) b = easeToward(b, MAX_SCALE, 1 / 60);
    expect(a).toBeCloseTo(b, 6);
  });

  it("settles back to rest within about 0.6 s after the pointer leaves, from the largest scale", () => {
    let s = MAX_SCALE;
    let t = 0;
    while (s !== 1) {
      s = easeToward(s, 1, 1 / 60);
      t += 1 / 60;
    }
    expect(t).toBeLessThanOrEqual(0.62);
    expect(t).toBeGreaterThan(0.4); // eased, not a snap
  });

  it("a fast sweep across the name and back leaves no letter in a large state", () => {
    // 17 letters, 70 px apart; the pointer crosses 1200 px in 0.15 s, back in 0.15 s, then leaves
    const cx = Array.from({ length: 17 }, (_, i) => 35 + i * 70);
    const scale = cx.map(() => 1);
    const dt = 1 / 60;
    const frames = Math.round(0.15 / dt);
    const path = [...Array.from({ length: frames }, (_, f) => (f / frames) * 1200), ...Array.from({ length: frames }, (_, f) => 1200 - (f / frames) * 1200)];
    for (const x of path)
      cx.forEach((c, i) => {
        scale[i] = easeToward(scale[i], waveScale(Math.abs(x - c), reach), dt);
        expect(scale[i]).toBeLessThanOrEqual(MAX_SCALE);
      });
    for (let f = 0; f < 36; f++) cx.forEach((_, i) => (scale[i] = easeToward(scale[i], 1, dt))); // 0.6 s after leaving
    for (const s of scale) expect(s).toBe(1);
  });
});
