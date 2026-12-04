/**
 * Certifications depth stack: where a card sits for a given distance from the focus.
 * `d` = card index − focus position (fractional while scrubbing). d = 0 is the focused card;
 * d > 0 waits behind it (smaller, fainter, softer); d < 0 has passed and moves toward the viewer
 * while fading out. A pure function of d, so the same scroll progress always gives the same
 * layout, forward or in reverse.
 */
export type Depth = {
  /** translate3d, x/y in % of the card, z in px (inside one perspective container) */
  x: number;
  y: number;
  z: number;
  opacity: number;
  /** px; only the focus's neighbours (|d| ≤ NEIGHBOURS) are ever blurred */
  blur: number;
  zIndex: number;
  /** Only the card at (or next to) the focus takes pointer input */
  interactive: boolean;
};

export const NEIGHBOURS = 3;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number) => Math.round(v * 1000) / 1000 || 0; // no -0

export function depthFor(d: number): Depth {
  if (d >= 0) {
    const t = Math.min(d, NEIGHBOURS + 1);
    return {
      x: round(t * 34),
      y: round(-t * 5),
      z: round(-t * 380),
      opacity: round(clamp(1 - t * 0.3, 0, 1)),
      blur: t <= NEIGHBOURS ? round(t * 1.5) : 0,
      zIndex: 100 - Math.round(t * 10),
      interactive: d < 0.5,
    };
  }
  const t = Math.min(-d, 1);
  const opacity = round(clamp(1 - t * 2.2, 0, 1));
  return {
    x: round(-t * 22),
    y: round(t * 8),
    z: round(t * 560),
    opacity,
    blur: opacity > 0 ? round(t * 8) : 0, // a card that has faded out is never blurred
    zIndex: 110,
    interactive: d > -0.5,
  };
}

/**
 * Scroll position (0 … n−1, linear in scroll) → focus position with a hold: each card rests in
 * focus for half of each step (around its own position), then eases to the next. Monotonic and pure, so the
 * motion stays exactly reversible.
 */
export const HOLD = 0.5;
export function dwell(s: number): number {
  const i = Math.floor(s);
  const f = s - i;
  const a = HOLD / 2;
  if (f <= a) return i;
  if (f >= 1 - a) return i + 1;
  const u = (f - a) / (1 - HOLD);
  return i + u * u * (3 - 2 * u); // smoothstep
}

/** Index of the focused card for a focus position, and the "03 / 14" label. */
export const focusIndex = (p: number, n: number) => clamp(Math.round(p), 0, n - 1);
export const counterLabel = (p: number, n: number) =>
  `${String(focusIndex(p, n) + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
