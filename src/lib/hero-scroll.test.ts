import { afterEach, describe, expect, it } from "vitest";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { DRIFT, JUMP, createAssembly, displacementFor, resetAssemblyForTests, type Assembly } from "./hero-assembly";
import { buildHero } from "@/test/hero-fixture";
import { fakeScroll, fastForward } from "@/test/scroll";

let a: Assembly | null = null;
afterEach(() => {
  a?.destroy();
  a = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  gsap.globalTimeline.timeScale(1);
  document.body.innerHTML = "";
  resetAssemblyForTests();
});

const r = (v: unknown) => Math.round(Number(v || 0) * 100) / 100;
/** A word's rise, in % of its height, from its inline transform ("" at rest). */
const rise = (el: Element) => r(/translate(?:3d)?\([^,]+,\s*(-?[\d.]+)%/.exec((el as HTMLElement).style.transform)?.[1]);

/**
 * Everything the hero shows that the assembly moves, as numbers: piece offsets, word rises, the
 * cursors a viewer can see (position and opacity) and the grab state. Hidden cursors are left out:
 * where an invisible cursor waits is not something anyone sees.
 */
function snapshot(hero: HTMLElement) {
  const g = (el: Element, p: string) => r(gsap.getProperty(el, p));
  return {
    pieces: Array.from(hero.querySelectorAll("[data-hero-badge], [data-hero-line], [data-hero-in], [data-hero-phone]"), (el) =>
      [g(el, "x"), g(el, "y"), g(el, "rotation")].join(","),
    ),
    words: Array.from(hero.querySelectorAll("[data-identity-word]"), rise),
    cursors: Array.from(hero.querySelectorAll<HTMLElement>(".hero-cursor"))
      .filter((c) => c.style.visibility === "visible" && Number(c.style.opacity) > 0)
      .map((c) => `${g(c, "x")},${g(c, "y")},${r(c.style.opacity)}`),
    grabbed: Array.from(hero.querySelectorAll("[data-grabbed]")).length,
    column: [g(hero.querySelector("[data-hero-type]")!, "y"), g(hero.querySelector("[data-hero-type]")!, "opacity")].join(","),
  };
}

/** At rest the assembly leaves no inline transform behind on pieces or words. */
const assembled = (hero: HTMLElement) =>
  Array.from(hero.querySelectorAll<HTMLElement>("[data-hero-badge], [data-hero-line], [data-hero-in], [data-hero-phone], [data-identity-word]")).every(
    (el) => el.style.transform === "",
  ) && hero.querySelectorAll("[data-grabbed]").length === 0;

/** Live translate/rotation of each piece, in assembly order. */
const offsets = (pieces: HTMLElement[]) =>
  pieces.map((el) => ({ x: gsap.getProperty(el, "x"), y: gsap.getProperty(el, "y"), rotation: gsap.getProperty(el, "rotation") }));

describe("scroll-linked assembly", () => {
  it("is assembled at the top, fully displaced once the hero has left, and assembled again back at the top", () => {
    const { hero, pieces } = buildHero();
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: false })!;
    expect(a.drive.progress).toBe(1);
    expect(assembled(hero)).toBe(true);

    scroll.to(900); // the hero's bottom reaches the viewport top
    expect(a.drive.progress).toBe(0);
    offsets(pieces).forEach((o, i) => {
      const d = displacementFor(i);
      expect(o).toEqual({ x: d.x, y: d.y, rotation: d.rotation });
    });
    hero.querySelectorAll("[data-identity-word]").forEach((w) => expect(rise(w)).toBe(110));

    scroll.to(0);
    expect(a.drive.progress).toBe(1);
    expect(assembled(hero)).toBe(true);
  });

  it("runs one timeline both ways: every value at a scroll position is the same going down and going up", () => {
    const { hero } = buildHero();
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: false })!;
    const stops = Array.from({ length: 19 }, (_, k) => k * 50);
    const down = stops.map((y) => (scroll.to(y), snapshot(hero)));
    const up = [...stops].reverse().map((y) => (scroll.to(y), snapshot(hero))).reverse();
    expect(up).toEqual(down);
    // and something does move in between
    expect(new Set(down.map((s) => JSON.stringify(s))).size).toBeGreaterThan(10);
  });

  it("a jump of the whole range snaps straight to the right state, with no piece left held", () => {
    const { hero } = buildHero();
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: false })!;
    expect(JUMP).toBeLessThan(1);
    scroll.to(900, false); // no time for the scrub to catch up
    expect(a.drive.progress).toBe(0);
    expect(snapshot(hero).grabbed).toBe(0);
    scroll.to(0, false);
    expect(a.drive.progress).toBe(1);
    expect(assembled(hero)).toBe(true);
  });

  it("an ordinary scroll does not snap: the scrub eases toward it", async () => {
    // ScrollTrigger applies scrubs at once for its first 0.5 s after registering (page start-up).
    await fastForward(40, 50);
    const { hero } = buildHero();
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: false })!;
    scroll.to(180, false); // 0.2 of the range, below the jump threshold
    expect(a.drive.progress).toBeGreaterThan(0.8);
    scroll.to(180);
    expect(a.drive.progress).toBeCloseTo(0.8, 5);
  });
});

describe("text column drift", () => {
  it("stays within 24 px, fades no lower than its floor, and matches going down and going up", () => {
    const { hero } = buildHero();
    const column = hero.querySelector<HTMLElement>("[data-hero-type]")!;
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: false })!;
    const read = () => ({ y: Number(gsap.getProperty(column, "y")), opacity: Number(gsap.getProperty(column, "opacity")) });
    const stops = Array.from({ length: 91 }, (_, k) => k * 10);
    const down = stops.map((y) => (scroll.to(y), read()));
    const up = [...stops].reverse().map((y) => (scroll.to(y), read())).reverse();
    expect(up).toEqual(down);
    expect(DRIFT.y).toBe(24);
    for (const d of down) {
      expect(d.y).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeLessThanOrEqual(24);
      expect(d.opacity).toBeGreaterThanOrEqual(DRIFT.opacity);
      expect(d.opacity).toBeLessThanOrEqual(1);
    }
    // It moves with the scroll, only ever one way, and reaches its full travel once the hero has left.
    expect(down.every((d, i) => i === 0 || d.y >= down[i - 1].y - 1e-9)).toBe(true);
    expect(down.at(-1)).toEqual({ y: 24, opacity: DRIFT.opacity });
    // Back at the top it leaves nothing inline.
    scroll.to(0);
    expect(column.style.transform).toBe("");
    expect(column.style.opacity).toBe("");
  });
});

/** Sample the shown progress every frame for `ms` while GSAP runs `factor`x faster. */
async function sample(assembly: Assembly, ms: number, factor = 25) {
  const seen: number[] = [];
  gsap.globalTimeline.timeScale(factor);
  const end = performance.now() + ms;
  await new Promise<void>((done) => {
    const f = () => {
      seen.push(assembly.drive.progress);
      if (performance.now() < end) requestAnimationFrame(f);
      else done();
    };
    requestAnimationFrame(f);
  });
  gsap.globalTimeline.timeScale(1);
  return seen;
}
const nonDecreasing = (xs: number[]) => xs.every((v, i) => i === 0 || v >= xs[i - 1] - 1e-9);

describe("reload: the load play and the scrub never fight", () => {
  it("mouse still: plays from displaced to assembled, only ever forward", async () => {
    const { hero } = buildHero();
    fakeScroll(hero);
    a = createAssembly(hero, { play: true })!;
    expect(a.drive.progress).toBe(0);
    const seen = await sample(a, 400);
    expect(nonDecreasing(seen)).toBe(true);
    expect(seen.at(-1)).toBe(1);
    expect(assembled(hero)).toBe(true);
  });

  it("scroll starting at once: the load play is held back by the scroll and ends where the scroll says", async () => {
    const { hero } = buildHero();
    const scroll = fakeScroll(hero);
    a = createAssembly(hero, { play: true })!;
    scroll.to(450); // half the hero gone, before the load play has done anything
    const seen = await sample(a, 400);
    expect(nonDecreasing(seen)).toBe(true);
    expect(Math.max(...seen)).toBeLessThanOrEqual(0.5 + 1e-9);
    expect(seen.at(-1)).toBeCloseTo(0.5, 5);
    expect(a.drive.loading).toBe(false);
    scroll.to(0);
    expect(assembled(hero)).toBe(true);
  });
});
