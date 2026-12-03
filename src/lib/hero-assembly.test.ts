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
  fadePieces,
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

  it("labels cursors with the CV's own wording only", () => {
    expect([...LABELS]).toEqual(["Full-stack", "AI integration", "Mobile", "Node.js"]);
  });
});

const hiddenCursors = () =>
  Array.from(document.querySelectorAll<HTMLElement>(".hero-cursor")).every((c) => c.style.visibility !== "visible" || c.style.opacity === "0");

describe("assembly sequence", () => {
  beforeEach(() => {
    resetAssemblyForTests();
  });

  it("displaces the on-screen pieces, then returns every one to its untouched layout", () => {
    const { hero, pieces } = buildHero();
    const onLoaded = vi.fn();
    const a = createAssembly(hero, { onLoaded })!;
    expect(a).not.toBeNull();
    pieces.forEach((el) => expect(el.style.transform).not.toBe(""));
    expect(document.querySelectorAll(".hero-cursor").length).toBeGreaterThanOrEqual(2);
    a.skip();
    expect(onLoaded).toHaveBeenCalledTimes(1);
    pieces.forEach((el) => {
      expect(el.style.transform).toBe("");
      expect(el.hasAttribute("data-grabbed")).toBe(false);
    });
    // The layer stays for the scroll scrub, with every cursor hidden.
    expect(hiddenCursors()).toBe(true);
  });

  it("never shows a cursor label part-faded, forwards or in reverse (contrast stays AA)", () => {
    const { hero } = buildHero();
    const a = createAssembly(hero)!;
    a.timeline.pause();
    const tl = a.timeline;
    const labels = () => Array.from(document.querySelectorAll<HTMLElement>(".hero-cursor-label"));
    let shown = 0;
    const check = () => {
      for (const l of labels()) {
        if (l.style.visibility !== "visible") continue;
        shown++;
        expect(Number((l.parentElement as HTMLElement).style.opacity)).toBe(1);
      }
    };
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      tl.progress(i / steps);
      check();
    }
    for (let i = steps; i >= 0; i--) {
      tl.progress(i / steps);
      check();
    }
    expect(shown).toBeGreaterThan(0); // the labels do show while their cursors are fully in
    expect(labels().every((l) => l.style.visibility !== "visible")).toBe(true);
  });

  it("leaves hidden and off-screen pieces alone", () => {
    const { hero, pieces } = buildHero({ hidden: [1], offscreen: [2] });
    createAssembly(hero);
    expect(pieces[1].style.transform).toBe("");
    expect(pieces[2].style.transform).toBe("");
    expect(pieces[0].style.transform).not.toBe("");
  });

  it("plays the load play once per page load; a rebuild (breakpoint change) is scroll-only", () => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero)!;
    a.skip();
    a.destroy();
    const b = createAssembly(hero)!;
    expect(b).not.toBeNull();
    expect(b.drive.loading).toBe(false);
    expect(pieces.every((el) => el.style.transform === "")).toBe(true);
  });
});

describe("assembly skip, pause and resize", () => {
  const isFinal = (pieces: HTMLElement[]) => pieces.every((el) => el.style.transform === "");

  it.each(["pointerdown", "keydown"])("%s skips the load play to the final layout", (type) => {
    const { hero, pieces } = buildHero();
    const onLoaded = vi.fn();
    createAssembly(hero, { onLoaded });
    hero.querySelector("[data-hero-title]")!.dispatchEvent(new Event(type, { bubbles: true }));
    expect(onLoaded).toHaveBeenCalledTimes(1);
    expect(isFinal(pieces)).toBe(true);
  });

  it.each(["wheel", "touchstart"])("%s does not skip: scrolling hands over to the scrub", (type) => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero)!;
    hero.querySelector("[data-hero-title]")!.dispatchEvent(new Event(type, { bubbles: true }));
    expect(a.drive.loading).toBe(true);
    expect(isFinal(pieces)).toBe(false);
  });

  it("a press on a button holds the load play still and skips on release, so the click lands", () => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero)!;
    const button = hero.querySelector("button")!;
    button.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(a.drive.held.has("press")).toBe(true);
    expect(isFinal(pieces)).toBe(false);
    window.dispatchEvent(new Event("pointerup"));
    expect(a.drive.loading).toBe(false);
    expect(isFinal(pieces)).toBe(true);
  });

  it("holds the load play while the tab is hidden and resumes when visible", () => {
    const { hero } = buildHero();
    const a = createAssembly(hero)!;
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(a.drive.held.has("hidden")).toBe(true);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(a.drive.held.size).toBe(0);
  });

  it("holds off screen; back within 2 s resumes, after 2 s finishes the load play", () => {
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
    const a = createAssembly(hero)!;
    now.mockReturnValue(1000);
    fire(false);
    expect(a.drive.held.has("offscreen")).toBe(true);
    now.mockReturnValue(2500);
    fire(true);
    expect(a.drive.held.size).toBe(0);
    expect(a.drive.loading).toBe(true);

    now.mockReturnValue(3000);
    fire(false);
    now.mockReturnValue(5500);
    fire(true);
    expect(a.drive.loading).toBe(false);
    vi.unstubAllGlobals();
  });

  it("a resize that changes the layout finishes the load play; one that does not keeps it going", async () => {
    const { hero, pieces } = buildHero();
    const a = createAssembly(hero)!;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    window.dispatchEvent(new Event("resize"));
    await frame();
    await frame();
    expect(a.drive.loading).toBe(true);
    Object.defineProperty(pieces[3], "offsetWidth", { configurable: true, value: 320 });
    window.dispatchEvent(new Event("orientationchange"));
    await frame();
    await frame();
    expect(a.drive.loading).toBe(false);
    expect(isFinal(pieces)).toBe(true);
  });
});

describe("identity line in the assembly", () => {
  it("is carried in from a displaced start, lands, and only then do its words rise from their masks", () => {
    const { hero, pieces } = buildHero();
    const line = hero.querySelector<HTMLElement>("[data-hero-identity]")!;
    const words = Array.from(hero.querySelectorAll<HTMLElement>("[data-identity-word]"));
    const i = pieces.indexOf(line);
    expect(i).toBe(3); // after the two name lines
    const a = createAssembly(hero, { play: false })!;
    const tl = a.timeline;
    const g = (el: Element, p: string) => Number(gsap.getProperty(el, p));
    const rises = () => words.map((w) => g(w, "yPercent"));

    // Displaced at the start, words hidden under their masks.
    tl.progress(0);
    const d = displacementFor(i);
    expect([g(line, "x"), g(line, "y"), g(line, "rotation")]).toEqual([d.x, d.y, d.rotation]);
    expect(rises().every((v) => v === 110)).toBe(true);

    // Its landing time: release of its drag plus the settle.
    const plan = schedule(pieces.length);
    const landed = i * plan.gap + ITEM_DURATION;
    // Carried: it moves toward home while every word stays hidden.
    const xs: number[] = [];
    for (let t = 0; t < landed - 1e-3; t += 0.05) {
      tl.time(t);
      xs.push(g(line, "x"));
      expect(rises().every((v) => v === 110)).toBe(true);
    }
    expect(Math.min(...xs.map(Math.abs))).toBeLessThan(Math.abs(d.x));
    // Landed: home, words still hidden.
    tl.time(landed);
    expect([g(line, "x"), g(line, "y"), g(line, "rotation")].map((v) => Math.round(v * 100) / 100)).toEqual([0, 0, 0]);
    expect(rises().every((v) => v === 110)).toBe(true);
    // Then the words rise, one after another, to rest.
    tl.time(landed + 0.2);
    const mid = rises();
    expect(mid[0]).toBeLessThan(110);
    expect(mid[0]).toBeLessThan(mid[3]);
    tl.progress(1);
    expect(rises()).toEqual([0, 0, 0, 0]);
    a.destroy();
  });
});

describe("fadePieces (touch fade-up)", () => {
  it("fades the first screen's pieces, not the identity line as a whole", () => {
    const { hero } = buildHero();
    const els = fadePieces(hero);
    expect(els.some((e) => e.hasAttribute("data-hero-phone"))).toBe(true);
    expect(els.some((e) => e.hasAttribute("data-hero-identity"))).toBe(false);
  });

  it("leaves out a phone stacked below the first screen, so the scroll reverse can't fade it", () => {
    const { hero } = buildHero({ offscreen: [7] });
    const els = fadePieces(hero);
    expect(els.some((e) => e.hasAttribute("data-hero-phone"))).toBe(false);
    expect(els.some((e) => e.hasAttribute("data-hero-badge"))).toBe(true);
  });
});
