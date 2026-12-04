import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { Experience } from "./Experience";
import { About } from "./About";
import { WorkIndex } from "./WorkIndex";
import { secondary } from "@/data/projects";
import { mockMedia } from "@/test/media";

// Owner-confirmed facts (2026-12-04): the STEG internship ran 1 Jul 2026 – 31 Aug 2026, shown in the
// site's month format; it is named "STEG Internship"; it is never called an end-of-studies internship.
// jsdom has no window.scrollTo; GSAP calls it on refresh
beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

describe("STEG text", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: false }));

  it("uses the confirmed dates in the site's month format, in Experience and in the More work row", () => {
    const exp = render(<Experience />).container;
    expect(exp.textContent).toContain("Tunisian Company of Electricity and Gas (STEG)");
    expect(exp.textContent).toContain("Jul 2026 – Aug 2026");
    const row = [...render(<WorkIndex items={secondary} />).container.querySelectorAll<HTMLElement>("[data-row]")].find((r) =>
      r.textContent!.includes("STEG"),
    )!;
    expect(row.querySelector(".work-row__name")!.textContent).toBe("STEG Internship");
    expect(row.textContent).toContain("Full-Stack & AI Engineering Intern · STEG");
    expect(row.querySelector(".work-row__year")!.textContent).toBe("Jul 2026 – Aug 2026");
  });

  it("STAR Assurances: Experience and the More work row show the owner's dates, Jul 2025 – Aug 2025", () => {
    const exp = render(<Experience />).container.textContent!;
    expect(exp).toContain("Jul 2025 – Aug 2025");
    expect(exp).not.toContain("Jun 2025 – Jul 2025");
    expect(secondary.find((w) => w.name === "STAR Challenge")!.dates).toBe("Jul 2025 – Aug 2025");
  });

  it("never calls it an end-of-studies internship, in any language", () => {
    const text = [<Experience key="e" />, <About key="a" />, <WorkIndex key="w" items={secondary} />]
      .map((el) => render(el).container.textContent!)
      .join(" ");
    expect(text).not.toMatch(/end-of-studies|end of studies|fin d.études/i);
  });
});
