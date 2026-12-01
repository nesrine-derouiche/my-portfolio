import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { Magnetic, magneticEnabled } from "./magnetic";

/** Point window.matchMedia at a fixed set of matching queries. */
function mockMedia({ fine, reduce }: { fine: boolean; reduce: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("pointer: fine") ? fine : query.includes("reduce") ? reduce : false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

const pointerListeners = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter(([type]) => type === "pointermove").length;

describe("Magnetic", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is enabled only with a fine pointer and motion allowed", () => {
    mockMedia({ fine: true, reduce: false });
    expect(magneticEnabled()).toBe(true);
    mockMedia({ fine: true, reduce: true });
    expect(magneticEnabled()).toBe(false);
    mockMedia({ fine: false, reduce: false });
    expect(magneticEnabled()).toBe(false);
  });

  it("does not track the pointer under reduced motion", () => {
    mockMedia({ fine: true, reduce: true });
    const spy = vi.spyOn(window, "addEventListener");
    render(<Magnetic><button>Copy</button></Magnetic>);
    expect(pointerListeners(spy)).toBe(0);
  });

  it("does not track the pointer on touch (coarse) devices", () => {
    mockMedia({ fine: false, reduce: false });
    const spy = vi.spyOn(window, "addEventListener");
    render(<Magnetic><button>Copy</button></Magnetic>);
    expect(pointerListeners(spy)).toBe(0);
  });

  it("tracks the pointer on desktop with motion allowed, and cleans up on unmount", () => {
    mockMedia({ fine: true, reduce: false });
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<Magnetic><button>Copy</button></Magnetic>);
    expect(pointerListeners(add)).toBe(1);
    unmount();
    expect(pointerListeners(remove)).toBe(1);
  });
});
