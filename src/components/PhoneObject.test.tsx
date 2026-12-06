import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, within, act } from "@testing-library/react";
import { featured } from "@/data/projects";
import { PhoneObject } from "./PhoneObject";
import { VIEWS, SWIPE } from "./phone-views";
import { AVAILABILITY, EMAIL, GITHUB, HEADLINE, HIGHLIGHTS, LINKEDIN, PHONE, LOCATION, skillGroups } from "@/data/profile";
import { mockMedia } from "@/test/media";

const tabs = () => screen.getAllByRole("tab");
const selected = () => tabs().find((t) => t.getAttribute("aria-selected") === "true")!;
const views = (c: HTMLElement) => c.querySelector<HTMLElement>("[data-phone-views]")!;
// Panels a screen reader can reach: not hidden, not aria-hidden.
const readable = (c: HTMLElement) =>
  [...c.querySelectorAll<HTMLElement>("[role=tabpanel]")].filter((p) => !p.hidden && p.getAttribute("aria-hidden") !== "true");

// jsdom has no PointerEvent: a MouseEvent of the pointer type carries the coordinates.
function pointer(el: HTMLElement, type: string, pointerType: string, clientX: number, clientY: number) {
  const e = new MouseEvent(type, { bubbles: true, clientX, clientY });
  Object.assign(e, { pointerId: 1, pointerType });
  fireEvent(el, e);
}
function swipe(c: HTMLElement, dx: number, dy: number, pointerType = "touch") {
  pointer(views(c), "pointerdown", pointerType, 200, 300);
  pointer(views(c), "pointerup", pointerType, 200 + dx, 300 + dy);
}

describe("PhoneObject tabs", () => {
  beforeEach(() => mockMedia({ fine: true, reduce: true }));

  it("is a tablist of Overview, Stack, Work and Contact with one panel per tab", () => {
    const { container } = render(<PhoneObject />);
    expect(screen.getByRole("tablist", { name: "Profile views" })).toBeInTheDocument();
    expect(tabs().map((t) => t.textContent)).toEqual(VIEWS.map((v) => v.label));
    for (const t of tabs()) {
      const panel = container.ownerDocument.getElementById(t.getAttribute("aria-controls")!)!;
      expect(panel.getAttribute("role")).toBe("tabpanel");
      expect(panel.getAttribute("aria-labelledby")).toBe(t.id);
    }
  });

  it("starts on Overview with a roving tabindex and only that panel readable", () => {
    const { container } = render(<PhoneObject />);
    expect(selected().textContent).toBe("Overview");
    expect(tabs().map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(readable(container).map((p) => p.getAttribute("aria-labelledby"))).toEqual([selected().id]);
  });

  it("selects on click and moves the roving tabindex", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Work" }));
    expect(selected().textContent).toBe("Work");
    expect(tabs().map((t) => t.tabIndex)).toEqual([-1, -1, 0, -1]);
    expect(readable(container)).toHaveLength(1);
    expect(within(readable(container)[0]).getByText("Fight Zone")).toBeInTheDocument();
  });

  it("Work lists AnOps, Fight Zone and Farmy with the featured blocks' wording", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Work" }));
    const view = readable(container)[0];
    expect([...view.querySelectorAll(".phone-row-title")].map((t) => t.textContent)).toEqual(["AnOps", "Fight Zone", "Farmy"]);
    expect(view.querySelectorAll(".phone-card")).toHaveLength(3);
    view.querySelectorAll(".phone-card-media img").forEach((img, i) => {
      expect(img.getAttribute("srcset")).toContain(`/projects/${featured[i].id}/`);
      expect(img.getAttribute("width")).toBeTruthy();
    });
    for (const f of featured) {
      expect(view.textContent).toContain(f.kind!);
      expect(view.textContent).toContain(f.dates!);
    }
  });

  it("follows arrow keys (wrapping), Home and End, moving focus with the selection", () => {
    render(<PhoneObject />);
    const list = screen.getByRole("tablist");
    tabs()[0].focus();
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(selected().textContent).toBe("Stack");
    expect(document.activeElement).toBe(selected());
    fireEvent.keyDown(list, { key: "End" });
    expect(selected().textContent).toBe("Contact");
    fireEvent.keyDown(list, { key: "ArrowRight" });
    expect(selected().textContent).toBe("Overview");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(selected().textContent).toBe("Contact");
    fireEvent.keyDown(list, { key: "Home" });
    expect(selected().textContent).toBe("Overview");
    expect(document.activeElement).toBe(selected());
  });
});

describe("PhoneObject swipe", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: true }));

  it(`changes view on a horizontal touch swipe past ${SWIPE.min}px: left for next, right for previous`, () => {
    const { container } = render(<PhoneObject />);
    swipe(container, -(SWIPE.min + 10), 4);
    expect(selected().textContent).toBe("Stack");
    swipe(container, SWIPE.min + 10, -4);
    expect(selected().textContent).toBe("Overview");
  });

  it("ignores short swipes, mostly vertical swipes (page scroll) and a mouse press without a drag", () => {
    const { container } = render(<PhoneObject />);
    swipe(container, -(SWIPE.min - 8), 0);
    swipe(container, -(SWIPE.min + 20), 80); // more vertical than SWIPE.ratio allows
    swipe(container, -120, 0, "mouse");
    expect(selected().textContent).toBe("Overview");
  });

  it("leaves vertical panning to the browser", () => {
    const { container } = render(<PhoneObject />);
    expect(views(container).className).toContain("phone-views"); // touch-action: pan-y lives on this class
  });
});

describe("PhoneObject content", () => {
  beforeEach(() => mockMedia({ fine: true, reduce: true }));

  it("shows the owner's headline, the availability line and the CV summary", () => {
    render(<PhoneObject />);
    expect(screen.getByText(HEADLINE)).toBeInTheDocument();
    expect(HEADLINE).toBe("AI & Mobile Developer | React, Angular, Swift, Kotlin & Python");
    expect(screen.getByText(AVAILABILITY)).toBeInTheDocument();
    expect(AVAILABILITY).toBe("Open to international relocation · Available January 2027");
  });

  it("has at most 6 highlight chips, each a CV skill", () => {
    render(<PhoneObject />);
    const cv = skillGroups.flatMap((g) => g.skills);
    const chips = within(screen.getByRole("list", { name: "Highlighted skills" })).getAllByRole("listitem").map((l) => l.textContent);
    expect(chips).toEqual([...HIGHLIGHTS]);
    expect(chips.length).toBeLessThanOrEqual(6);
    for (const c of chips) expect(cv.map((s) => s.replace(/\.js$/, ""))).toContain(c);
  });

  it("lists the CV skill groups in Stack exactly as the Skills section does", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Stack" }));
    const panel = readable(container)[0];
    for (const g of skillGroups) {
      const list = within(panel).getByRole("list", { name: g.title });
      expect(within(list).getAllByRole("listitem").map((l) => l.textContent)).toEqual(g.skills);
      expect(within(panel).getByRole("heading", { name: g.title })).toBeInTheDocument();
    }
    expect(within(panel).getByRole("list", { name: "Highlights" }).textContent).toBe(
      "ReactAngularSwiftKotlinPythonFlutter",
    );
  });

  it("links Work to the Projects section and Contact to the existing destinations only", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Work" }));
    const work = within(readable(container)[0]).getAllByRole("link");
    expect(work.map((a) => a.getAttribute("href"))).toEqual(featured.map((f) => `#${f.id}-title`));
    fireEvent.click(screen.getByRole("tab", { name: "Contact" }));
    const contact = within(readable(container)[0]).getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(contact).toEqual([`mailto:${EMAIL}`, LINKEDIN, GITHUB, PHONE.href]);
    const panel = readable(container)[0];
    expect(panel.textContent).toContain(LOCATION);
    expect(panel.textContent).not.toMatch(/is-a\.dev|portfolio/i);
    for (const l of ["Email", "LinkedIn", "GitHub", "Phone", "Location"]) expect(within(panel).getByText(l)).toBeInTheDocument();
    expect(within(readable(container)[0]).getByRole("button", { name: /copy email address/i })).toBeInTheDocument();
  });

  it("keeps decorative parts out of the accessibility tree", () => {
    const { container } = render(<PhoneObject />);
    for (const el of container.querySelectorAll("[data-phone-float], .phone-slab, .phone-edge")) {
      expect(el.closest("[aria-hidden='true']")).not.toBeNull();
    }
  });
});

describe("PhoneObject motion", () => {
  it("changes view instantly under reduced motion: no leaving panel, no transforms", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Contact" }));
    const shown = [...container.querySelectorAll<HTMLElement>("[role=tabpanel]")].filter((p) => !p.hidden);
    expect(shown).toHaveLength(1);
    expect(shown[0].style.transform).toBe("");
    expect(shown[0].style.opacity).toBe("");
  });

  it("with motion, keeps the outgoing panel out of reach while it fades", () => {
    mockMedia({ fine: true, reduce: false });
    const { container } = render(<PhoneObject />);
    act(() => fireEvent.click(screen.getByRole("tab", { name: "Stack" })));
    const shown = [...container.querySelectorAll<HTMLElement>("[role=tabpanel]")].filter((p) => !p.hidden);
    const leaving = shown.find((p) => p.getAttribute("aria-hidden") === "true");
    if (leaving) expect(leaving.hasAttribute("inert")).toBe(true);
    expect(readable(container)).toHaveLength(1);
    expect(readable(container)[0].getAttribute("aria-labelledby")).toBe(selected().id);
  });

  it("tilts only with a fine pointer and motion allowed", () => {
    mockMedia({ fine: true, reduce: false });
    const a = render(<PhoneObject />);
    expect(a.container.querySelector("[data-tilt='on']")).not.toBeNull();
    a.unmount();
    mockMedia({ fine: false, reduce: false });
    const b = render(<PhoneObject />);
    expect(b.container.querySelector("[data-tilt]")).toBeNull();
    b.unmount();
    mockMedia({ fine: true, reduce: true });
    const c = render(<PhoneObject />);
    expect(c.container.querySelector("[data-tilt]")).toBeNull();
  });
});

describe("PhoneObject profile hero", () => {
  beforeEach(() => mockMedia({ fine: true, reduce: true }));

  it("Overview shows the nesrine-pro portrait with width and height, and no compact header", () => {
    const { container } = render(<PhoneObject />);
    const img = container.querySelector<HTMLImageElement>("[data-phone-portrait]")!;
    expect(img.getAttribute("src")).toContain("nesrine-pro");
    expect(img.getAttribute("srcset")).toContain("2x");
    expect(img.getAttribute("width")).toBeTruthy();
    expect(img.getAttribute("height")).toBeTruthy();
    expect(container.querySelector(".phone-top")).toBeNull();
    expect(container.innerHTML).not.toContain("nesrine-profile");
  });

  it("other tabs show a compact header with a 40px avatar and no portrait", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Stack" }));
    const avatar = container.querySelector<HTMLImageElement>(".phone-top img")!;
    expect(avatar.getAttribute("width")).toBe("40");
    expect(avatar.getAttribute("src")).toContain("nesrine-avatar");
    expect(readable(container)[0].querySelector("[data-phone-portrait]")).toBeNull();
  });
});

describe("PhoneObject scrolling screens", () => {
  beforeEach(() => mockMedia({ fine: true, reduce: true }));

  it("keeps each tab's scroll position when switching away and back", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Stack" }));
    readable(container)[0].scrollTop = 120;
    fireEvent.click(screen.getByRole("tab", { name: "Work" }));
    readable(container)[0].scrollTop = 0;
    fireEvent.click(screen.getByRole("tab", { name: "Stack" }));
    expect(readable(container)[0].scrollTop).toBe(120);
  });

  it("scrolls inside the screen: panels scroll on their own and contain overscroll", async () => {
    const css = (await import("node:fs")).readFileSync("src/index.css", "utf8");
    const panel = css.slice(css.indexOf(".phone-panel {"), css.indexOf("}", css.indexOf(".phone-panel {")));
    expect(panel).toContain("overflow-y: auto");
    expect(css).toMatch(/\.phone-panel\[data-scrolls\]\s*{\s*overscroll-behavior-y: contain/);
    expect(css).toMatch(/\.phone-views {[^}]*mask-image/);
  });
});

describe("PhoneObject device interaction", () => {
  it("hover raise is desktop-only and motion-safe; tappable items use press-scale", async () => {
    mockMedia({ fine: true, reduce: true });
    const css = (await import("node:fs")).readFileSync("src/index.css", "utf8");
    expect(css).toMatch(/\(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\) {\s*\.phone-chip:hover,\s*\.phone-row:hover,\s*\.phone-card:hover/);
    render(<PhoneObject />);
    for (const t of tabs()) expect(t.className).toContain("press-scale");
  });
});

describe("PhoneObject contact copy", () => {
  it("the Copy button shows Copied on the button and reverts after about 2 s", async () => {
    mockMedia({ fine: true, reduce: true });
    vi.useFakeTimers();
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Contact" }));
    const btn = within(readable(container)[0]).getByRole("button", { name: /copy email address/i });
    expect(btn.textContent).toContain("Copy");
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(btn.getAttribute("data-copied")).toBe("true");
    expect(btn.getAttribute("aria-label")).toMatch(/copied/i);
    await act(async () => {
      vi.advanceTimersByTime(2100);
    });
    expect(btn.hasAttribute("data-copied")).toBe(false);
    vi.useRealTimers();
  });
});

describe("PhoneObject mouse drag", () => {
  beforeEach(() => mockMedia({ fine: true, reduce: true }));

  it("a vertical mouse drag scrolls the view and does not count as a click", () => {
    const { container } = render(<PhoneObject />);
    fireEvent.click(screen.getByRole("tab", { name: "Work" }));
    const panel = readable(container)[0];
    panel.scrollTop = 100;
    pointer(views(container), "pointerdown", "mouse", 200, 300);
    pointer(views(container), "pointermove", "mouse", 200, 260);
    expect(panel.scrollTop).toBe(140);
    pointer(views(container), "pointerup", "mouse", 200, 260);
    const card = panel.querySelector("a")!;
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    card.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(selected().textContent).toBe("Work");
  });

  it("a sideways mouse drag changes view; a plain click still works", () => {
    const { container } = render(<PhoneObject />);
    pointer(views(container), "pointerdown", "mouse", 300, 300);
    pointer(views(container), "pointermove", "mouse", 240, 302);
    pointer(views(container), "pointerup", "mouse", 200, 302);
    expect(selected().textContent).toBe("Stack");
    pointer(views(container), "pointerdown", "mouse", 200, 300);
    pointer(views(container), "pointerup", "mouse", 200, 300);
    fireEvent.click(screen.getByRole("tab", { name: "Contact" }));
    const link = readable(container)[0].querySelector("a")!;
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });

  it("only the screen takes the pointer, so a tilted device never hides its links behind its wrappers", async () => {
    const css = (await import("node:fs")).readFileSync("src/index.css", "utf8");
    expect(css).toMatch(/\.hero-phone,[^{]*\.phone-slab {\s*pointer-events: none/);
    expect(css).toMatch(/\.phone-frame {\s*pointer-events: auto/);
  });
});
