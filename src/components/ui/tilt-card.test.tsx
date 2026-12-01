import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TiltCard } from "./tilt-card";
import { tiltFor } from "@/lib/pointer";
import { mockMedia } from "@/test/media";

const card = () => screen.getByText("Fight Zone").closest("[class*='relative']")!.parentElement!;

describe("TiltCard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("never tilts more than the max (8 degrees by default)", () => {
    expect(tiltFor(0.5, -0.5)).toEqual({ rotateX: 8, rotateY: 8 });
    expect(tiltFor(-5, 5)).toEqual({ rotateX: -8, rotateY: -8 });
    expect(tiltFor(0, 0)).toEqual({ rotateX: -0, rotateY: 0 });
  });

  it("tracks the pointer on desktop with motion allowed", () => {
    mockMedia({ fine: true, reduce: false });
    render(<TiltCard><p>Fight Zone</p></TiltCard>);
    expect(card().dataset.tilt).toBe("on");
  });

  it("is static under reduced motion", () => {
    mockMedia({ fine: true, reduce: true });
    render(<TiltCard><p>Fight Zone</p></TiltCard>);
    expect(card().dataset.tilt).toBeUndefined();
  });

  it("is static on touch (no fine pointer)", () => {
    mockMedia({ fine: false, reduce: false });
    render(<TiltCard><p>Fight Zone</p></TiltCard>);
    expect(card().dataset.tilt).toBeUndefined();
  });

  it("keeps content readable and adds no accessible text of its own", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TiltCard><p>Fight Zone</p></TiltCard>);
    expect(screen.getByText("Fight Zone")).toBeVisible();
    expect(container.textContent).toBe("Fight Zone");
    expect(container.querySelector("[aria-hidden='true']")).not.toBeNull(); // the sheen
    expect(container.querySelector("[data-cursor]")).toBeNull(); // implies no link/cursor state
  });
});

describe("TiltCard layout", () => {
  it("clips its oversized sheen to the card so it cannot widen the page", () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<TiltCard><p>Fight Zone</p></TiltCard>);
    const clip = container.querySelector("[aria-hidden='true']") as HTMLElement;
    expect(clip.className).toMatch(/overflow-hidden/);
    expect(clip.className).toMatch(/inset-0/);
  });
});
