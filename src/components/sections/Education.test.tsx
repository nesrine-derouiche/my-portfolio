import { describe, it, expect, beforeAll } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Education } from "./Education";
import { DIM } from "@/lib/edu-motion";
import { mockMedia } from "@/test/media";

beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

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
    expect(container.querySelector(".edu-meta")!.textContent).toBe("Sep 2022 – Present·Ariana, Tunisia");
    const list = screen.getByRole("list", { name: "Relevant coursework" });
    expect(within(list).getAllByRole("listitem").map((li) => li.textContent)).toEqual(COURSEWORK);
    // Tags have no action, so no focus stops
    expect(list.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
  });

  it("splits words only for the visual layer; screen readers get one unbroken string", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const degree = container.querySelector("[data-degree]")!;
    expect(degree.querySelector(".sr-only")!.textContent).toBe("Engineering Degree, Computer Science");
    expect(screen.getByRole("heading", { level: 4 }).querySelector(".sr-only")!.textContent).toBe("Relevant coursework");
    const lit = [...container.querySelectorAll("[data-lit]")];
    expect(lit.map((w) => w.textContent!.trim())).toEqual(["Engineering", "Degree,", "Computer", "Science", "Relevant", "coursework"]);
    for (const w of lit) expect(w.closest("[aria-hidden='true']")).not.toBeNull();
  });
});

describe("Education motion", () => {
  // jsdom has no layout, so ScrollTrigger may place progress anywhere: check the styles are
  // written and stay inside the effect's range (browser positions are checked in qa/edu-check.mjs)
  it("with motion: words and tags are driven (inline opacity and transform within range)", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    for (const w of container.querySelectorAll<HTMLElement>("[data-lit]")) {
      expect(+w.style.opacity).toBeGreaterThanOrEqual(DIM);
      expect(+w.style.opacity).toBeLessThanOrEqual(1);
    }
    for (const t of container.querySelectorAll<HTMLElement>("[data-chip]")) expect(t.style.transform).toMatch(/^translate3d\(0, [\d.]+px, 0\) scale\([\d.]+\)$/);
  });

  it("reduced motion: no inline transforms or opacity, all text and tags at full ink", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const els = container.querySelectorAll("[data-lit], [data-chip]");
    expect(els.length).toBe(14);
    for (const e of els) expect(e.getAttribute("style")).toBeNull();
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
});
