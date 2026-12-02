import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { PenTrailCursor } from "./PenTrailCursor";
import { PenTrail } from "@/lib/pen-trail";
import { mockMedia } from "@/test/media";

const move = (x = 100, y = 100, pointerType = "mouse") => {
  const e = new MouseEvent("pointermove", { clientX: x, clientY: y, bubbles: true });
  Object.defineProperty(e, "pointerType", { value: pointerType });
  window.dispatchEvent(e);
};
const canvas = () => document.querySelector("canvas.pen-trail");

// jsdom has no 2D canvas; the engine skips drawing when the context is null.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.className = "";
});

describe("PenTrailCursor", () => {
  it("creates no canvas on touch (coarse pointer) devices", () => {
    mockMedia({ fine: false, reduce: false });
    render(<PenTrailCursor />);
    move();
    expect(canvas()).toBeNull();
  });

  it("creates no canvas under reduced motion (normal system cursor only)", () => {
    mockMedia({ fine: true, reduce: true });
    render(<PenTrailCursor />);
    move();
    expect(canvas()).toBeNull();
  });

  it("ignores touch pointer events even where a fine pointer exists", () => {
    mockMedia({ fine: true, reduce: false });
    render(<PenTrailCursor />);
    move(10, 10, "touch");
    expect(canvas()).toBeNull();
  });

  it("creates one decorative canvas on the first mouse move, and removes it on unmount", () => {
    mockMedia({ fine: true, reduce: false });
    const { unmount } = render(<PenTrailCursor />);
    expect(canvas()).toBeNull(); // nothing until the pointer has moved
    move();
    move(140, 120);
    const c = canvas() as HTMLCanvasElement;
    expect(document.querySelectorAll("canvas.pen-trail")).toHaveLength(1);
    expect(c.getAttribute("aria-hidden")).toBe("true");
    expect(c.style.pointerEvents).toBe("none");
    unmount();
    expect(canvas()).toBeNull();
  });

  it("does not block clicks on a link underneath", () => {
    mockMedia({ fine: true, reduce: false });
    render(<PenTrailCursor />);
    const link = document.createElement("a");
    link.href = "#contact";
    const onClick = vi.fn((e: Event) => e.preventDefault());
    link.addEventListener("click", onClick);
    document.body.appendChild(link);
    move();
    expect(canvas()).not.toBeNull();
    link.click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect((canvas() as HTMLCanvasElement).style.pointerEvents).toBe("none");
    link.remove();
  });

  it("updates the stroke colour when the theme class changes", async () => {
    mockMedia({ fine: true, reduce: false });
    const refresh = vi.spyOn(PenTrail.prototype, "refreshColor");
    render(<PenTrailCursor />);
    move();
    document.documentElement.classList.add("dark");
    await new Promise((r) => setTimeout(r, 0)); // MutationObserver callbacks are microtasks
    expect(refresh).toHaveBeenCalled();
  });
});
