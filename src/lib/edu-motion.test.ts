import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BLANK_REM, COPIES, MAX_SPEED, ROWS, ROW_DIR, ROW_SPEED, easeSpeed, isActive, litLevel, targetSpeed, wrap } from "./edu-motion";

const WORDS = 33; // characters in "Engineering Degree, Computer Science" without spaces
const steps = Array.from({ length: 201 }, (_, k) => k / 200);
const words = (p: number) => Array.from({ length: WORDS }, (_, i) => litLevel(i, WORDS, p));

describe("Education light-up", () => {
  it("gives the same word states at equal progress, forward or in reverse", () => {
    const forward = steps.map(words);
    const reverse = [...steps].reverse().map(words).reverse();
    expect(reverse).toEqual(forward);
  });

  it("starts dim, ends at full ink, and lights letters in reading order with a soft edge", () => {
    expect(words(0)).toEqual(Array(WORDS).fill(0));
    expect(words(1)).toEqual(Array(WORDS).fill(1));
    for (const p of steps) {
      const w = words(p);
      for (let i = 1; i < WORDS; i++) expect(w[i]).toBeLessThanOrEqual(w[i - 1]);
    }
    // Somewhere mid-way a word sits between dim and lit (the soft edge)
    expect(steps.some((p) => words(p).some((o) => o > 0 && o < 1))).toBe(true);
  });
});

describe("Education coursework loop", () => {
  it("uses each of the eight real tags once per set, in order, among blank pills of fixed widths", () => {
    expect(ROWS.flat().filter((x) => typeof x === "number")).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    for (const x of ROWS.flat()) if (typeof x !== "number") expect(Object.keys(BLANK_REM)).toContain(x);
  });

  it("wraps without a jump: the tags on screen are in the same places just before and after the seam", () => {
    const set = 1412.5; // one set's width, px (COPIES sets cover the screen plus one set)
    const pills = [10, 450, 900]; // pill left edges inside a set (each 300 px wide)
    const w = 300;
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

  // Layout model of a set at two widths (sizes from index.css; tag width estimated from its length)
  const NAMES = ["Software Engineering", "Software Architecture", "Full-Stack Development", "Mobile Application Development", "AI for Mobile Systems", "DevOps and Cloud Computing", "Database Systems", "UI/UX Design"];
  const layouts = [
    { label: "1440", width: 1440, unit: 20, pad: 24, ch: 8.6, gap: 18 },
    { label: "360", width: 360, unit: 16, pad: 20, ch: 7.6, gap: 16 },
  ];
  const setOf = (row: (typeof ROWS)[number], l: (typeof layouts)[number]) => {
    let x = 0;
    const tags: { i: number; mid: number; half: number }[] = [];
    for (const item of row) {
      const w = typeof item === "number" ? NAMES[item].length * l.ch + 2 * l.pad : BLANK_REM[item] * l.unit;
      if (typeof item === "number") tags.push({ i: item, mid: x + w / 2, half: w / 2 });
      x += w + l.gap;
    }
    return { set: x, tags };
  };

  it.each(layouts)("at $label px every real tag becomes active once per cycle, and never more than two at once", (l) => {
    ROWS.forEach((row) => {
      const { set, tags } = setOf(row, l);
      const seen = new Set<number>();
      for (let offset = 0; offset < set; offset += 1) {
        const x = -wrap(offset, set);
        const on = Array.from({ length: COPIES }, (_, c) => tags.map((t) => ({ i: t.i, half: t.half, cx: t.mid + c * set + x }))).flat().filter((t) => isActive(t.cx, l.width, t.half));
        for (const t of on) expect(t.cx - t.half >= 0 && t.cx + t.half <= l.width).toBe(true); // never cut by the screen edge
        expect(on.length).toBeLessThanOrEqual(2);
        on.forEach((t) => seen.add(t.i));
      }
      expect([...seen].sort()).toEqual(tags.map((t) => t.i).sort());
    });
  });

  it("the active zone is centred on the row", () => {
    expect(isActive(720, 1440)).toBe(true);
    expect(isActive(0, 1440)).toBe(false);
    expect(isActive(1440, 1440)).toBe(false);
    expect(isActive(180, 360)).toBe(true);
    expect(isActive(180, 360, 200)).toBe(false); // wider than the screen: never active half-cut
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

const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");

describe("Education contrast", () => {
  const light = tokens.slice(tokens.indexOf(":root {"), tokens.indexOf(".dark {"));
  const dark = tokens.slice(tokens.indexOf(".dark {"));
  it.each([
    ["light", light],
    ["dark", dark],
  ])("before and after light-up states and the active tag meet AA (4.5:1) in %s mode", (_, block) => {
    const fg = rgb(hslOf(block, "foreground"));
    const bg = rgb(hslOf(block, "section-alt"));
    // before state: the ink tint at the theme's floor (--lit-dim in index.css)
    const scope = block === light ? css.slice(css.indexOf("#education {")) : css.slice(css.indexOf(".dark #education {"));
    const num = (name: string) => +scope.match(new RegExp(`--${name}:\\s*([\\d.]+)`))![1];
    const a = num("lit-dim");
    const dim = fg.map((v, i) => a * v + (1 - a) * bg[i]);
    expect(ratio(dim, bg)).toBeGreaterThanOrEqual(4.5);
    // after state: full ink; worst case, the ground fully tinted by the shadow at its peak alpha
    const logo = rgb(hslOf(tokens, "brand-primary"));
    const sa = num("lit-shadow-a");
    expect(sa).toBeGreaterThan(0);
    expect(ratio(fg, bg.map((v, i) => sa * logo[i] + (1 - sa) * v))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    // active coursework tag: blush text on the solid primary fill (same fill in both themes)
    const blush = rgb(hslOf(block, block === light ? "background" : "foreground"));
    expect(ratio(blush, rgb(hslOf(css, "pill-active")))).toBeGreaterThanOrEqual(4.5);
  });
});

describe("Education accent", () => {
  it("uses one accent only, the logo primary's hue (5), for pill fills and shadows", () => {
    expect(hslOf(tokens, "brand-primary")).toEqual([5, 0.65, 0.57]); // the logo's #d95448
    const block = css.slice(css.indexOf(".edu-pill {"), css.indexOf("@media (min-width: 768px)", css.indexOf(".edu-pill {")));
    // every colour in the pill rules is the primary, its deepened fill, the blush/ink tokens or a neutral surface
    const hsls = [...block.matchAll(/hsl\(((?:var\([^)]*\)|[^()])*)\)/g)].map((m) => m[1].trim());
    for (const h of hsls) expect(h).toMatch(/^(var\(--brand-primary\)( \/ [\d.]+)?|var\(--pill-active\)|var\(--pill-active-text\)|var\(--foreground\)|0 0% 100%|0 6% 19%)$/);
    expect(hslOf(css, "pill-active")[0]).toBe(5);
    expect(block).not.toMatch(/rgb\(|#[0-9a-f]{3,6}\b|primary-text|__ring/i);
    expect(block.match(/--pill-shadow:[^;]*/g)!.every((v) => v.includes("--brand-primary"))).toBe(true);
  });
});
