import { describe, it, expect, beforeAll } from "vitest";
import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Skills } from "./Skills";
import { skillGroups } from "@/data/profile";
import { mockMedia } from "@/test/media";

const SRC = join(__dirname, "../..");
const css = readFileSync(join(SRC, "index.css"), "utf8");
const tokens = readFileSync(join(SRC, "styles/tokens.css"), "utf8");
const skillsCss = css.slice(css.indexOf("/* ---- Skills: five colour layers"), css.indexOf("@keyframes focus-ring-in")).replace(/\/\*[\s\S]*?\*\//g, "");

const layers = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>(".skill-layer")];

// jsdom has no window.scrollTo; ScrollTrigger calls it on refresh
beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

describe("Skills layers", () => {
  it("shows the five CV groups in CV order, chips verbatim, nothing added or reordered", () => {
    mockMedia({ fine: false, reduce: true });
    const { container } = render(<Skills />);
    expect(layers(container).map((l) => l.querySelector("h3")!.textContent)).toEqual([
      "Programming Languages",
      "Frontend & Backend",
      "Mobile Development",
      "Databases & Security",
      "AI & Software Engineering",
    ]);
    layers(container).forEach((l, i) => {
      expect([...l.querySelectorAll("li")].map((li) => li.textContent)).toEqual(skillGroups[i].skills);
    });
  });

  it("keeps the section title as the h2, each layer a labelled region with an h3 and a plain list", () => {
    mockMedia({ fine: false, reduce: true });
    const { container, getByRole, getAllByRole } = render(<Skills />);
    expect(getByRole("heading", { level: 2 }).textContent).toContain("What I build with");
    const regions = getAllByRole("region");
    expect(regions).toHaveLength(5);
    regions.forEach((r) => {
      const h3 = r.querySelector("h3")!;
      expect(r.getAttribute("aria-labelledby")).toBe(h3.id);
      expect(r.querySelector("ul")).not.toBeNull();
    });
    // Spine titles and the counter are decorative: titles are announced once.
    container.querySelectorAll(".skill-spine, .skills-progress").forEach((e) => expect(e.getAttribute("aria-hidden")).toBe("true"));
  });

  it("has no proficiency levels", () => {
    mockMedia({ fine: false, reduce: true });
    const { container } = render(<Skills />);
    expect(container.textContent).not.toMatch(/%|beginner|intermediate|advanced|expert|level/i);
    expect(container.querySelector("progress, meter, [role=progressbar]")).toBeNull();
  });

  it("pins the sideways stack only on fine-pointer desktop with motion", () => {
    mockMedia({ fine: true, reduce: false });
    const desk = render(<Skills />);
    expect(desk.container.querySelector("#skills")!.getAttribute("data-stack")).toBe("on");
    desk.unmount();

    mockMedia({ fine: false, reduce: false });
    const touch = render(<Skills />);
    expect(touch.container.querySelector("#skills")!.hasAttribute("data-stack")).toBe(false);
    touch.unmount();

    mockMedia({ fine: true, reduce: true });
    const reduced = render(<Skills />);
    expect(reduced.container.querySelector("#skills")!.hasAttribute("data-stack")).toBe(false);
  });

  it("leaves every chip visible under reduced motion (no inline hiding)", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Skills />);
    container.querySelectorAll<HTMLElement>("[data-chip], [data-layer-title], .skill-layer").forEach((e) => {
      expect(e.style.opacity).toBe("");
      expect(e.style.transform).toBe("");
    });
  });

  it("defines every layer token in both themes", () => {
    const [light, dark] = [tokens.slice(0, tokens.indexOf(".dark {")), tokens.slice(tokens.indexOf(".dark {"))];
    for (let i = 1; i <= 5; i++)
      for (const k of [`--layer-${i}:`, `--layer-${i}-ink:`, `--layer-${i}-edge:`]) {
        expect(light).toContain(k);
        expect(dark).toContain(k);
      }
  });

  it("uses flat surfaces and transform-only motion; hover only for fine pointers", () => {
    expect(skillsCss).not.toMatch(/gradient|box-shadow|drop-shadow/);
    const hover = skillsCss.slice(skillsCss.indexOf("@media (hover: hover) and (pointer: fine)"));
    expect(hover).toContain(".skill-chip:hover");
    expect(hover).toContain("translateY(-2px)");
    expect(skillsCss.slice(0, skillsCss.indexOf("@media (hover: hover) and (pointer: fine)"))).not.toContain(":hover");
  });
});
