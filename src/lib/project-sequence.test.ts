import { describe, it, expect } from "vitest";
import { applyStep, clearStep, shotFor, shotState, stepFor } from "./project-sequence";

const block = (n: number) => {
  const b = document.createElement("article");
  for (let i = 0; i < n; i++) b.appendChild(document.createElement("li")).setAttribute("data-shot", "");
  return b;
};
const states = (b: HTMLElement) => [...b.querySelectorAll<HTMLElement>("[data-shot]")].map((s) => s.dataset.state);

describe("featured sequence steps", () => {
  it("splits pin progress into 3 equal steps, clamped at both ends", () => {
    expect([-0.2, 0, 0.2, 0.33, 0.34, 0.6, 0.66, 0.67, 0.99, 1, 1.4].map((p) => stepFor(p, 3))).toEqual([0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2]);
    expect(stepFor(0.7, 1)).toBe(0);
  });

  it("reverse scroll visits the same steps as forward scroll", () => {
    const ps = Array.from({ length: 101 }, (_, i) => i / 100);
    const fwd = ps.map((p) => stepFor(p, 3));
    const rev = [...ps].reverse().map((p) => stepFor(p, 3)).reverse();
    expect(rev).toEqual(fwd);
    // and the block ends in the same state whichever way it arrived at a progress value
    const a = block(3);
    const b = block(3);
    [0, 0.9, 0.5].forEach((p) => applyStep(a, stepFor(p, 3)));
    [0.9, 0.2, 0.5].forEach((p) => applyStep(b, stepFor(p, 3)));
    expect(a.dataset.stage).toBe(b.dataset.stage);
    expect(states(a)).toEqual(states(b));
  });

  it("marks shots before / active / after for each of 3 steps", () => {
    const b = block(3);
    applyStep(b, 0);
    expect(states(b)).toEqual(["active", "after", "after"]);
    applyStep(b, 1);
    expect(states(b)).toEqual(["before", "active", "after"]);
    applyStep(b, 2);
    expect(states(b)).toEqual(["before", "before", "active"]);
    applyStep(b, 1);
    expect(states(b)).toEqual(["before", "active", "after"]);
    expect(b.dataset.stage).toBe("1");
  });

  it("holds the last image when a project has fewer images than steps", () => {
    expect([0, 1, 2].map((s) => shotFor(s, 2))).toEqual([0, 1, 1]);
    const b = block(2);
    applyStep(b, 2);
    expect(states(b)).toEqual(["before", "active"]);
    expect(shotState(0, 0)).toBe("active");
  });

  it("clearStep removes every attribute it wrote", () => {
    const b = block(3);
    applyStep(b, 2);
    clearStep(b);
    expect(b.dataset.stage).toBeUndefined();
    expect(states(b)).toEqual([undefined, undefined, undefined]);
  });
});
