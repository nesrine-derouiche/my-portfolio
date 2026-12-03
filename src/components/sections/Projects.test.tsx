import { describe, it, expect, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Projects } from "./Projects";
import { featured } from "@/data/projects";
import { mockMedia } from "@/test/media";

const PUBLIC = join(__dirname, "../../../public");
const cases = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-case]")];
const imgs = (el: HTMLElement) => [...el.querySelectorAll<HTMLImageElement>(".case-shot img")];

// Owner-supplied files, in the order chosen in AUDIT-IMAGES.md. Farmy's folder has two images.
const EXPECTED: Record<string, string[]> = {
  "fight-zone": ["home.jpg", "dashboard.jpg", "admin.jpg"],
  farmy: ["pres.jpeg", "preview.png"],
  anops: ["home.png", "apps.png", "finance.png"],
};

describe("Featured projects", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: false }));

  it("shows Fight Zone, Farmy and AnOps in that order", () => {
    const { container } = render(<Projects />);
    expect(cases(container).map((c) => c.querySelector("h3")!.textContent)).toEqual(["Fight Zone", "Farmy", "AnOps"]);
  });

  it("shows the owner's images with their file names, in order (three where the folder has three)", () => {
    const { container } = render(<Projects />);
    cases(container).forEach((c, i) => {
      const id = featured[i].id;
      const files = imgs(c).map((img) => img.getAttribute("src")!.split("/").pop());
      expect(files).toEqual(EXPECTED[id]);
      if (id !== "farmy") expect(files).toHaveLength(3);
    });
  });

  it("repeats no image within a project", () => {
    const { container } = render(<Projects />);
    for (const c of cases(container)) {
      const srcs = imgs(c).map((i) => i.getAttribute("src"));
      expect(new Set(srcs).size).toBe(srcs.length);
    }
  });

  it("references only files that exist, with width, height, alt, srcset and lazy loading", () => {
    const { container } = render(<Projects />);
    for (const img of cases(container).flatMap(imgs)) {
      expect(existsSync(join(PUBLIC, img.getAttribute("src")!))).toBe(true);
      expect(Number(img.getAttribute("width"))).toBeGreaterThan(0);
      expect(Number(img.getAttribute("height"))).toBeGreaterThan(0);
      expect(img.alt.length).toBeGreaterThan(20);
      expect(img.getAttribute("loading")).toBe("lazy");
      const source = img.parentElement!.querySelector("source")!;
      expect(source.getAttribute("type")).toBe("image/webp");
      for (const part of source.getAttribute("srcset")!.split(", ")) expect(existsSync(join(PUBLIC, part.split(" ")[0]))).toBe(true);
    }
  });

  it("keeps the CV text and one step per stage line", () => {
    const { container } = render(<Projects />);
    const [fz, farmy, anops] = cases(container);
    expect(fz.textContent).toContain("Jul 2026 – Aug 2026");
    expect(fz.textContent).toContain("Google Gemini API");
    expect(farmy.textContent).toContain("Feb 2026 – Jun 2026");
    expect(farmy.textContent).toContain("Hedera");
    cases(container).forEach((c, i) => expect(c.dataset.steps).toBe(String(featured[i].stages.length)));
    // AnOps: no CV/README text exists, so no dates, description or stack are shown
    expect(anops.querySelector("[aria-label$='technologies']")).toBeNull();
  });

  it("no longer renders the placeholder panel", () => {
    const { container } = render(<Projects />);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
  });
});
