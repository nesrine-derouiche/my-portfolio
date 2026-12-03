import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, fireEvent, act, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { WorkIndex } from "./WorkIndex";
import { secondary } from "@/data/projects";
import { Follower, PREVIEW, fitBox, placeCard } from "@/lib/work-preview";
import { mockMedia } from "@/test/media";

const rows = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>("[data-row]")];
const card = () => document.querySelector<HTMLElement>("[data-work-preview]");
const visible = () => card()?.hasAttribute("data-visible") ?? false;
const flush = () => act(async () => await Promise.resolve());

// jsdom has no PointerEvent: a MouseEvent carrying pointerType stands in. React builds
// onPointerEnter/Leave from pointerover/pointerout with a relatedTarget, so send those.
function pointer(el: Element, type: string, x = 300, y = 300) {
  const native = type === "pointerenter" ? "pointerover" : type === "pointerleave" ? "pointerout" : type;
  const e = new MouseEvent(native, { bubbles: true, clientX: x, clientY: y, relatedTarget: native === type ? null : document.body });
  Object.assign(e, { pointerId: 1, pointerType: "mouse" });
  fireEvent(el, e);
}

describe("More work index rows", () => {
  beforeEach(() => mockMedia({ fine: false, reduce: false }));

  it("lists the site's projects, in the site's order, each a link with its name", () => {
    const { container } = render(<WorkIndex items={secondary} />);
    expect(rows(container).map((r) => r.querySelector(".work-row__name")!.textContent)).toEqual(["Tache-Lik", "STAR Challenge", "eco.net", "HireUp"]);
    rows(container).forEach((r, i) => {
      const link = r.querySelector<HTMLAnchorElement>(".work-row__link")!;
      expect(link.getAttribute("href")).toBe(secondary[i].links[0].href);
      expect(link.textContent).toBe(`${secondary[i].name} (GitHub, opens in a new tab)`);
      expect(r.querySelector(".work-row__no")!.textContent).toBe(String(i + 1).padStart(2, "0"));
    });
  });

  it("keeps the site's text: description, credit, stack, links; a year only where the site gives one", () => {
    const { container } = render(<WorkIndex items={secondary} />);
    rows(container).forEach((r, i) => {
      const w = secondary[i];
      expect(r.textContent).toContain(w.description);
      expect(r.textContent).toContain(w.credit);
      expect([...within(r).getByRole("list", { name: `${w.name} technologies` }).children].map((li) => li.textContent)).toEqual(w.stack);
      expect([...within(r).getByRole("list", { name: `${w.name} on GitHub` }).querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(w.links.map((l) => l.href));
      expect(w.description.startsWith(w.type)).toBe(true);
    });
    expect(rows(container).map((r) => r.querySelector(".work-row__year")?.textContent ?? null)).toEqual([null, null, "2024–2025", null]);
  });
});

describe("Touch fallback and reduced motion", () => {
  it("touch: no floating preview; rows with an image show it inline, with alt text", () => {
    mockMedia({ fine: false, reduce: false });
    const { container } = render(<WorkIndex items={secondary} />);
    expect(card()).toBeNull();
    expect(container.querySelector("ol")!.dataset.preview).toBe("inline");
    const thumbs = rows(container).map((r) => r.querySelector<HTMLImageElement>(".work-row__thumb img"));
    expect(thumbs.map((t) => t?.getAttribute("src") ?? null)).toEqual(["/projects/tachelik/home.png", null, "/projects/econet/home.png", "/projects/hireup/home.png"]);
    for (const t of thumbs.filter(Boolean)) expect(t!.alt.length).toBeGreaterThan(20);
    // a tap is not a hover: pointer events do nothing
    pointer(rows(container)[0], "pointermove");
    expect(card()).toBeNull();
  });

  it("reduced motion on desktop: no follow card, inline thumbnails instead", () => {
    mockMedia({ fine: true, reduce: true });
    const { container } = render(<WorkIndex items={secondary} />);
    expect(card()).toBeNull();
    expect(container.querySelectorAll(".work-row__thumb")).toHaveLength(3);
  });
});

describe("Floating preview (desktop, motion)", () => {
  beforeEach(() => {
    mockMedia({ fine: true, reduce: false });
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  });
  afterEach(() => vi.useRealTimers());

  it("is one aria-hidden card with an image layer per project that has one, and no inline thumbs", () => {
    const { container } = render(<WorkIndex items={secondary} />);
    expect(card()!.getAttribute("aria-hidden")).toBe("true");
    expect([...card()!.querySelectorAll<HTMLElement>("[data-layer]")].map((l) => l.dataset.layer)).toEqual(["0", "2", "3"]);
    expect(card()!.querySelectorAll("img")).toHaveLength(3);
    for (const img of card()!.querySelectorAll("img")) {
      expect(img.alt).toBe("");
      expect(Number(img.getAttribute("width"))).toBeGreaterThan(0);
    }
    expect(container.querySelectorAll(".work-row__thumb")).toHaveLength(0);
  });

  it("shows on hover, switches layers between rows without hiding, hides after leaving the index", async () => {
    const { container } = render(<WorkIndex items={secondary} />);
    const list = container.querySelector("ol")!;
    const [r0, r1, r2] = rows(container);
    pointer(list, "pointerenter");
    pointer(r0.querySelector(".work-row__link")!, "pointermove", 300, 200);
    await flush();
    expect(visible()).toBe(true);
    expect(card()!.querySelector("[data-active]")!.getAttribute("data-layer")).toBe("0");

    // to eco.net: the card stays visible the whole way (no flicker), the layer cross-fades
    pointer(r2, "pointermove", 300, 400);
    expect(visible()).toBe(true);
    await flush();
    expect(visible()).toBe(true);
    expect(card()!.querySelector("[data-active]")!.getAttribute("data-layer")).toBe("2");

    // STAR Challenge has no image: no empty card
    pointer(r1, "pointermove", 300, 300);
    expect(visible()).toBe(false);
    pointer(r2, "pointermove", 300, 400);
    await flush();
    expect(visible()).toBe(true);

    // leave the index: still shown during the grace delay, then hidden
    pointer(list, "pointerleave");
    expect(visible()).toBe(true);
    act(() => vi.advanceTimersByTime(PREVIEW.hideDelay + 10));
    expect(visible()).toBe(false);
  });

  it("re-entering within the grace delay cancels the hide (row gaps never flicker)", async () => {
    const { container } = render(<WorkIndex items={secondary} />);
    const list = container.querySelector("ol")!;
    pointer(rows(container)[0], "pointermove");
    await flush();
    pointer(list, "pointerleave");
    act(() => vi.advanceTimersByTime(60));
    pointer(list, "pointerenter");
    pointer(rows(container)[0], "pointermove", 320, 210);
    act(() => vi.advanceTimersByTime(PREVIEW.hideDelay * 2));
    expect(visible()).toBe(true);
  });

  it("keyboard: focusing a row shows its preview; Escape hides it; leaving the index hides it", async () => {
    const { container } = render(
      <>
        <WorkIndex items={secondary} />
        <button>after</button>
      </>,
    );
    const link = rows(container)[2].querySelector<HTMLAnchorElement>(".work-row__link")!;
    link.matches = ((sel: string) => sel === ":focus-visible" || Element.prototype.matches.call(link, sel)) as typeof link.matches;
    act(() => link.focus());
    await flush();
    expect(visible()).toBe(true);
    expect(card()!.querySelector("[data-active]")!.getAttribute("data-layer")).toBe("2");
    fireEvent.keyDown(link, { key: "Escape" });
    expect(visible()).toBe(false);
    expect(document.activeElement).toBe(link); // focus stays on the row
    act(() => link.blur());
    act(() => link.focus());
    await flush();
    expect(visible()).toBe(true);
    act(() => container.querySelector("button")!.focus());
    expect(visible()).toBe(false);
  });
});

describe("Preview maths", () => {
  const B = { left: 16, top: 96, right: 1424, bottom: 884 };
  const size = { w: 360, h: 188 };

  it("fits each image's own aspect ratio into the box", () => {
    expect(fitBox(1875, 999)).toEqual({ w: 360, h: 192 });
    expect(fitBox(1206, 2622)).toEqual({ w: 120, h: 260 });
  });

  it("sits right of the pointer, centred on it vertically", () => {
    expect(placeCard(500, 400, size, B)).toEqual({ x: 500 + PREVIEW.offset, y: 400 - 94, flipX: false });
  });

  it("flips to the left near the right edge and clamps to the visible band", () => {
    const p = placeCard(1300, 400, size, B);
    expect(p.flipX).toBe(true);
    expect(p.x).toBe(1300 - PREVIEW.offset - 360);
    expect(placeCard(500, 20, size, B).y).toBe(B.top); // under the header
    expect(placeCard(500, 900, size, B).y).toBe(B.bottom - 188); // above the footer
    expect(placeCard(5, 400, size, B).x).toBeGreaterThanOrEqual(B.left);
  });

  it("follows with easing (about 15% of the gap per 60fps frame), never snapping, then settles", () => {
    const el = document.createElement("div");
    let t = 0;
    const f = new Follower(el, { raf: { request: () => 1, cancel: () => {} }, now: () => t });
    f.jump(0, 0);
    f.aim(100, 0);
    t += 1000 / 60;
    f.step(t);
    expect(f.x).toBeCloseTo(100 * PREVIEW.lerp, 5);
    expect(PREVIEW.lerp).toBeGreaterThanOrEqual(0.12);
    expect(PREVIEW.lerp).toBeLessThanOrEqual(0.18);
    expect(f.tilt).not.toBe(0); // leans while catching up
    let frames = 1;
    while (f.step((t += 1000 / 60)) && frames < 400) frames++;
    expect(frames).toBeGreaterThan(20);
    expect(f.x).toBe(100);
    expect(f.tilt).toBe(0);
    expect(el.style.transform).toBe("translate3d(100.00px, 0.00px, 0) rotate(0.000deg)");
  });
});

describe("Index text contrast (WCAG AA)", () => {
  const css = readFileSync(join(__dirname, "../../styles/tokens.css"), "utf8");
  const block = (sel: string) => css.slice(css.indexOf(sel + " {"), css.indexOf("}", css.indexOf(sel + " {")));
  const token = (b: string, name: string): number[] => {
    const v = b.match(new RegExp(`--${name}:\\s*([^;]+);`))![1].trim();
    const ref = v.match(/var\(--([\w-]+)\)/);
    if (ref) return token(b, ref[1]);
    return v.split(/\s+/).map(parseFloat);
  };
  const rgb = ([h, s, l]: number[]) => {
    s /= 100;
    l /= 100;
    const k = (n: number) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
  };
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const over = (fg: number[], bg: number[], alpha: number) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };

  for (const theme of [":root", ".dark"]) {
    it(`${theme}: numbers, type line, stack, year and the coral name pass AA`, () => {
      const b = block(theme);
      const bg = rgb(token(b, "background"));
      const fg = rgb(token(b, "foreground"));
      expect(ratio(over(fg, bg, 0.8), bg)).toBeGreaterThanOrEqual(4.5); // text-foreground/80 (small)
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(rgb(token(b, "primary-text")), bg)).toBeGreaterThanOrEqual(4.5); // coral, any size
    });
  }
  it("light mode small coral is #b13125", () => {
    const [r, g, b] = rgb(token(block(":root"), "primary-text")).map((v) => Math.round(v * 255));
    expect([r, g, b]).toEqual([0xb1, 0x31, 0x25]);
  });
});
