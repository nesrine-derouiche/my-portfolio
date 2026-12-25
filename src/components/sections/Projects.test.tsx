import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Projects } from "./Projects";
import { featured } from "@/data/projects";
import { mockMedia } from "@/test/media";

const PUBLIC = join(__dirname, "../../../public");
const cases = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-case]")];
const imgs = (el: HTMLElement) => [...el.querySelectorAll<HTMLImageElement>(".case-shot img")];

// Owner-supplied files, in the order chosen in AUDIT-IMAGES.md.
const EXPECTED: Record<string, string[]> = {
  "fight-zone": ["home.png", "dashboard.png", "ai-quotes.png"],
  farmy: ["pres.jpeg", "preview.png", "dashboard-login.png"],
  anops: ["home.png", "apps.png", "finance.png"],
};

// jsdom has no window.scrollTo; ScrollTrigger calls it on refresh
beforeAll(() => {
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

describe("Featured projects", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: false }));

  it("shows AnOps, Fight Zone and Farmy in that order (owner, 2026-12-04)", () => {
    const { container } = render(<Projects />);
    expect(cases(container).map((c) => c.querySelector("h3")!.textContent)).toEqual(["AnOps", "Fight Zone", "Farmy"]);
  });

  it("shows the owner's three images per project with their file names, in order, one per stage line", () => {
    const { container } = render(<Projects />);
    cases(container).forEach((c, i) => {
      const id = featured[i].id;
      const files = imgs(c).map((img) => img.getAttribute("src")!.split("/").pop());
      expect(files).toEqual(EXPECTED[id]);
      expect(files).toHaveLength(3);
      expect(files).toHaveLength(featured[i].stages.length);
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

  it("keeps the sources' facts in her own voice, the owner's dates and one step per stage line", () => {
    const { container } = render(<Projects />);
    const [anops, fz, farmy] = cases(container);
    expect(fz.textContent).toContain("Jul 2026 – Aug 2026");
    expect(fz.textContent).toContain("Google Gemini API");
    expect(fz.textContent).toContain("Freelance client project"); // owner, 2026-12-04
    // two developers, and a team: shared work is never presented as solo work
    expect(fz.textContent).toContain("co-developed");
    expect(farmy.textContent).toContain("built as a team");
    expect(farmy.textContent).toContain("Feb 2026 – Jun 2026");
    expect(farmy.textContent).toContain("Hedera");
    cases(container).forEach((c, i) => expect(c.dataset.steps).toBe(String(featured[i].stages.length)));
    // AnOps: README (platform, her areas) and the owner's list of the parts she built (2026-12-04)
    expect(anops.textContent).toContain("Oct 2026 – Nov 2026");
    expect(anops.textContent).toContain("multi-tenant, AI-native platform");
    for (const part of [
      "I owned Marketing & Branding, Subscriptions and Project Documentation",
      "AI email templates tailored to each company",
      "AI logo generation",
      "a Telegram integration",
      "Facebook publishing with AI-written posts",
      "My modules also connect to the AI Command Center",
    ])
      expect(anops.textContent).toContain(part);
    // her own voice; the AI work is hers, not credited away
    expect(anops.textContent).not.toMatch(/\b(her|she)\b|Karim|credited to another/i);
    expect(featured[0].description!.split(/\s+/).length).toBeLessThanOrEqual(75);
    const anopsStack = [...anops.querySelector("[aria-label$='technologies']")!.children].map((li) => li.textContent);
    expect(anopsStack).toEqual(expect.arrayContaining(["MongoDB", "Meta Graph API", "Telegram Bot API"]));
    expect(anops.textContent).not.toContain("Finance & Invoicing dashboard");
  });

  it("no longer renders the placeholder panel", () => {
    const { container } = render(<Projects />);
    expect(container.querySelector("[data-placeholder]")).toBeNull();
  });
});

describe("Featured layouts by device", () => {
  const seq = (c: HTMLElement) => cases(c).map((b) => b.dataset.sequence ?? "-");

  it("desktop with motion: the pin sequence is on and the first screen is active", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<Projects />);
    expect(seq(container)).toEqual(["on", "on", "on"]);
    for (const c of cases(container)) {
      expect(c.dataset.stage).toBe("0");
      expect([...c.querySelectorAll<HTMLElement>("[data-shot]")].map((s) => s.dataset.state)[0]).toBe("active");
    }
  });

  it("touch: no pin; a swipe row with one aria-hidden dot per screen that follows the scroll", () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<Projects />);
    expect(seq(container)).toEqual(["-", "-", "-"]);
    const block = cases(container)[0];
    const dots = block.querySelector<HTMLElement>(".case-dots")!;
    expect(dots.getAttribute("aria-hidden")).toBe("true");
    expect(dots.children).toHaveLength(3);
    expect(dots.children[0].hasAttribute("data-on")).toBe(true);
    // jsdom has no layout: give the slides a width, then swipe to the second one
    const row = block.querySelector<HTMLElement>(".case-media")!;
    Object.defineProperty(row.firstElementChild, "offsetWidth", { value: 300 });
    row.scrollLeft = 300;
    fireEvent.scroll(row);
    expect(dots.children[1].hasAttribute("data-on")).toBe(true);
    expect(dots.children[0].hasAttribute("data-on")).toBe(false);
  });

  it("reduced motion: no pin and no stage highlighting, every screen in the list", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<Projects />);
    expect(seq(container)).toEqual(["-", "-", "-"]);
    expect(cases(container).every((c) => c.dataset.stage === undefined)).toBe(true);
    expect(cases(container).flatMap(imgs)).toHaveLength(9);
  });
});
