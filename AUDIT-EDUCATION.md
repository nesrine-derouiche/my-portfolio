# Education: template motion audit (2026-12-05, rounds 2 and 3)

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

## What is built (round 3, after the owner's review of round 2)

1. **Letter light-up** on the degree line and on the new description under it, as in the template.
   - Each letter goes from 0.68 to full ink, so the dim state stays above AA (the template's 0.3 would fail).
   - A 3-letter overlap gives the soft edge on purpose instead of leaving it to the scroll easing.
   - Each line lights while its own top moves from 60% to 30% of the viewport (the template's range), with 0.6 s smoothing; it reverses exactly.
   - The institution name is a link and, like the template's heading, is not dimmed.
2. **Layout:** name, subtitle and description on the left; date and location on two lines in the right column on desktop, top-aligned with the name. The DOM order is the reading order (name, subtitle, description, date, location, coursework).
3. **Rows like the template:** three full-bleed, clipped rows of pills.
   - Most pills are blank shapes in four fixed widths (5, 8, 12 and 16 rem; ×1.25 from 768 px) on the card surface with a soft shadow. The shadow is an owner-approved exception to the flat-surface rule.
   - The eight real tags sit among them, 3 / 3 / 2 in their order, with no filler text.
   - A real tag looks blank until its centre enters the active zone at the middle of its row (half-width 18% of the row, between 130 and 260 px). It then turns solid (ink in light mode, blush in dark mode) with a coral ring, and its name slides in at full colour once the fill is solid.
   - Every real tag crosses the zone once per cycle. Real tags are spaced further apart than the zone, so at most two show text at once (one, in practice).
4. **Model: time-driven, scroll-modulated** (unchanged). Idle 19, 24 and 16 px/s (round 2 less about 13%), alternating; scroll raises the speed up to 60 px/s and sets the direction; speed eases, so it never jumps. The seam wraps by exactly one set width. It runs on the GSAP ticker only while the rows are on screen and the tab is visible. There is no pause control (removed at the owner's request).
5. **Accessibility:** the moving rows are `aria-hidden`, and the real list of eight is read once, in order, from a visually hidden list. No focus stops are added.
6. **Reduced motion:** the eight tags in one static list with their text, no rows, no blank pills, no shadows, no light-up.
