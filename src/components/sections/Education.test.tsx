import { describe, it, expect, beforeAll } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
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

  it("splits letters only for the visual layer; screen readers get one unbroken string", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const degree = container.querySelector("[data-degree]")!;
    expect(degree.querySelector(".sr-only")!.textContent).toBe("Engineering Degree, Computer Science");
    const lit = [...container.querySelectorAll("[data-lit]")];
    expect(lit.map((l) => l.textContent).join("")).toBe("EngineeringDegree,ComputerScience");
    for (const w of lit) expect(w.closest("[aria-hidden='true']")).not.toBeNull();
  });
});

describe("Education motion", () => {
  it("with motion: letters are driven, the rows loop and the list becomes screen-reader only", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Education />);
    expect(container.querySelector("#education")!.getAttribute("data-loop")).toBe("on");
    for (const l of container.querySelectorAll<HTMLElement>("[data-lit]")) {
      expect(+l.style.opacity).toBeGreaterThanOrEqual(DIM);
      expect(+l.style.opacity).toBeLessThanOrEqual(1);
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
    // one set per row holds the real tags in order; the rest are repeats of it
    const firstSets = [...rows.querySelectorAll("[data-track]")].map((t) => [...t.firstElementChild!.children].map((c) => c.textContent));
    expect(firstSets.flat()).toEqual(COURSEWORK);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(COURSEWORK);
    expect(rows.querySelectorAll("a, button, [tabindex]")).toHaveLength(0);
  });

  it("the pause control toggles with a clear name and state", () => {
    mockMedia({ fine: true, reduce: false });
    render(<Education />);
    const btn = screen.getByRole("button", { name: "Pause coursework motion" });
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(btn);
    const play = screen.getByRole("button", { name: "Play coursework motion" });
    expect(play.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(play);
    expect(screen.getByRole("button", { name: "Pause coursework motion" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("reduced motion: no inline transforms or opacity, all text and tags at full ink", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Education />);
    const els = container.querySelectorAll("[data-lit], [data-chip], [data-track], [data-pill]");
    expect(els.length).toBe(33 + 8 + 3 + 8 * 8);
    for (const e of els) expect(e.getAttribute("style")).toBeNull();
    expect(container.querySelector("#education")!.hasAttribute("data-loop")).toBe(false);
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
