# Education: reference analysis (2026-12-05)

Reference: `Screen Recording 2026-12-05 at 7.56.14 PM.mov`, a 1.7 s capture of a 21st.dev agency template, scrolled down once. Frames were taken at 6 per second (in `qa/edu-ref/`, not committed). The brief mentions two reference screenshots, but none were attached, so the layout notes below come from the video frames. Only the interaction system is taken, not the template's text, colours, type, layout or code.

## What the reference does

**Text light-up**
- **Unit:** the lit edge falls mid-word ("creat|es", "bra|nds", "ide|a"), so it lights character by character, in reading order, continuing from line to line.
- **Edge:** soft. About 2–3 characters fade from lit to dim, from left to right along the line.
- **Dim state:** grey text at roughly 35–40% of the lit brightness on black. That is a large gap and would fail AA on its own.
- **Speed:** tied to scroll position. In this capture the whole paragraph (about 20 words, 3 lines) goes from dim to fully lit over roughly 300 px of scroll. The front moves at a steady rate per character, with no easing of its own; the only smoothing is the page's smooth scroll.
- **Start and end:** the paragraph is fully dim when it enters and fully lit before the tag rows are in full view. Once lit, it stays lit for the rest of the section.

**Tags**
- Rows of pill tags sit under the paragraph. Each row mixes filled "lit" pills (with a + icon) and empty dim pills that act as filler.
- The rows come up from below as the section scrolls, and new rows keep appearing.
- Each row drifts a few pixels sideways with scroll, alternate rows in opposite directions. The rows run off the left and right edges and fade out there.
- No tag moves on its own; everything follows scroll.

**Layout (video frames)**
- The heading sits top-left, in bold sans.
- The paragraph starts one line-height below the heading, left-aligned on the same edge, and spans about 60% of the width.
- The tag field runs full-bleed under the paragraph.

## What I'm rebuilding, in this site's terms

1. **Word light-up** on the degree line and the "Relevant coursework" label, as one sequence (6 words).
   - Each word's opacity is a pure function of scroll progress `p`. The lit front sits at `p × (words + edge)`, and each word eases from dim to full over `edge` words, which gives the soft edge.
   - The brief asks for word steps rather than characters. That keeps screen-reader text whole and the spans few.
   - **Dim state:** opacity 0.68 of the ink colour. On the section ground that is about 5.1:1 in light mode and 7.5:1 in dark (measured values in HANDOFF.md), both above AA for body text. The lit state is full ink (13.6:1 light, 14.9:1 dark). The gap is smaller than the template's on purpose: the brief puts AA first.
   - Scrubbed (`scrub: 0.6`), so it reverses on the way back up. Opacity only; words never move.
2. **Tag wave** on the eight coursework tags, in one wrapped group. There are no filler pills and no full-bleed rows: the content is fixed, and the page's columns stay as they are.
   - Each tag's progress is a staggered slice of the scroll progress. It rises from 16 px below and scales from 0.96 to 1, and opacity goes from 0.68 to 1, so a tag is readable at every point.
   - Scrubbed directly (`scrub: true`), so a tag is never more than one frame behind its scroll position, in either direction.
   - The sideways drift is left out. On a wrapped, left-aligned list it would push tags off the column edge.
3. **Hover**, fine pointers only: a tag lifts by 2 px and its border turns coral. Nothing depends on it.
4. **Reduced motion:** no split styling, no transforms, everything at full ink.
