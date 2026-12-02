import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { gsap } from "@/lib/gsap";
import {
  DRAG_EASE,
  ITEM_DURATION,
  LABELS,
  TIMING,
  controlPoint,
  createAssembly,
  displacementFor,
  entryPoint,
  quad,
  resetAssemblyForTests,
  schedule,
} from "./hero-assembly";
import { buildHero } from "@/test/hero-fixture";

afterEach(() => {
  document.body.innerHTML = "";
  resetAssemblyForTests();
  vi.restoreAllMocks();
});

describe("assembly plan", () => {
  it("displaces each piece 40–120px with at most 2° of rotation", () => {
    for (let i = 0; i < 10; i++) {
      const d = displacementFor(i);
      const dist = Math.hypot(d.x, d.y);
      expect(dist).toBeGreaterThanOrEqual(39.5);
      expect(dist).toBeLessThanOrEqual(120.5);
      expect(Math.abs(d.rotation)).toBeLessThanOrEqual(2);
    }
  });

  it("runs 5–6 s for the desktop piece counts, gaps 0.4–0.7 s, 2–4 cursors never double-booked", () => {
    for (const n of [8, 10]) {
      const s = schedule(n);
      expect(s.total).toBeGreaterThanOrEqual(5);
      expect(s.total).toBeLessThanOrEqual(6);
      expect(s.gap).toBeGreaterThanOrEqual(TIMING.gapMin);
      expect(s.gap).toBeLessThanOrEqual(TIMING.gapMax);
      expect(s.cursors).toBeGreaterThanOrEqual(2);
      expect(s.cursors).toBeLessThanOrEqual(4);
      expect(s.cursors * s.gap).toBeGreaterThanOrEqual(ITEM_DURATION - 1e-9);
    }
  });

  it("overshoots the drag by no more than 2%", () => {
    const ease = gsap.parseEase(DRAG_EASE);
    let peak = 0;
    for (let t = 0; t <= 1; t += 0.001) peak = Math.max(peak, ease(t));
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(1.02);
  });

  it("starts each cursor outside the visible hero and travels on a curve", () => {
    const box = { left: 0, top: 0, right: 1440, bottom: 900 };
    for (let k = 0; k < 6; k++) {
      const p = { x: 200 + k * 150, y: 300 + k * 60 };
      const s = entryPoint(p, box, k);
      const outside = s.x < box.left || s.x > box.right || s.y < box.top || s.y > box.bottom;
      expect(outside).toBe(true);
      const c = controlPoint(s, p, k);
      const mid = quad(s, c, p, 0.5);
      const straight = { x: (s.x + p.x) / 2, y: (s.y + p.y) / 2 };
      expect(Math.hypot(mid.x - straight.x, mid.y - straight.y)).toBeGreaterThan(5);
    }
  });

  it("uses role labels only", () => {
    expect([...LABELS]).toEqual(["Designer", "Engineer", "Reviewer"]);
  });
});

describe("assembly sequence", () => {
  beforeEach(() => {
    resetAssemblyForTests();
  });

  it("displaces the on-screen pieces, then returns every one to its untouched layout", () => {
    const { hero, pieces } = buildHero();
    const onDone = vi.fn();
    const a = createAssembly(hero, onDone)!;
    expect(a).not.toBeNull();
    pieces.forEach((el) => expect(el.style.transform).not.toBe(""));
    expect(document.querySelectorAll(".hero-cursor").length).toBeGreaterThanOrEqual(2);
    a.timeline.progress(1);
    expect(onDone).toHaveBeenCalledTimes(1);
    pieces.forEach((el) => {
      expect(el.style.transform).toBe("");
      expect(el.hasAttribute("data-grabbed")).toBe(false);
    });
    expect(document.querySelector(".hero-cursors")).toBeNull();
  });

  it("leaves hidden and off-screen pieces alone", () => {
    const { hero, pieces } = buildHero({ hidden: [1], offscreen: [2] });
    createAssembly(hero, () => {});
    expect(pieces[1].style.transform).toBe("");
    expect(pieces[2].style.transform).toBe("");
    expect(pieces[0].style.transform).not.toBe("");
  });

  it("plays once per page load", () => {
    const { hero } = buildHero();
    createAssembly(hero, () => {})!.timeline.progress(1);
    expect(createAssembly(hero, () => {})).toBeNull();
  });
});

describe("assembly skip, pause and resize", () => {
  const isFinal = (pieces: HTMLElement[]) => pieces.every((el) => el.style.transform === "");

  it.each(["pointerdown", "keydown", "wheel", "touchstart"])("%s skips to the final layout", (type) => {
    const { hero, pieces } = buildHero();
    const onDone = vi.fn();
    createAssembly(hero, onDone);
    hero.querySelector("[data-hero-title]")!.dispatchEvent(new Event(type, { bubbles: true }));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(isFinal(pieces)).toBe(true);
  });

  it("a press on a button holds the sequence still and skips on release, so the click lands", () => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero, () => {})!;
    const button = hero.querySelector("button")!;
    button.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(a.timeline.paused()).toBe(true);
    expect(isFinal(pieces)).toBe(false);
    window.dispatchEvent(new Event("pointerup"));
    expect(a.done).toBe(true);
    expect(isFinal(pieces)).toBe(true);
  });

  it("pauses while the tab is hidden and resumes when visible", () => {
    const { hero } = buildHero();
    const a = createAssembly(hero, () => {})!;
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(a.timeline.paused()).toBe(true);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(a.timeline.paused()).toBe(false);
  });

  it("pauses off screen; back within 2 s resumes, after 2 s snaps to the end", () => {
    let cb: IntersectionObserverCallback = () => {};
    class IO {
      constructor(fn: IntersectionObserverCallback) {
        cb = fn;
      }
      observe() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", IO);
    const now = vi.spyOn(performance, "now");
    const fire = (isIntersecting: boolean) =>
      cb([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);

    const { hero } = buildHero();
    const a = createAssembly(hero, () => {})!;
    now.mockReturnValue(1000);
    fire(false);
    expect(a.timeline.paused()).toBe(true);
    now.mockReturnValue(2500);
    fire(true);
    expect(a.timeline.paused()).toBe(false);
    expect(a.done).toBe(false);

    now.mockReturnValue(3000);
    fire(false);
    now.mockReturnValue(5500);
    fire(true);
    expect(a.done).toBe(true);
    vi.unstubAllGlobals();
  });

  it("snaps to the final layout when a resize changes the layout, keeps going when it does not", async () => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero, () => {})!;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    window.dispatchEvent(new Event("resize"));
    await frame();
    await frame();
    expect(a.done).toBe(false);
    Object.defineProperty(pieces[3], "offsetWidth", { configurable: true, value: 320 });
    window.dispatchEvent(new Event("orientationchange"));
    await frame();
    await frame();
    expect(a.done).toBe(true);
    expect(isFinal(pieces)).toBe(true);
  });
});
