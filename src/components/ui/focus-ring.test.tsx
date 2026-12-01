import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { Button } from "./button";

const read = (p: string) => readFileSync(resolve(__dirname, p), "utf8");
const css = read("../../index.css").replace(/\/\*[\s\S]*?\*\//g, ""); // comments stripped
const tokens = read("../../styles/tokens.css");
const block = (selector: string) => {
  const i = css.indexOf(selector + " {");
  return css.slice(i, css.indexOf("}", i));
};

describe("Focus ring (global)", () => {
  it("draws a 2px outline from the --focus-ring token on every focus-visible element", () => {
    expect(block(":focus-visible")).toMatch(/outline:\s*2px solid hsl\(var\(--focus-ring\)\)/);
    expect(tokens).toMatch(/:root\s*\{[\s\S]*--focus-ring:/);
    expect(tokens).toMatch(/\.dark\s*\{[\s\S]*--focus-ring:/);
  });

  it("animates only when motion is allowed (normal vs reduced motion)", () => {
    const at = css.lastIndexOf("@media", css.indexOf("animation: focus-ring-in"));
    expect(css.slice(at, css.indexOf("{", at))).toContain("prefers-reduced-motion: no-preference");
    // the ring itself is outside any motion query, so it shows under reduced motion too
    expect(css.lastIndexOf("@media", css.indexOf(":focus-visible {"))).toBeLessThan(0);
  });

  it("is pointer-independent and never removed (touch, keyboard, custom cursor)", () => {
    const outlineNone = [...css.matchAll(/([^{}]+)\{[^}]*outline:\s*(none|0)/g)].map((m) => m[1].trim());
    expect(outlineNone).toEqual(['section[tabindex="-1"]:focus']); // programmatic section focus only
    expect(css).not.toMatch(/has-custom-cursor[^{]*\{[^}]*outline/);
  });

  it("stays visible on coral and on the inverted footer via scoped colours", () => {
    expect(css).toMatch(/\.contact-band,\s*#mobile-menu\s*\{\s*--focus-ring:\s*0 10% 10%/);
    expect(css).toMatch(/footer\s*\{\s*--focus-ring:\s*var\(--background\)/);
  });

  it("is not suppressed on the shared Button, whose accessible name is unchanged", () => {
    render(<Button>Contact</Button>);
    const btn = screen.getByRole("button", { name: "Contact" });
    expect(btn.className).not.toMatch(/outline-none/);
  });
});
