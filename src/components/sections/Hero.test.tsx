import { afterEach, describe, expect, it, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { mockMedia } from "@/test/media";
import { gsap } from "@/lib/gsap";
import { resetAssemblyForTests, FADE } from "@/lib/hero-assembly";

const intro = vi.hoisted(() => ({ skipped: false }));

// No intro in these tests: the hero entrance starts at once.
vi.mock("@/lib/intro", () => ({
  introWillPlay: false,
  onIntroDone: (cb: () => void) => {
    cb();
    return () => {};
  },
  markIntroDone: () => {},
  wasIntroSkipped: () => intro.skipped,
}));

const { Hero } = await import("./Hero");

const PIECES = "[data-hero-badge], [data-hero-line], [data-hero-in], [data-hero-phone]";
const pieces = () => Array.from(document.querySelectorAll<HTMLElement>(PIECES));
// The entrance starts in a microtask, before any animation frame.
const flush = () => Promise.resolve();

afterEach(() => {
  intro.skipped = false;
  vi.restoreAllMocks();
  cleanup();
  resetAssemblyForTests();
  document.body.innerHTML = "";
});

describe("Hero entrance on touch / mobile", () => {
  it("shows no demo cursors and fades every piece up, finishing in under 2 s", async () => {
    mockMedia({ fine: false, reduce: false });
    render(<Hero />);
    await flush();
    expect(document.querySelector(".hero-cursors, .hero-cursor")).toBeNull();
    // Starts faded and 12px low (opacity + transform only) ...
    const start = pieces();
    expect(start.length).toBe(7);
    expect(start.every((el) => Number(el.style.opacity) < 0.5)).toBe(true);
    expect(start[0].style.transform).toContain(`${FADE.rise}px`);
    expect(FADE.duration + FADE.stagger * (start.length - 1)).toBeLessThan(2);
    // ... and lands at full opacity with no offset.
    await vi.waitFor(
      () => expect(pieces().every((el) => el.style.opacity === "1" && gsap.getProperty(el, "y") === 0)).toBe(true),
      { timeout: 2500, interval: 50 },
    );
    expect(document.querySelector(".hero-cursors")).toBeNull();
  });
});

describe("Hero entrance when the intro was skipped", () => {
  it("skips the load play too: final layout, no cursor showing", async () => {
    mockMedia({ fine: true, reduce: false });
    fakeLayout();
    intro.skipped = true;
    render(<Hero />);
    await flush();
    const shown = Array.from(document.querySelectorAll<HTMLElement>(".hero-cursor")).filter((c) => c.style.visibility === "visible");
    expect(shown).toHaveLength(0);
    expect(pieces().every((el) => el.style.transform === "")).toBe(true);
  });
});

/** jsdom has no layout: give every element the same on-screen box so the assembly has pieces. */
function fakeLayout() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const big = this.tagName === "SECTION";
    const [left, top, width, height] = big ? [0, 0, 1440, 900] : [120, 200, 300, 48];
    return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) } as DOMRect;
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(48);
}

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])";
/** Play everything time-based to its end: the load play runs 1000x faster for a moment. */
const runAll = async () => {
  gsap.globalTimeline.timeScale(1000);
  await new Promise((r) => setTimeout(r, 120));
  gsap.globalTimeline.timeScale(1);
};
// The type column as assistive tech reads it: aria-hidden copies (the split identity words) left out.
const heroText = () => {
  const copy = document.querySelector("[data-hero-type]")!.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[aria-hidden='true']").forEach((n) => n.remove());
  return copy.textContent!.replace(/\s+/g, " ").trim();
};

describe("Hero under reduced motion", () => {
  it("renders the final layout at once: no displacement, cursors, fade or word movement", async () => {
    mockMedia({ fine: true, reduce: true });
    fakeLayout();
    render(<Hero />);
    await flush();
    expect(document.querySelector(".hero-cursors")).toBeNull();
    pieces().forEach((el) => {
      expect(el.style.transform).toBe("");
      expect(el.style.opacity).toBe("");
    });
    document.querySelectorAll<HTMLElement>("[data-identity-word]").forEach((w) => expect(w.style.transform).toBe(""));
    expect(document.querySelector("[data-hero-identity] .sr-only")!.textContent).toBe("AI & Software Engineer");
  });
});

describe("Hero assembly accessibility", () => {
  it("keeps cursors decorative: aria-hidden, nothing focusable, no new focus stops", async () => {
    mockMedia({ fine: true, reduce: false });
    fakeLayout();
    render(<Hero />);
    const stopsBefore = document.querySelectorAll(FOCUSABLE).length;
    await flush();
    const layer = document.querySelector<HTMLElement>(".hero-cursors")!;
    expect(layer).not.toBeNull();
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(layer.querySelectorAll(FOCUSABLE)).toHaveLength(0);
    expect(document.querySelectorAll(FOCUSABLE).length).toBe(stopsBefore);
    // Labels are what the pieces stand for, from the CV; never people.
    const labels = Array.from(layer.querySelectorAll(".hero-cursor-label"), (l) => l.textContent);
    expect(labels.length).toBeGreaterThan(0);
    labels.forEach((l) => expect(["Full-stack", "AI integration", "Mobile", "Node.js"]).toContain(l));
    // No piece is hidden from assistive tech while it is out of place.
    pieces().forEach((el) => {
      expect(el.closest("[aria-hidden='true']") === null || el.hasAttribute("data-hero-phone")).toBe(true);
      expect(el.style.visibility).not.toBe("hidden");
      expect(el.style.display).not.toBe("none");
    });
  });

  it("keeps the text in its final order from first render to the end", async () => {
    mockMedia({ fine: true, reduce: false });
    fakeLayout();
    render(<Hero />);
    const first = heroText();
    expect(first).toMatch(
      /^Open to international relocation · Available January 2027 ?Nesrine Derouiche ?AI & Software Engineer.*Final-year Computer Engineering student.*View my work ?GitHub ?LinkedIn ?nesrine\.derouiche15@gmail\.com ?Copy email address/,
    );
    await flush();
    expect(heroText()).toBe(first);
    await runAll();
    expect(heroText()).toBe(first);
  });

  it("ends (played through or skipped) exactly like the sequence-off version", async () => {
    mockMedia({ fine: true, reduce: true });
    fakeLayout();
    render(<Hero />);
    const off = pieces().map((el) => el.getAttribute("style") ?? "");
    cleanup();
    document.body.innerHTML = "";

    for (const end of ["played", "skipped"] as const) {
      resetAssemblyForTests();
      mockMedia({ fine: true, reduce: false });
      render(<Hero />);
      await flush();
      expect(document.querySelector(".hero-cursors")).not.toBeNull();
      if (end === "played") await runAll();
      else window.dispatchEvent(new Event("keydown"));
      const clean = (s: string | null) => (s ?? "").replace(/(translate|rotate|scale): none;\s*/g, "").trim();
      expect(pieces().map((el) => clean(el.getAttribute("style")))).toEqual(off.map(clean));
      pieces().forEach((el) => expect(el.hasAttribute("data-grabbed")).toBe(false));
      cleanup();
      document.body.innerHTML = "";
    }
  });

  it("never makes the pen trail draw: demo cursors send no pointer events", async () => {
    const { PenTrailCursor } = await import("@/components/PenTrailCursor");
    const { PenTrail } = await import("@/lib/pen-trail");
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    const move = vi.spyOn(PenTrail.prototype, "move");
    const seen = vi.fn();
    window.addEventListener("pointermove", seen);
    mockMedia({ fine: true, reduce: false });
    fakeLayout();
    render(
      <>
        <PenTrailCursor />
        <Hero />
      </>,
    );
    await flush();
    await new Promise((r) => setTimeout(r, 100));
    await runAll();
    expect(seen).not.toHaveBeenCalled();
    expect(move).not.toHaveBeenCalled();
    expect(document.querySelector("canvas.pen-trail")).toBeNull();
    window.removeEventListener("pointermove", seen);
  });
});
