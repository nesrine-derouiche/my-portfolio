import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import { Certifications } from "./Certifications";
import { certifications } from "@/data/certifications";
import { mockMedia } from "@/test/media";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

describe("certificate detail dialog", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: true }));

  it("opens from a card with focus inside, moves with the arrows, closes on Escape and returns focus", async () => {
    const { container } = render(<Certifications />);
    const cards = [...container.querySelectorAll<HTMLButtonElement>(".cert-card")];
    expect(cards).toHaveLength(certifications.length);
    // Each card's name carries the title and issuer
    expect(cards[3].textContent).toContain(certifications[3].title);
    expect(cards[3].textContent).toContain(certifications[3].issuer);

    cards[3].focus();
    fireEvent.click(cards[3]);
    const dialog = await screen.findByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(screen.getByRole("heading", { level: 2, name: certifications[3].title })).toBeTruthy();
    const view = screen.getByRole("link", { name: /^View certificate\s*:\s.+\(image, opens in a new tab\)$/ });
    expect(view.getAttribute("href")).toBe(certifications[3].image!.src);

    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(certifications[4].title);
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(certifications[2].title);

    await act(async () => {
      fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(cards[3])); // Radix restores focus after unmount
  });

  it("shows the award without an image and without a View certificate link", async () => {
    const { container } = render(<Certifications />);
    const last = [...container.querySelectorAll<HTMLButtonElement>(".cert-card")].at(-1)!;
    fireEvent.click(last);
    const dialog = await screen.findByRole("dialog");
    expect(dialog.querySelector("img")).toBeNull();
    expect(screen.queryByRole("link", { name: /View certificate/ })).toBeNull();
  });
});
