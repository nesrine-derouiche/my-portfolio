import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { TunisClock } from "./TunisClock";

const time = (c: HTMLElement) => c.querySelector("time")!;

describe("TunisClock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T13:05:58Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("shows Tunisia's time and date, and moves on when the minute turns", () => {
    const { container } = render(<TunisClock />);
    expect(time(container).textContent).toBe("14:05");
    expect(time(container).getAttribute("dateTime")).toBe("14:05");
    expect(container.textContent).toContain("Fri 25 Dec");
    act(() => vi.advanceTimersByTime(2000));
    expect(time(container).textContent).toBe("14:06");
  });

  it("catches up within a second after the device sleeps", () => {
    const { container } = render(<TunisClock />);
    vi.setSystemTime(new Date("2026-12-26T06:30:10Z"));
    act(() => vi.advanceTimersByTime(1000));
    expect(time(container).textContent).toBe("07:30");
    expect(container.textContent).toContain("Sat 26 Dec");
  });

  it("clears its interval on unmount", () => {
    const { unmount } = render(<TunisClock />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
