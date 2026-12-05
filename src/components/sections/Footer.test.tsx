import { describe, it, expect, beforeAll } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Footer } from "./Footer";
import { mockMedia } from "@/test/media";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

const NAME = "Nesrine Derouiche";

describe("Footer name", () => {
  it("is split into one letter element per character, in order, with the word gap kept as a real space", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Footer />);
    const layer = container.querySelector(".footer-name__letters")!;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    const letters = [...layer.querySelectorAll("[data-letter]")];
    expect(letters.map((l) => l.textContent).join("")).toBe(NAME.replace(" ", ""));
    expect(layer.textContent).toBe(NAME); // the space is a real space between the words
  });

  it("has exactly one accessible name, \"Nesrine Derouiche\", and adds no focus stop", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Footer />);
    const p = container.querySelector(".footer-name")!;
    const readable = [...p.childNodes].filter((n) => !(n instanceof HTMLElement && n.getAttribute("aria-hidden") === "true"));
    expect(readable.map((n) => n.textContent).join("")).toBe(NAME);
    expect(p.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
  });

  it("with a fine pointer and motion: the effect is on, but the loop stays paused while the footer is off screen", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Footer />);
    const footer = container.querySelector("footer")!;
    expect(footer.getAttribute("data-name-fx")).toBe("on");
    // jsdom: the footer is not on screen, so pointer movement starts no loop and changes nothing
    fireEvent.pointerMove(footer, { clientX: 20, clientY: 20, pointerType: "mouse" });
    for (const l of container.querySelectorAll<HTMLElement>("[data-letter]")) expect(l.style.transform).toBe("");
  });

  it.each([
    ["touch", { fine: false, reduce: false }],
    ["reduced motion", { fine: true, reduce: true }],
  ])("%s: no effect, the plain name only, no inline styles", (_, media) => {
    mockMedia(media);
    const { container } = render(<Footer />);
    expect(container.querySelector("footer")!.hasAttribute("data-name-fx")).toBe(false);
    for (const e of container.querySelectorAll(".footer-name, .footer-name *")) expect(e.getAttribute("style")).toBeNull();
    expect(container.querySelector(".footer-name__plain")!.textContent).toBe(NAME);
  });

  it("leaves the footer links, social links and copyright line untouched", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Footer />);
    for (const e of container.querySelectorAll("nav, nav *, footer ul, footer ul *, footer > div > p:last-child")) {
      expect(e.hasAttribute("data-letter")).toBe(false);
      expect(e.getAttribute("style")).toBeNull();
    }
    expect(container.querySelector("footer > div > p:last-child")!.textContent).toMatch(/^© \d{4} Nesrine Derouiche$/);
  });

  it("CSS: letters change transform only; the plain name shows without the effect and on touch or reduced motion", () => {
    const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");
    const block = css.slice(css.indexOf("/* Footer name:"));
    expect(block).toMatch(/\.footer-name__letters\s*\{\s*display:\s*none;/);
    expect(block).not.toMatch(/footer-name__letter[^{]*\{[^}]*(width|margin|padding|font-size|letter-spacing)/);
    expect(block).toMatch(/@media \(hover: none\), \(pointer: coarse\), \(prefers-reduced-motion: reduce\)/);
  });
});
