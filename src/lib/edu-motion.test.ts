import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DIM, TAG_MIN, TAG_RISE, litOpacity, tagState } from "./edu-motion";

const WORDS = 33; // characters in "Engineering Degree, Computer Science" without spaces
const TAGS = 8;
const steps = Array.from({ length: 201 }, (_, k) => k / 200);
const words = (p: number) => Array.from({ length: WORDS }, (_, i) => litOpacity(i, WORDS, p));
const tags = (p: number) => Array.from({ length: TAGS }, (_, i) => tagState(i, TAGS, p));

describe("Education light-up", () => {
  it("gives the same word states at equal progress, forward or in reverse", () => {
    const forward = steps.map(words);
    const reverse = [...steps].reverse().map(words).reverse();
    expect(reverse).toEqual(forward);
  });

  it("starts dim, ends at full ink, and lights letters in reading order with a soft edge", () => {
    expect(words(0)).toEqual(Array(WORDS).fill(DIM));
    expect(words(1)).toEqual(Array(WORDS).fill(1));
    for (const p of steps) {
      const w = words(p);
      for (let i = 1; i < WORDS; i++) expect(w[i]).toBeLessThanOrEqual(w[i - 1]);
    }
    // Somewhere mid-way a word sits between dim and lit (the soft edge)
    expect(steps.some((p) => words(p).some((o) => o > DIM && o < 1))).toBe(true);
  });
});

describe("Education tag wave", () => {
  it("runs the same forward and in reverse", () => {
    const forward = steps.map(tags);
    const reverse = [...steps].reverse().map(tags).reverse();
    expect(reverse).toEqual(forward);
  });

  it("keeps every tag within 16 px, 0.96–1 scale and readable opacity, and ends in place", () => {
    for (const p of steps)
      for (const s of tags(p)) {
        expect(s.y).toBeGreaterThanOrEqual(0);
        expect(s.y).toBeLessThanOrEqual(TAG_RISE);
        expect(s.scale).toBeGreaterThanOrEqual(0.96);
        expect(s.scale).toBeLessThanOrEqual(1);
        expect(s.opacity).toBeGreaterThanOrEqual(TAG_MIN);
      }
    expect(tags(1)).toEqual(Array(TAGS).fill({ y: 0, scale: 1, opacity: 1 }));
    expect(tags(0)).toEqual(Array(TAGS).fill({ y: TAG_RISE, scale: 0.96, opacity: TAG_MIN }));
  });

  it("staggers: a later tag is never ahead of an earlier one", () => {
    for (const p of steps) {
      const t = tags(p);
      for (let i = 1; i < TAGS; i++) expect(t[i].y).toBeGreaterThanOrEqual(t[i - 1].y);
    }
  });
});

// Contrast of the dim and lit states against the Education ground, from the theme tokens
const tokens = readFileSync(resolve(__dirname, "../styles/tokens.css"), "utf8");
const hslOf = (block: string, name: string) => {
  const m = block.match(new RegExp(`--${name}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%`))!;
  return [+m[1], +m[2] / 100, +m[3] / 100] as const;
};
const rgb = ([h, s, l]: readonly [number, number, number]) => {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
};
const lum = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

describe("Education contrast", () => {
  const light = tokens.slice(tokens.indexOf(":root {"), tokens.indexOf(".dark {"));
  const dark = tokens.slice(tokens.indexOf(".dark {"));
  it.each([
    ["light", light],
    ["dark", dark],
  ])("dim and lit text meet AA (4.5:1) on the section ground in %s mode", (_, block) => {
    const fg = rgb(hslOf(block, "foreground"));
    const bg = rgb(hslOf(block, "section-alt"));
    const dim = fg.map((v, i) => DIM * v + (1 - DIM) * bg[i]);
    expect(ratio(dim, bg)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
