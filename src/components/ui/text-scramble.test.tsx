import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { TextScramble } from "./text-scramble";
import { mockMedia } from "@/test/media";

const TEXT = "AI & Software Engineer";

/** IntersectionObserver that reports "in view" straight away. */
class InViewObserver {
  static created = 0;
  constructor(private cb: IntersectionObserverCallback) {
    InViewObserver.created++;
  }
  observe() {
    this.cb([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
  disconnect() {}
  unobserve() {}
  takeRecords() {
    return [];
  }
}

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;
const overlay = (c: HTMLElement) => c.querySelector("[data-scramble-overlay]") as HTMLElement;

describe("TextScramble", () => {
  beforeEach(() => {
    InViewObserver.created = 0;
    vi.stubGlobal("IntersectionObserver", InViewObserver);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("scrambles once in view, then settles on the exact text", async () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TextScramble text={TEXT} duration={120} />);
    await waitFor(() => expect(root(container).dataset.scramble).toBe("running"));
    await waitFor(() => expect(root(container).dataset.scramble).toBe("done"), { timeout: 1000 });
    expect(overlay(container).textContent).toBe(TEXT);
  });

  it("shows the final text immediately under reduced motion", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<TextScramble text={TEXT} />);
    expect(overlay(container).textContent).toBe(TEXT);
    expect(root(container).dataset.scramble).toBeUndefined();
    expect(InViewObserver.created).toBe(0);
  });

  it("works the same on touch devices (no pointer dependency)", async () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<TextScramble text={TEXT} duration={80} />);
    await waitFor(() => expect(root(container).dataset.scramble).toBe("done"), { timeout: 1000 });
  });

  it("waits while inactive", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TextScramble text={TEXT} active={false} />);
    expect(InViewObserver.created).toBe(0);
    expect(overlay(container).textContent).toBe(TEXT);
  });

  it("gives screen readers only the final text, never the scramble", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TextScramble text={TEXT} />);
    expect(screen.getByText(TEXT, { selector: ".sr-only" })).toBeInTheDocument();
    container.querySelectorAll("span > span:not(.sr-only)").forEach((s) => expect(s).toHaveAttribute("aria-hidden", "true"));
  });
});
