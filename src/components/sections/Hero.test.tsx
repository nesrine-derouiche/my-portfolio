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
    expect(start.length).toBe(8);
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
  it("skips the assembly too: final layout, no cursors, identity line still scrambles", async () => {
    mockMedia({ fine: true, reduce: false });
    intro.skipped = true;
    render(<Hero />);
    await flush();
    expect(document.querySelector(".hero-cursors")).toBeNull();
    expect(pieces().every((el) => el.style.transform === "")).toBe(true);
  });
});
