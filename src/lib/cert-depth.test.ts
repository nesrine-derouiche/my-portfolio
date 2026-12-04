import { describe, it, expect } from "vitest";
import { depthFor, dwell, counterLabel, NEIGHBOURS } from "./cert-depth";

const N = 14;
// Card layout for a scroll position s (0 … N−1), as Certifications renders it
const layout = (s: number) => Array.from({ length: N }, (_, i) => depthFor(i - dwell(s)));

describe("certificate depth stack", () => {
  it("gives the same card positions at equal progress, scrubbing forward or in reverse", () => {
    const steps = Array.from({ length: 261 }, (_, k) => (k / 260) * (N - 1));
    const forward = steps.map(layout);
    const reverse = [...steps].reverse().map(layout).reverse();
    expect(reverse).toEqual(forward);
  });

  it("moves the focus monotonically, with a hold at every card", () => {
    let last = -1;
    for (let s = 0; s <= N - 1; s += 0.01) {
      const f = dwell(s);
      expect(f).toBeGreaterThanOrEqual(last - 1e-9);
      last = f;
    }
    for (let i = 0; i < N; i++) expect(dwell(i)).toBe(i);
    expect(dwell(2.2)).toBe(2);
    expect(dwell(2.8)).toBe(3);
  });

  it("shows the focused card full size, sharp and opaque; neighbours recede", () => {
    expect(depthFor(0)).toMatchObject({ x: 0, y: 0, z: 0, opacity: 1, blur: 0, interactive: true });
    const [a, b, c] = [1, 2, 3].map(depthFor);
    expect(a.z).toBeGreaterThan(b.z);
    expect(b.z).toBeGreaterThan(c.z);
    expect(a.opacity).toBeGreaterThan(b.opacity);
    expect(a.blur).toBeLessThan(b.blur);
    expect(a.zIndex).toBeGreaterThan(b.zIndex);
    expect(a.interactive).toBe(false);
  });

  it("blurs only the three neighbours either side of the focus", () => {
    for (let d = NEIGHBOURS + 0.01; d < N; d += 0.25) expect(depthFor(d).blur).toBe(0);
    expect(depthFor(NEIGHBOURS).blur).toBeGreaterThan(0);
    // A card that has passed is gone (opacity 0, no blur) before it is half a step away
    expect(depthFor(-0.5)).toMatchObject({ opacity: 0, blur: 0 });
    // At any scroll position at most 3 cards either side carry a blur
    for (let s = 0; s <= N - 1; s += 0.05) expect(layout(s).filter((c) => c.blur > 0).length).toBeLessThanOrEqual(2 * NEIGHBOURS);
  });

  it("labels the counter with the focused card", () => {
    expect(counterLabel(0, N)).toBe("01 / 14");
    expect(counterLabel(2.4, N)).toBe("03 / 14");
    expect(counterLabel(13, N)).toBe("14 / 14");
  });
});
