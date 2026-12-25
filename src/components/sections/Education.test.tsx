import { describe, it, expect, beforeAll } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Education } from "./Education";
import { mockMedia } from "@/test/media";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

const DESC =
  "I'm training in full-stack and mobile engineering, with a focus on artificial intelligence. I've studied machine learning, computer vision and deep learning, including convolutional and recurrent neural networks, alongside iOS, Android and UI/UX design.";
const DESC_LETTERS = DESC.replace(/ /g, "").length;

const COURSEWORK = [
  "Software Engineering",
  "Software Architecture",
  "Full-Stack Development",
  "Mobile Application Development",
  "AI for Mobile Systems",
  "DevOps and Cloud Computing",
  "Database Systems",
  "UI/UX Design",
];

describe("Education content", () => {
  it("shows the institution, degree, dates, location and coursework exactly", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    expect(screen.getByRole("heading", { level: 2, name: "Education" })).toBeTruthy();
    const link = screen.getByRole("link", { name: "ESPRIT School of Engineering (opens in a new tab)" });
    expect(link.getAttribute("href")).toBe("https://www.esprit.tn");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
    expect(screen.queryByText("esprit.tn")).toBeNull();
    const date = container.querySelector(".edu-meta")!;
    expect(date.textContent).toBe("Sep 2022 – Present");
    expect(date.nextElementSibling!.textContent).toBe("Ariana, Tunisia");
    // DOM order is the reading order: name, subtitle, description, date, location, coursework label, tags
    const order = ["h3 a", "[data-degree]", "[data-desc]", ".edu-meta", ".edu-meta + p", "#coursework-title", "[data-coursework]"].map((q) => container.querySelector(q)!);
    for (let i = 1; i < order.length; i++) expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const list = screen.getByRole("list", { name: "Relevant coursework" });
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(COURSEWORK);
    // Tags have no action, so no focus stops
    expect(list.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
  });

  it("splits letters only for the visual layer; screen readers get one unbroken string", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const degree = container.querySelector("[data-degree]")!;
    expect(degree.querySelector(".sr-only")!.textContent).toBe("Engineering Degree, Computer Science");
    const lit = [...degree.querySelectorAll("[data-lit]")];
    expect(lit.map((l) => l.textContent).join("")).toBe("EngineeringDegree,ComputerScience");
    // the description: one unbroken string for screen readers, letters only in the hidden layer
    const desc = container.querySelector("[data-desc]")!;
    expect(desc.querySelector(".sr-only")!.textContent).toBe(DESC);
    expect([...desc.querySelectorAll("[data-lit]")].map((l) => l.textContent).join("")).toBe(DESC.replace(/ /g, ""));
    expect(desc.querySelector("[data-lit]")!.closest("[aria-hidden='true']")).not.toBeNull();
    expect(desc.textContent).not.toMatch(/\b(she|her|Nesrine)\b/); // first person only
    // both lit lines use the same light-up; the institution name is never split or lit
    expect(container.querySelectorAll("[data-litline]")).toHaveLength(2);
    expect(container.querySelector("h3 [data-lit]")).toBeNull();
    for (const w of lit) expect(w.closest("[aria-hidden='true']")).not.toBeNull();
  });
});

describe("Education motion", () => {
  it("with motion: letters are driven, the rows loop and the list becomes screen-reader only", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    expect(container.querySelector("#education")!.getAttribute("data-loop")).toBe("on");
    expect(container.querySelector("#education")!.getAttribute("data-lighting")).toBe("on");
    for (const l of container.querySelectorAll<HTMLElement>("[data-lit]")) {
      const lit = +l.style.getPropertyValue("--lit");
      expect(lit).toBeGreaterThanOrEqual(0);
      expect(lit).toBeLessThanOrEqual(1);
    }
    for (const t of container.querySelectorAll<HTMLElement>("[data-track]")) expect(t.style.transform).toMatch(/^translate3d\(-?[\d.]+px, 0, 0\)$/);
  });

  it("every moving tag is a hidden copy: the real list of eight is the only one read", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    const rows = container.querySelector("[data-loop-rows]")!;
    expect(rows.getAttribute("aria-hidden")).toBe("true");
    const pills = [...container.querySelectorAll("[data-pill]")];
    for (const p of pills) expect(p.closest("[aria-hidden='true']")).toBe(rows);
    // blank pills carry no text; one set per row holds the real tags in order, the rest repeat it
    const blanks = rows.querySelectorAll("[data-blank]");
    expect(blanks.length).toBeGreaterThan(0);
    for (const b of blanks) expect(b.textContent).toBe("");
    const firstSets = [...rows.querySelectorAll("[data-track]")].map((t) => [...t.firstElementChild!.querySelectorAll("[data-tag]")].map((c) => c.textContent));
    expect(firstSets.flat()).toEqual(COURSEWORK);
    // only real tags carry text
    for (const p of pills) expect(p.textContent === "" ? p.hasAttribute("data-blank") : p.hasAttribute("data-tag")).toBe(true);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(COURSEWORK);
    expect(rows.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
  });

  it("the loop never hides or switches a pill: no inline style or state on any pill, every real tag carries its name", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    expect(container.querySelector("[data-active]")).toBeNull(); // every real tag is always in the primary colour
    for (const p of container.querySelectorAll<HTMLElement>("[data-pill], [data-pill] *")) {
      expect(p.style.opacity).toBe("");
      expect(p.style.visibility).toBe("");
      expect(p.style.display).toBe("");
    }
    for (const t of container.querySelectorAll("[data-tag]")) expect(COURSEWORK).toContain(t.textContent);
  });

  it("has no pause control and adds no focus stops beyond the institution link", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(container.querySelector(".edu-pause")).toBeNull();
    expect([...container.querySelectorAll("a, button, input, [tabindex]")].map((e) => e.textContent)).toEqual(["ESPRIT School of Engineering (opens in a new tab)"]);
  });

  it("reduced motion: no inline transforms or opacity, all text and tags at full ink", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const els = container.querySelectorAll("[data-lit], [data-chip], [data-track], [data-pill]");
    expect(els.length).toBe(33 + DESC_LETTERS + 8 + 3 + 3 * 24); // letters, list items, tracks, pills (3 copies of 8 per row)
    expect(container.querySelector("[data-active]")).toBeNull();
    for (const e of els) expect(e.getAttribute("style")).toBeNull();
    expect(container.querySelector("#education")!.hasAttribute("data-loop")).toBe(false);
    expect(container.querySelector("#education")!.hasAttribute("data-lighting")).toBe(false); // no light-up, no letter shadow
  });

  it("applies hover only to fine pointers, so touch screens get none", () => {
    const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");
    const rules = [...css.matchAll(/([^{}]*)\{[^{}]*\.edu-tag:hover/g)].map((m) => m[1]);
    expect(rules.length).toBeGreaterThan(0);
    // every .edu-tag:hover rule sits inside a (hover: hover) and (pointer: fine) block
    const blocks = [...css.matchAll(/@media([^{]*)\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g)];
    const hoverRules = blocks.filter((b) => b[2].includes(".edu-tag:hover"));
    expect(hoverRules.length).toBeGreaterThan(0);
    for (const b of hoverRules) expect(b[1]).toMatch(/\(hover: hover\) and \(pointer: fine\)/);
    expect(css.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "")).not.toContain(".edu-tag:hover");
  });

  it("rows: real tags always primary with their text, blank pills a pale tint, no shadows, soft edges, nothing without motion", () => {
    const css = readFileSync(resolve(__dirname, "../../index.css"), "utf8");
    const rule = (sel: string) => {
      const m = css.match(new RegExp(`(^|\\n)${sel.replace(/[.[\]()]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
      return m ? m[2] : "";
    };
    // a real tag is always the solid primary with blush text; nothing fades, clips or moves it
    const tag = rule(".edu-pill--tag");
    expect(tag).toMatch(/background:\s*hsl\(var\(--pill-active\)\)/);
    expect(tag).toMatch(/color:\s*hsl\(var\(--pill-active-text\)\)/);
    expect(tag).not.toMatch(/overflow|opacity|transform/);
    expect(rule(".edu-pill--blank")).toMatch(/background:\s*var\(--pill-blank\)/);
    expect(css).not.toMatch(/edu-pill[^{]*\[data-active\]|--pill-shadow|edu-pill__/);
    // soft start and end of the rows, as in the template
    expect(rule("#education[data-loop] .edu-rows")).toMatch(/mask-image:\s*linear-gradient\(to right, transparent/);
    // without motion the rows are not shown (the static list is)
    expect(rule(".edu-rows")).toMatch(/display:\s*none/);
  });
});
