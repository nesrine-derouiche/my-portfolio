# Footer name: audit of the Halden letter interaction

Reference: https://vault.hyperiux.com/template-demo/halden (footer wordmark), the owner's four screenshots and screen recording (2026-12-05). Measured in Chromium at 1440x900 with scripted pointer moves and reads of the letters' computed styles every few frames. We take the interaction system only: none of the template's letterforms, layout, colours, copy or code.

## What the letters respond to

- **Pointer distance only.** Each letter is its own inline-block element; its state is set from the distance between the pointer and the letter's centre. Letter position in the word and scroll play no part (the glow behind the word follows the pointer, but that is a separate background effect, not part of the letters).
- **Fine pointer only.** Nothing happens without a hovering pointer.

## Which properties change

- **Font weight** on a variable font: rest `wght 600`, closest letter `wght 850` (+42%). No scale, rotation, offset, colour or opacity change (transform stays `translate(0, 0)`).
- **No reflow:** each letter has a fixed width set in `em` (for example H 0.929em, l 0.475em), with a small negative margin and matching padding so the heavier glyph is never clipped. Bolding never moves the neighbours.

## How far it reaches

Font size 346 px. Pointer on the centre of a letter:

| Distance from pointer to letter centre | Weight | Share of the full change |
|---|---|---|
| 0 px | 850 | 100% |
| 162 px (0.47 em) | 718 | 47% |
| 167 px (0.48 em) | 712 | 45% |
| 240 px (0.69 em) | 631 | 12% |
| 400 px (1.15 em) | 600 | 0% |

This fits a smooth bell: `smoothstep(1 − d / R)` with a reach R ≈ 300 px ≈ 0.87 em. In practice the hovered letter is bold, its two neighbours about half-way, and the rest unchanged, a soft wave that travels with the pointer.

## How it settles

- **Following:** after a jump of the pointer, the new closest letter reaches ~99% within one or two frames, while the letters it left fade out over ~0.3–0.4 s. Movement reads as eased, not snapped.
- **Leaving:** after the pointer leaves the word, the bold letter decays smoothly: 850 → 744 (50 ms) → 630 (150 ms) → 602 (300 ms) → 600 (600 ms). That is an exponential ease-out, fully at rest by 0.6 s.
- **Re-entry** picks up from the current weight (no jump), because each letter eases from wherever it is.

## Touch and reduced motion

- **Touch:** there is no hover, so the word stays at rest; the template shows the plain word.
- **Reduced motion:** the template does not appear to switch the effect off. We will: no effect, no movement.

## How we adapt it for Nesrine's footer

- **Scale instead of weight.** The site loads Fraunces only at weights 300, 400 and 500 (no variable weight range), and a weight change alters glyph widths. We use a per-letter `scale` (rest 1, closest 1.12) on the transform, with each letter's own transform origin. Neighbours fall off with the same smoothstep curve, with a reach of 0.9 em. Transform-only, so advance widths and the layout never change.
- **Easing:** each letter moves toward its target by 15% per frame (frame-rate independent), and back to rest over ~0.6 s with the same ease-out after the pointer leaves the footer.
- **Palette:** ink stays ink (blush on the footer's ink ground). No colour shift for now (open question).
- **Fallbacks:** touch, reduced motion and no-JS show today's plain name. The letter layer is aria-hidden; screen readers read "Nesrine Derouiche" once.
