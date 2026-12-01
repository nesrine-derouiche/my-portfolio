import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TextReveal } from "./text-reveal";
import { mockMedia } from "@/test/media";

const TEXT = "AI & Software Engineer";
const visualOf = (c: HTMLElement) => c.querySelector("[aria-hidden='true']") as HTMLElement;

describe("TextReveal", () => {
  it("splits an aria-hidden copy when motion is allowed", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TextReveal as="h2" text={TEXT} by="words" />);
    const visual = visualOf(container);
    expect(visual.children.length).toBeGreaterThan(0); // split into word masks
    expect(container.querySelector("h2")?.dataset.textReveal).toBe("split");
  });

  it("does not split or move anything under reduced motion", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<TextReveal as="h2" text={TEXT} by="words" />);
    const visual = visualOf(container);
    expect(visual.children.length).toBe(0);
    expect(visual.textContent).toBe(TEXT);
    expect(container.querySelector("h2")?.dataset.textReveal).toBeUndefined();
  });

  it("still reveals on touch devices (no pointer dependency)", () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<TextReveal as="h2" text={TEXT} by="words" />);
    expect(visualOf(container).children.length).toBeGreaterThan(0);
  });

  it("exposes the full string once to screen readers, never the fragments", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<TextReveal as="h2" id="t" text={TEXT} by="words" />);
    expect(screen.getByRole("heading", { level: 2, name: TEXT })).toHaveAttribute("id", "t");
    expect(visualOf(container)).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".sr-only")?.textContent).toBe(TEXT);
  });
});
