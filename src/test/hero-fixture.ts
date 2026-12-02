/**
 * A stand-in hero for assembly tests: jsdom has no layout, so each piece gets a fixed box.
 * Pieces in assembly order: badge, two name lines, paragraph, buttons, social, phone. The identity
 * line is not a piece: its words rise from their masks.
 */
export function buildHero({ hidden = [] as number[], offscreen = [] as number[] } = {}) {
  const hero = document.createElement("section");
  hero.innerHTML = `
    <div data-hero-panel><div data-hero-phone></div></div>
    <div data-hero-type>
      <a data-hero-badge href="#contact">Open to international relocation</a>
      <h1 data-hero-title><span data-hero-line>Nesrine</span> <span data-hero-line>Derouiche</span></h1>
      <p data-hero-identity><span class="sr-only">AI &amp; Software Engineer</span><span aria-hidden="true"><span class="identity-mask"><span data-identity-word>AI</span></span> <span class="identity-mask"><span data-identity-word>&amp;</span></span> <span class="identity-mask"><span data-identity-word>Software</span></span> <span class="identity-mask"><span data-identity-word>Engineer</span></span></span></p>
      <p data-hero-in>Final-year Computer Engineering student</p>
      <div data-hero-in><button>View my work</button><a href="https://example.com">LinkedIn</a></div>
      <div data-hero-in><a href="https://github.com">GitHub</a></div>
    </div>`;
  document.body.appendChild(hero);
  const order = [
    "[data-hero-badge]",
    "[data-hero-line]",
    "[data-hero-in]",
    "[data-hero-phone]",
  ].flatMap((s) => Array.from(hero.querySelectorAll<HTMLElement>(s)));

  const box = (el: HTMLElement, left: number, top: number, w: number, h: number) => {
    Object.defineProperty(el, "offsetWidth", { configurable: true, value: w });
    Object.defineProperty(el, "offsetHeight", { configurable: true, value: h });
    el.getBoundingClientRect = () =>
      ({ left, top, width: w, height: h, right: left + w, bottom: top + h, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
  };
  box(hero, 0, 0, 1440, 900);
  order.forEach((el, i) => {
    if (hidden.includes(i)) box(el, 0, 0, 0, 0);
    else if (offscreen.includes(i)) box(el, 32, 1200, 400, 40);
    else if (el.hasAttribute("data-hero-phone")) box(el, 960, 100, 340, 700);
    else box(el, 32, 120 + i * 90, 500, 60);
  });
  window.innerWidth = 1440;
  window.innerHeight = 900;
  return { hero, pieces: order };
}
