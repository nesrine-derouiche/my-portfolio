# Education: template motion audit (2026-12-05, round 2)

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

## What I'm rebuilding, and why

1. **Letter light-up** on the degree line, as in the template. The institution name is a link and, like the template's heading, is not dimmed.
   - Each letter goes from 0.68 to full ink, so the dim state stays above AA (the template's 0.3 would fail).
   - A 3-letter overlap gives the soft edge on purpose instead of leaving it to the scroll easing.
   - The scroll range matches the template (text top from 60% to 30% of the viewport), with 0.6 s smoothing; it reverses exactly.
2. **Three rows**, full-bleed and clipped. The rows hold only the eight real tags, split 3 / 3 / 2 in their original order. Each row's set repeats until it is wider than the screen plus one set, and the extra copies are visual only.
   - The seam is invisible because the position wraps by exactly one set width.
   - There is no filler pill, as the owner requires.
3. **Model: time-driven, scroll-modulated.** This is the one model I picked, because the owner asked for both.
   - Each row has a base speed (22, 28 and 18 px/s) and the rows alternate direction.
   - Scrolling raises the speed with scroll velocity, capped at 60 px/s, and the direction follows the last scroll direction.
   - Speed eases toward its target instead of switching, so there is no jerk.
   - The loop runs on the GSAP ticker, so it shares the frame with ScrollTrigger. It stops when the rows are off screen or the tab is hidden, and when the pause button is pressed.
4. **Emphasis:** a tag is full ink with a coral ring in the central band of the row, and eases to 0.68 toward the edges. That replaces the template's edge mask, so no gradient is needed.
5. **Accessibility:** the real list of eight is the accessible content, read once and in order. The moving rows are `aria-hidden`. A visible pause button is the only new focus stop.
6. **Reduced motion:** the static list of eight, with no rows, no movement and no light-up.
