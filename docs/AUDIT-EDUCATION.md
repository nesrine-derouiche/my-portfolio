# Education: template motion audit (2026-12-05, rounds 2 to 4)

**Sources:**
- the owner's recordings `Screen Recording 2026-12-05 at 7.56.14 PM.mov` and `… 8.22.02 PM.mov`;
- the owner's "About us" screenshot;
- the live template at zen-customizable-webgl-shader-agency-template-v2.21st.app/#about, measured in the browser (DOM, computed styles, and opacity sampled at fixed scroll positions).

Only the motion system is taken. The template's text, colours, type, layout and WebGL are not used.

## What the template does

**Text light-up**
- **Unit: the letter.** The 116 characters of the statement each sit in two stacked copies: a dim copy at opacity 0.3, and a lit copy that goes from opacity 0 to 1. Character *i* owns the slice *i/n … (i+1)/n* of the progress, so the light runs letter by letter in reading order, across line breaks. Words are wrapped as unbreakable inline blocks, so lines break only between words.
- **Edge:** the steps are hard; at most one letter is part-lit at any moment (measured). The soft edge seen in the recording comes from the eased scroll: several letters change in each frame.
- **Speed:** the paragraph lights from 0% to 100% while its top moves from about 57% to 31% of the viewport height, roughly 200 px of scroll for 116 letters. It is a linear map of scroll position, and it reverses exactly when scrolling back up.
- **Lit state:** full foreground on every letter. The heading ("About us") is never dimmed.

**Tag rows**
- **Rows:** 5, full-bleed under the statement and clipped to the section.
- **Content:** each row is one group of 2–3 labelled pills plus 4–6 empty filler pills (empty pills at 22% opacity), and the group is repeated twice. A group is at least 100vw wide.
- **Motion:** a CSS keyframe moves each row from −50% to 0. Every row travels to the right, linearly, forever. Because the second copy is identical, the reset at the end of a cycle is invisible.
- **Speed:** each row has its own duration (70, 77, 84, 91 and 98 s) and a negative delay, so the rows drift at 30, 32, 25, 23 and 19 px/s, out of phase with each other.
- **Edges:** a mask fades the rows to transparent over the outer 5% on each side.
- **Scroll:** has no effect on the rows; they are driven by time only.
- **Visibility:** the rows pause when the section leaves the viewport (`data-paused`).
- **Emphasis:** the labelled pills are always lit; there is no lighting by position.
- **Reduced motion:** a single static group that wraps, with no filler and no movement.

**What scroll controls:** only the text light-up (and, outside this block, the section's stacking and blur). The rows run on time.

## What is built (round 4, after the owner's reviews of rounds 2 and 3)

1. **Letter light-up** on the degree line and on the new description under it, as in the template.
   - Before: the lowest ink tint that still meets AA on this ground (opacity 0.65 in light mode, 0.5 in dark; 4.65:1 and 4.69:1). The template's 0.3 would fail.
   - After: full ink with a soft shadow tinted with the logo primary (`0 2px 6px`, alpha 0.3 light / 0.4 dark). The soft edge blends both.
   - A 3-letter overlap gives the soft edge on purpose instead of leaving it to the scroll easing.
   - Each line lights while its own top moves from 60% to 30% of the viewport (the template's range), with 0.6 s smoothing; it reverses exactly.
   - The institution name is a link and, like the template's heading, is not dimmed.
2. **Layout:** name, subtitle and description on the left; date and location on two lines in the right column on desktop, top-aligned with the name. The DOM order is the reading order (name, subtitle, description, date, location, coursework).
3. **Rows like the template:** three full-bleed, clipped rows of pills that loop continuously. Nothing is ever hidden, faded or moved out of view, at the edges or anywhere else.
   - Most pills are blank shapes in four fixed widths (5, 8, 12 and 16 rem; ×1.25 from 768 px) with clear gaps (1 rem; 1.125 rem from 768 px, about a third of the pill height as in the template).
   - The eight real tags sit among them, 3 / 3 / 2 in their order, at their natural width, and always show their names.
   - One accent only, the logo's primary (#d95448, `--brand-primary`). Inactive pills: a light, clear surface (white in light mode, `hsl(0 6% 19%)` in dark) with a soft shadow tinted with the primary. The shadow is an owner-approved exception to the flat-surface rule.
   - A real tag is active while its centre is inside the zone at the middle of its row (half-width 18% of the row, between 130 and 260 px) and the whole pill is on screen. Active: solid fill in the primary hue, deepened to `hsl(5 65% 44%)` so blush text passes AA (4.74:1 light, 5.22:1 dark; the logo tone itself gives 3.16:1). No ring. Only the fill and text colour change.
   - Every real tag crosses the zone once per cycle. Real tags are spaced further apart than the zone, so at most two are active at once (one, in practice).
4. **Model: time-driven, scroll-modulated** (unchanged). Idle 19, 24 and 16 px/s (round 2 less about 13%), alternating; scroll raises the speed up to 60 px/s and sets the direction; speed eases, so it never jumps. The seam wraps by exactly one set width. It runs on the GSAP ticker only while the rows are on screen and the tab is visible. There is no pause control (removed at the owner's request).
5. **Accessibility:** the moving rows are `aria-hidden`, and the real list of eight is read once, in order, from a visually hidden list. No focus stops are added.
6. **Reduced motion:** the eight tags in one static list with their text, no rows, no blank pills, no shadows, no light-up.
