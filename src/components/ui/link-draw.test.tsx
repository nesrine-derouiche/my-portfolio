import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rule = (sel: string) => {
  const i = css.indexOf(sel);
  return css.slice(i, css.indexOf("}", i));
};

describe("Link underline draw (.link-draw)", () => {
  it("draws on hover and on keyboard focus (normal motion)", () => {
    expect(css).toMatch(/\.link-draw:hover,\s*\.link-draw:focus-visible\s*\{[^}]*background-size:\s*100%/);
    expect(rule(".link-draw {")).toMatch(/background-size:\s*0%/);
  });

  it("uses the base duration token, which is 0ms under reduced motion", () => {
    expect(rule(".link-draw {")).toMatch(/transition:\s*background-size var\(--dur-base\)/);
    const tokens = readFileSync(resolve(__dirname, "../../styles/tokens.css"), "utf8");
    expect(tokens).toMatch(/prefers-reduced-motion: reduce[\s\S]*--dur-base:\s*0ms/);
  });

  it("is not hover-gated, so touch and keyboard users get it via focus", () => {
    const at = css.lastIndexOf("@media", css.indexOf(".link-draw:hover"));
    const between = at < 0 ? "" : css.slice(at, css.indexOf(".link-draw:hover"));
    expect(between.includes("{") && !between.includes("}")).toBe(false);
  });

  it("is one shared class (not duplicated per component) and leaves link text untouched", () => {
    const sections = resolve(__dirname, "../sections");
    const users = readdirSync(sections).filter((f) => readFileSync(resolve(sections, f), "utf8").includes("link-draw"));
    expect(users.length).toBeGreaterThanOrEqual(4);
    expect(css.match(/\.link-draw\s*\{/g)).toHaveLength(1);
    expect(rule(".link-draw {")).not.toMatch(/content:/); // decoration only, no generated text
  });
});
