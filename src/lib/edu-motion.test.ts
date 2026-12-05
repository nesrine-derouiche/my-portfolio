import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COPIES, DIM, MAX_SPEED, ROWS, ROW_DIR, ROW_SPEED, TAG_MIN, easeSpeed, emphasis, litOpacity, targetSpeed, wrap } from "./edu-motion";

const WORDS = 33; // characters in "Engineering Degree, Computer Science" without spaces
const steps = Array.from({ length: 201 }, (_, k) => k / 200);
const words = (p: number) => Array.from({ length: WORDS }, (_, i) => litOpacity(i, WORDS, p));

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

describe("Education coursework loop", () => {
  it("uses each of the eight real tags once per set, in order, and nothing else", () => {
    expect(ROWS.flat()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });

  it("wraps without a jump: the tags on screen are in the same places just before and after the seam", () => {
    const set = 412.5; // one set's width, px
    const pills = [10, 150, 290]; // pill left edges inside a set (each 110 px wide, 12 px gap after the set)
    const w = 110;
    // Left edges of every pill that is at least partly on screen (0 … 1200 px), row translated by −wrap(offset)
    const shown = (offset: number) =>
      Array.from({ length: COPIES }, (_, c) => pills.map((l) => l + c * set - wrap(offset, set)))
        .flat()
        .filter((x) => x + w > 0 && x < 1200)
        .sort((a, b) => a - b);
    for (const k of [1, 2, 7]) {
      const before = shown(k * set - 0.01);
      const after = shown(k * set + 0.01);
      expect(after.length).toBe(before.length);
      after.forEach((x, i) => expect(Math.abs(x - before[i])).toBeLessThan(0.05));
    }
    expect(wrap(-10, set)).toBeCloseTo(set - 10);
  });

  it("alternates direction by row, follows the scroll direction, and never exceeds the speed cap", () => {
    expect(ROW_DIR).toEqual([1, -1, 1]);
    expect(ROW_SPEED).toEqual([19, 24, 16]); // idle speeds, px/s
    for (let r = 0; r < ROWS.length; r++) {
      expect(targetSpeed(r, 0, 1)).toBe(ROW_DIR[r] * ROW_SPEED[r]);
      expect(targetSpeed(r, 0, -1)).toBe(-ROW_DIR[r] * ROW_SPEED[r]);
      for (const v of [300, 1200, 5000, -5000]) expect(Math.abs(targetSpeed(r, v, 1))).toBeLessThanOrEqual(MAX_SPEED);
      expect(Math.abs(targetSpeed(r, 1200, 1))).toBeGreaterThan(ROW_SPEED[r]);
    }
  });

  it("eases speed changes, so a direction change never jumps in one frame", () => {
    const dt = 1 / 60;
    let v = 28;
    const next = easeSpeed(v, -28, dt);
    expect(Math.abs(next - v)).toBeLessThan(56 * 0.06);
    for (let i = 0; i < 120; i++) v = easeSpeed(v, -28, dt);
    expect(v).toBeCloseTo(-28, 0);
  });

  it("lights tags in the centre of the row and dims them toward the edges, never below the floor", () => {
    expect(emphasis(500, 1000)).toBe(1);
    expect(emphasis(0, 1000)).toBe(0);
    expect(emphasis(1000, 1000)).toBe(0);
    for (let x = 0; x <= 1000; x += 25) {
      const e = emphasis(x, 1000);
      expect(e).toBeGreaterThanOrEqual(0);
      expect(TAG_MIN + (1 - TAG_MIN) * e).toBeGreaterThanOrEqual(TAG_MIN);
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
    // the dimmest tag (row edges) uses the same floor
    const tag = fg.map((v, i) => TAG_MIN * v + (1 - TAG_MIN) * bg[i]);
    expect(ratio(tag, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
