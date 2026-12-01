import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { CopyEmailButton } from "./copy-email-button";

const EMAIL = "nesrine.derouiche15@gmail.com";

describe("CopyEmailButton", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is a real button and announces the copy in a polite live region", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<CopyEmailButton email={EMAIL} />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("");

    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy email address" })));
    expect(writeText).toHaveBeenCalledWith(EMAIL);
    expect(status).toHaveTextContent("Email copied");
  });

  it("never shows 'copied' when the clipboard rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    vi.spyOn(console, "error").mockImplementation(() => {}); // jsdom logs the mailto navigation
    render(<CopyEmailButton email={EMAIL} />);

    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("never shows 'copied' when the Clipboard API is missing", async () => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<CopyEmailButton email={EMAIL} />);

    await act(async () => fireEvent.click(screen.getByRole("button")));
    expect(screen.getByRole("status")).toHaveTextContent("");
  });
});
