import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COPIED_MS, CopyEmailButton } from "./copy-email-button";

const EMAIL = "nesrine.derouiche15@gmail.com";
const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");
const mockClipboard = (writeText: unknown) => Object.defineProperty(navigator, "clipboard", { value: writeText ? { writeText } : undefined, configurable: true });
const shown = (btn: HTMLElement) => (btn.hasAttribute("data-copied") ? btn.querySelector(".copy-label__done") : btn.querySelector(".copy-label__idle"))!.textContent;

describe("CopyEmailButton", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("shows 'Copied' on the button after a copy, names it to match, announces once, and returns after about 2 s", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);
    const btn = screen.getByRole("button", { name: "Copy email address" });
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(shown(btn)).toBe("Copy email address");
    expect(status).toHaveTextContent("");

    await act(async () => fireEvent.click(btn));
    expect(writeText).toHaveBeenCalledWith(EMAIL);
    expect(shown(btn)).toBe("Copied");
    expect(btn).toHaveAccessibleName("Email address copied"); // the visible word "Copied" is part of the name
    expect(status).toHaveTextContent(/^Copied$/);
    expect(document.activeElement === btn || document.activeElement === document.body).toBe(true);

    act(() => vi.advanceTimersByTime(COPIED_MS - 50));
    expect(shown(btn)).toBe("Copied");
    act(() => vi.advanceTimersByTime(100));
    expect(shown(btn)).toBe("Copy email address");
    expect(btn).toHaveAccessibleName("Copy email address");
    expect(status).toHaveTextContent("");
  });

  it("a second press while 'Copied' copies again and keeps 'Copied' for another 2 s", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    mockClipboard(writeText);
    render(<CopyEmailButton email={EMAIL} />);
    const btn = screen.getByRole("button");
    await act(async () => fireEvent.click(btn));
    act(() => vi.advanceTimersByTime(1500));
    await act(async () => fireEvent.click(btn));
    expect(writeText).toHaveBeenCalledTimes(2);
    act(() => vi.advanceTimersByTime(1500));
    expect(shown(btn)).toBe("Copied");
    act(() => vi.advanceTimersByTime(600));
    expect(shown(btn)).toBe("Copy email address");
  });

  it("clears its timer on unmount, so no state change happens after the page is gone", async () => {
    vi.useFakeTimers();
    mockClipboard(vi.fn().mockResolvedValue(undefined));
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = render(<CopyEmailButton email={EMAIL} />);
    await act(async () => fireEvent.click(screen.getByRole("button")));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(COPIED_MS * 2));
    expect(err).not.toHaveBeenCalled();
  });

  it.each([
    ["rejects", () => vi.fn().mockRejectedValue(new Error("denied"))],
    ["is missing", () => null],
  ])("never shows 'Copied' when the clipboard %s", async (_, make) => {
    mockClipboard(make());
    vi.spyOn(console, "error").mockImplementation(() => {}); // jsdom logs the mailto navigation
    render(<CopyEmailButton email={EMAIL} />);
    const btn = screen.getByRole("button");
    await act(async () => fireEvent.click(btn));
    expect(btn.hasAttribute("data-copied")).toBe(false);
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("keeps one size in both states: both labels share one grid cell; no message below the button", () => {
    expect(css).toMatch(/\.copy-label\s*\{[^}]*display:\s*inline-grid/);
    expect(css).toMatch(/\.copy-label__idle,\s*\.copy-label__done\s*\{[^}]*grid-area:\s*1 \/ 1/);
    // the swap animates opacity and transform only, and not under reduced motion
    const swap = css.slice(css.indexOf(".copy-label__idle,\n.copy-label__done {"));
    expect(swap.slice(0, swap.indexOf("}"))).toMatch(/transition:\s*opacity 200ms[^;]*,\s*transform 200ms/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.copy-label__idle,\s*\.copy-label__done\s*\{\s*transition:\s*none/);
    expect(css).not.toMatch(/copy-status|phone-copy-status/);
  });
});
