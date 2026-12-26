# HANDOFF (in progress)

## Phase 3: interaction components (src/components/ui, each with tests)

| Component | File | Used on the page | Notes |
|---|---|---|---|
| Magnetic | `magnetic.tsx` | Contact copy-email button | ~80px reach, elastic return; fine pointer + motion only |
| CopyEmailButton | `copy-email-button.tsx` | Contact | Polite live region; mailto fallback, never claims a failed copy |
| TiltCard | `tilt-card.tsx` | Featured project panels | ≤8°, sheen; replaces the old TiltField (removed); sets no cursor state (the dot + ring cursor was later replaced by the pen trail) |
| TextReveal | `text-reveal.tsx` | Every section heading (via SectionHeading) | Splits an aria-hidden copy only; sr-only full string |
| ~~TextScramble~~ | removed 2026-12-02 | (was the Hero identity line) | Replaced by the line-mask word reveal in Hero; see "Hero demo-cursor assembly" |
| ImageReveal | `image-reveal.tsx` | Not used yet | Ready for real project screenshots (alt + width/height required) |
| Button press | `press-scale` in the shared Button | All buttons | 0.97 on :active; motion-safe; works on touch |
| Focus ring | base styles + `--focus-ring` token | Global | Ink on coral, ground colour in the footer; animated only with motion allowed |
| Link underline draw | `.link-draw` (index.css) | 5 sections | className-only API, documented in index.css; not duplicated |

Shared helpers: `lib/pointer.ts` (`fineMotionEnabled`, `prefersReducedMotion`, `tiltFor`), `lib/scroll.ts` (`SECTION_LINKS`, `jumpToSection`), `src/test/media.ts` (matchMedia mock).

**Skipped, by design**
- **Marquee:** not built. No section gains information from a looping strip (Skills already shows the same list). Reusable idea if a logo/tech strip is ever wanted.
- **Counter:** not built. The owner has supplied no verified numbers, and a counter with no number has no use.

**Exceptions to "transform and opacity only" (documented)**
- Focus ring: animates `outline-offset` on focus. Outline is not layout, so nothing shifts; static under reduced motion.
- ImageReveal: `clip-path` wipe, as the brief specifies; once per image on enter, off under reduced motion.

## Pen-trail cursor (2026-12-02, replaces the dot + ring cursor)

What changed
- Removed the dot + ring cursor, its link/text/media/drag states and CSS (`ff44ad3`). Magnetic, tilt, text and press components untouched.
- New: `src/lib/pen-trail.ts` (engine) + `src/components/PenTrailCursor.tsx` (mount). One fixed full-viewport canvas, `pointer-events: none`, `aria-hidden`, z-index 90 (above content, header and progress bar; below the intro). Own `requestAnimationFrame` loop, separate from GSAP/ScrollSmoother; reads the raw pointer.
- Stroke: a pen point eases toward the pointer (about 26 ms behind: 13 px at 0.5 px/ms, 27 px at 1 px/ms); samples joined with midpoint quadratic curves (no corners); width 2.8 px, slightly thicker when slow and thinner when fast (0.8–1.15×), tapering with age; points age out over 1.4 s while moving (buffer 200 points); once the pen stops adding points the whole stroke fades over 0.8 s (measured: gone 0.75 s after stopping). A faint echo pass sits 1.6/1.3 px offset under the main stroke.
- Clears on scroll (same frame the page moves, so it reads as part of the scroll) and when the tab is hidden; redraws at once on resize; canvas matches devicePixelRatio (capped at 2). The loop stops when nothing is left to draw.
- Theme: `--trail` and `--trail-echo-alpha` in tokens.css. Light: `--primary-text` deep coral (#b13125), visible on blush and darker than the coral hero panel. Dark: blush (`--brand-background`), because the hero panel and primary buttons stay coral in dark mode and a coral trail vanished there. A MutationObserver on `<html>` re-reads the tokens, so a fading stroke recolours on a theme switch without a reload.
- States: links/buttons make new stroke slightly thicker (+35%) and brighter; pressing thickens it briefly (+45%, eased back on release); text, project media and drag areas leave it unchanged. No ring, circle or label.

Native cursor decision: **the native arrow stays visible** (confirmed by the owner, 2026-12-02). In the reference recording the system arrow is drawn at the head of the line and the two are easy to tell apart, so nothing hides the cursor.

Reduced motion and touch: with `prefers-reduced-motion: reduce` the trail is not drawn at all and no canvas is created; the normal system cursor is all there is. Touch / coarse pointers: no canvas, no listeners doing work. Switching either setting mid-session tears the trail down or brings it back.

Not added: no sparkle or other shape. The four-point star in the reference belongs to that template's hero orbit decoration, not to the cursor.

Licence: no library, component or code used. The trail was written from scratch after studying the reference recording only (21st.dev template, technique only). No new npm dependency.

Measured (production build, headless Chromium 1440x900, 120 Hz)
- Drawing a ~3 s loop + figure-eight: 361 frames, average 8.3 ms, p95 9.2 ms (light) / 8.6 ms (dark), worst 9.4 ms, no frame over 20 ms, 0 long tasks, 0 layouts.
- Idle (5 s after the stroke faded): 74 ms/s task time, the same as a page where the mouse never moved (73.6 ms/s). That cost is the existing hero/GSAP animation, not the trail; the trail requests no frames while idle.
- Clicks through a live trail: nav link (jumps to Contact and focuses it), Contact links, "Copy email address" ("Email copied"), four project GitHub links (each opened). No canvas under reduced motion or with touch emulation.
- Recordings and stills (not committed): `qa/trail-recordings/` (trail-light.webm, trail-dark.webm, side-by-side-*.png, still-1440/390-*.png, scroll-clear-sequence.png).

Differences from the reference that were kept
| Reference | Here | Why |
|---|---|---|
| Straight segments with visible darker joints | Smoothed curves, no joint dots | The brief asks for smooth, hand-drawn curves |
| Periwinkle blue | Deep coral (light) / blush (dark) | Site palette; the reference colours are not to be copied |
| No offset echo line visible at full resolution | Faint echo pass (0.35 light / 0.4 dark) | Requested in the brief; kept subtle. Can be removed by setting `--trail-echo-alpha: 0` (see open question) |
| Width response to speed not measurable in the video | Subtle (0.8–1.15×) | Requested in the brief |
| Thin line, about 2.5 px at the head | 2.8 px at the head | A little heavier so it reads at normal brightness on blush and on dark |

## Hero demo-cursor assembly (2026-12-02, revised the same day and on 2026-12-03)

What it does
- On desktop and tablet with a mouse or trackpad (`(min-width: 768px) and (hover: hover) and (pointer: fine)`), after every page load, once the intro hands off (the intro itself stays once per session): the hero pieces start a little out of place, 40–120 px with at most 2° of rotation. Demo cursors arrive on curves from outside the hero, "grab" each piece (cursor scales to 0.9, the piece lifts 4 px with a `--grab-shadow` drop shadow), drag it home with about 1.25% overshoot (`back.out(0.6)`), let go and fade out. Order: badge, name lines, identity line, paragraph, buttons, social row, phone, then the two floating tags. 10 pieces at 1440: 4 cursors, 0.4 s gaps, 5.1 s in total. The identity line is carried in like the others; its words rise from their masks once it has landed (see Identity line).
- **The cursors are simulated.** There is no realtime connection, backend, database or analytics. They are a scripted GSAP timeline.
- **Labels** (owner's answer: short factual labels from the CV, no names, titles or photos): "Full-stack", "AI integration", "Mobile", "Node.js". Source: `Nesrine-Derouiche-Resume.md`: "full-stack web and mobile applications" (Summary), "AI Integration" and "Mobile Development" (Skills), "Node.js" (Skills and every experience entry). The list and its source are in `LABELS` in `src/lib/hero-assembly.ts`. Contrast: 5.08:1 light (blush on deep coral), 14.24:1 dark (ink on blush), both measured on the rendered labels.
- Code: `src/lib/hero-assembly.ts` (plan, timeline, cursor layer, `driveByScroll`, skip/pause/resize), wired in `src/components/sections/Hero.tsx`. The cursor layer is now `div.hero-cursors` inside the hero section (absolute, z-index 30, `aria-hidden`, `pointer-events: none`) and stays for the scroll scrub, every cursor hidden at rest. Colours come from `--trail` / `--background`.
- Every piece is only transformed. At rest (progress 1) GSAP's own values are set to zero and only the inline transform is removed (the floats keep their `translateZ`), so the final layout is the same as with the sequence off. This replaced `clearProps`, which made GSAP re-parse the transform; the unit test for equal values down and up caught the difference.
- Nothing is hidden from screen readers at any point, and the text order never changes.

Scroll-linked assembly (adjustment 1)
- One paused timeline, two inputs. The load play tweens a `load` value 0 → 1 over the timeline's length; a ScrollTrigger (`start: "top top"`, `end: "bottom top"`, `scrub: 0.8`) tweens a `scroll` value 0 → 1. The timeline shows `min(load, 1 − scroll)`. So a scroll during the load play can only hold it back, never push it forward or fight it, and with the mouse still the load play runs only forward.
- **Scrub choice: native scroll + `scrub: 0.8`.** Compared on the same wheel scroll down and up at 1440x900 (285 frames) against driving the timeline from ScrollSmoother's eased position: mean frame-to-frame jerk 0.0008 vs 0.0017, scrolling up 0.0009 vs 0.0016 (max 0.008 vs 0.015). The scrub trails the content by at most 0.16 of the range for a moment, which reads as the pieces following the page. The ScrollSmoother path was removed after the test.
- A jump (anchor link, End key, a fling that moves the target by more than half the range at once) snaps instead of sweeping (`JUMP = 0.5`). Both ends are exact: at the top every piece is at rest; once the hero's bottom passes the viewport top every piece is fully displaced and the words are below their masks.
- Skipping: a click or key ends the load play (`SKIP_EVENTS`). Wheel and touch no longer skip; they hand over to the scrub. During the intro nothing is scrubbed (the assembly is created at the hand-off). A skipped intro skips the load play too.
- Pointer tilt and tag parallax run only at progress 1 and ease back to rest as soon as a scroll starts. The old type-column parallax (type drifting down 40% of the hero and fading out) is off while the assembly is on.
- **Text column drift (2026-12-03, owner's decision):** with the assembly on, the left column (`[data-hero-type]`) sinks up to 24 px and fades to 85% as the hero leaves (`DRIFT` in `src/lib/hero-assembly.ts`; transform and opacity only). 85% is the lowest opacity that keeps the column's text at AA in both themes: body text 8.19:1, identity line 4.03:1 light and 3.59:1 dark (large text, needs 3:1). It is a tween on the assembly timeline itself (displaced at 0, at rest at 1), so it scrubs and reverses with the pieces; the cursors add the column's drift when they follow a piece. On the load play it shows as the column settling up 24 px and to full opacity while the cursors work. The down/up and frame checks pass with it (numbers below), so it stays.
- Touch and narrow screens: the fade-up timeline is driven the same way, so it plays in reverse as the hero leaves and forward on the way back, with no jump (largest opacity change 0.2 per 10 px in the unit test).
- `prefers-reduced-motion: reduce`: no ScrollTrigger is created for the hero at all; final layout at every scroll position.

Identity line (adjustment 2)
- **Removed:** the letter scramble and everything only it used: `src/components/ui/text-scramble.tsx`, `src/components/ui/text-scramble.test.tsx`, and the scramble wiring in Hero. The Phase 3 table row is updated.
- **Now:** a line-mask reveal. Each word sits in its own `.identity-mask` (inline-block, clipped only when motion is allowed) and rises from `yPercent: 110` (0.7 s each, 0.08 s stagger, `expo.out`). The mask's 0.12em padding is cancelled by an equal negative margin, so the line box stays exactly one line-height (1.15) tall with room for descenders. Since 2026-12-03 (owner's decision) the line is an assembly piece again: a cursor carries it in after the name lines, and its words rise once it has landed (release settled). Until then the words wait under their masks, so the cursor carries the line's empty box. If the line is not a piece (below the first screen), the words rise after the name lines as before. It reverses with the scrub. Screen readers get one `sr-only` string; the split words are `aria-hidden`. Reduced motion shows the final text. The font-loading fix is kept.
- Measured every frame through the carry and the reveal (Chromium, layout boxes: the line, the name and the paragraph are dragged and the column drifts): one line at every size, height constant at 27.59 px (360, 390, 844x390), 30.91 px (768), 55.19 px (1440); gap to the name 18.0 / 21.0 / 10.0 / 24.0 / 22.0 px and to the paragraph 15.4 / 16.4 / 7.4 / 20.1 / 18.8 px (360 / 390 / 844x390 / 768 / 1440). At 1440, 1280x720 and 768x1024 with a mouse, the words never move while the line is off its place; they start rising 20–35 ms after it lands. Slow font (font files held back 2.5 s): the same height with the fallback and after Fraunces loads (55.19 px at 1440, 27.59 px at 390).

Responsive fit (adjustment 3)
- The hero is `100svh` with a `100vh` fallback. Type and spacing use `clamp()`. Below 1024 px the text comes first and the coral panel follows; from 1024 px the panel is the right 42% and starts below the header, so the nav never meets the phone or the name.
- The phone is a size container (`container-type: inline-size`); everything inside it (screen content, chips, tags) is sized in `cqw`, so it scales as one object. Its width is the smallest of a share of the viewport width, a cap, and the height that fits: beside the text, `(100svh − header − 6rem) × 9/19` (the panel's bottom padding is 4rem, room for the scroll cue); stacked, the panel's height less its own padding. The tags overhang the phone by a fixed share of its width and stay inside the panel.
- Social row: GitHub, LinkedIn, the email address and Copy as one row of outline buttons, each at least 44 px tall with an icon and a visible label. The address shows in full and does not wrap from 768 px; below that it may wrap inside its button. Copy uses the same CopyEmailButton as Contact. LinkedIn moved here from the button row; "View my work" stays the one primary action.
- **Scroll cue (2026-12-03, owner's decision):** no longer hidden under 820 px tall. It sits on the coral panel's bottom edge, centred under the phone (`right: 21%`, `bottom: 0.75rem`), shown from 1024 px wide (as before; below that the panel is stacked under the text and its bottom edge is off the first screen) and hidden only under 600 px tall. It stays a `<button>` with its label, after the type in the DOM (last focus stop in the hero), with an ink focus ring on coral (4.53:1; the default coral ring would vanish). Arrow against its button: 7.5:1 light, 7.29:1 dark. Clear of the phone by 16 px (1280x650, 1280x720, 1366x768), 19 px (1440x900), 48–109 px elsewhere, also with the phone tilted toward it; never on the tags, the nav or the social row (light and dark, 9 sizes). Hidden at 844x390 and 1280x599. To make room the phone beside the text is up to 11 px narrower on short screens: 1280x720 269 → 258 px, 1366x768 292 → 280, 1536x864 337 → 326, 1280x650 236 → 225; 1440x900, 1920x1080 and 2560x1440 unchanged (340).

Layout, before (`17be70d`) and after, final layout, light theme (top–bottom in px; phone width)

| Size | Name | Identity | Social row | Phone | Text on first screen |
|---|---|---|---|---|---|
| 1280x720 | 204–459 → 178–405 | 483–530 → 423–473 | 722–766 → 633–677 | 99–747, 307 w, cut → 112–680, 269 w | no → yes |
| 1366x768 | 204–477 → 189–431 | 501–551 → 450–503 | 743–787 → 671–715 | 87–779, 328 w, cut → 112–728, 292 w | no → yes |
| 1440x900 | 213–500 → 227–511 | 524–575 → 533–589 | 767–811 → 766–810 | 91–809 → 127–845, 340 w | yes → yes |
| 1536x864 | 204–506 → 217–489 | 530–581 → 510–566 | 773–817 → 740–784 | 90–807 → 112–824, 337 w | no → yes |
| 1920x1080 | 296–598 → 303–605 | 622–672 → 629–685 | 864–908 → 871–915 | 181–899 → 217–935, 340 w | yes → yes |
| 2560x1440 | 476–778 → 484–787 | 802–852 → 811–866 | 1044–1088 → 1052–1096 | 361–1079 → 397–1115, 340 w | yes → yes |
| 1280x650 | 204–459 → 162–367 | 483–530 → 383–428 | 722–766 → 577–621 | 99–747, 307 w, cut → 112–610, 236 w | no → yes |
| 390x844 | 218–319 → 260–344 | 343–372 → 365–392 | 656–700 → 587–735 | below the text, 242 w | yes → yes |
| 360x740 | 218–319 → 198–282 | 343–372 → 300–328 | 684–784 → 543–691 | below the text, 223 w | yes → yes |
| 768x1024 | 204–357 → 361–514 | 381–411 → 538–569 | 603–647 → 755–799 | below the text, 280 w | yes → yes |
| 844x390 | 204–372 → 134–175 | 396–427 → 185–212 | 619–663 → 336–380 | below the text, 280 w, taller than the screen → 139 w, whole | no → yes |

"Social row" before is the old link row. On phones and the 844x390 landscape the phone is in its own panel below the text, whole and at least 8 px from every edge (390x844: 912–1422 inside 844–1489).

Measured (production build, headless Chromium, 60 Hz)
- Fit at all 11 sizes in light and dark: 0 problems (text on the first screen, phone whole inside the panel and 8 px clear of its edges and the screen edges, chips inside the phone screen, tags inside the panel and on the phone, social buttons ≥ 44 px, no sideways scroll, nav clear of the name and phone).
- Wheel scroll down past the hero and back up at 1440x900 (2026-12-03, with the identity line and the text column among the sampled pieces): light 390 frames, dark 393 frames; 0 frames with a piece out of place (a piece that jumps more than 4.5 px and back within one frame). The designed 4 px grab lift turns round within one frame 9 / 8 times on this fast scroll; that is the lift, not a misplaced piece. Ends exactly assembled.
- Down and up at 19 settled stops (every 50 px): 0 mismatches; largest difference 0.118 px over every piece (identity line and column included) and visible cursor.
- Frames during that scroll (separate run without video capture): average 16.67 ms, p95 16.8 ms, worst 16.8 ms, none over 20 ms, 0 long tasks, light and dark.
- Final layout with the sequence on against off (reduced motion), after landing and after scrolling down and back: 0 px difference on every box (scroll cue included) at 360, 390, 768 (touch and mouse), 844x390, 1280, 1440 and 1920.
- axe-core (WCAG 2.1 AA) on the hero mid-scrub and at rest: 0 violations, light and dark.
- Lighthouse (2026-12-03, final build): mobile 99 / 99 performance, 100 accessibility, best practices and SEO; FCP 1.2 s, LCP 1.2 s, TBT 120 ms, CLS 0.001. Desktop 100 across in all 5 runs; FCP = LCP 0.24–0.37 s (first paint moves with it, so machine noise), TBT 30 ms, CLS 0.002–0.003.
- Bundle: app JS 82.46 kB gzipped (82.26 kB before the 2026-12-03 changes, 81.81 kB before the first revision).
- Unit tests: 85 pass (2026-12-03: the identity line is carried, lands, then its words rise; the column drift stays within 24 px and matches down and up), including the new scroll tests in `src/lib/hero-scroll.test.ts` (ends, same values down and up, jump snap, ordinary scroll eases, reload with the mouse still and with an immediate scroll) and Hero tests for reduced motion while scrolling, the touch fade in reverse and the identity line's accessible name.
- QA scripts and output (not committed): `qa/hero-check.mjs` (fit, phone, identity, slow font, label contrast; screenshots in `qa/hero-shots/`), `qa/hero-record.mjs` (recordings and frame checks; `qa/hero-recordings/hero-scroll-1440-{light,dark}.webm`), `qa/hero-layout.mjs` (layout on vs off). The two older `qa/hero-recordings/hero-1440-*.webm` files are from the first version.

**To turn it off:** set `HERO_ASSEMBLY_ENABLED = false` in `src/lib/hero-assembly.ts`. Desktop then uses the same fade-up as mobile, also scroll-linked.

Commits (first version): `7d13b6f`, `32e86b5`, `6bc0dc7`, `236ddca`, `5d21095`. Revision: `c5c8a8c` scroll-linked assembly, `e4c7253` line-mask reveal, `e8a6601` responsive fit and social row, `676e334` CV labels, `20551a6` tests (and the rest-state fix), `2c94485` landscape phone size. 2026-12-03: `47b5cb5` identity line carried in, `8270a91` scroll cue on the panel, `fa543fe` text-column drift. LinkedIn in the social row was accepted as built (`e8a6601`), no change.

Future real presence (not built)
Real multiplayer cursors would need: a realtime backend (WebSocket or a hosted presence service), a consent and privacy notice before any pointer position is sent, throttled updates (about 10–20 per second, interpolated on arrival), anonymous labels only (no names or IP-derived data), and a check that the chosen service's free tier covers the expected traffic.

## Hero phone: profile card (2026-12-03, branch feat/motion-enhancement, not merged)

The hero phone is now an interactive profile card: a slim ink device with a 1px edge highlight, a top bar (existing avatar, name, headline), an availability chip with a soft pulse, and four views behind a tab bar: Overview, Stack, Work, Contact. Content lives in `src/data/profile.ts`; the device in `src/components/PhoneObject.tsx`; tab constants in `src/components/phone-views.ts`.

**Content and sources**
- **Headline:** "AI & Mobile Developer | React, Angular, Swift, Kotlin & Python" was **supplied by the owner** in the brief. It is not from LinkedIn (the profile shows a sign-in wall, nothing is read from it).
- **Highlights (6 chips):** React, Angular, Swift, Kotlin, Python (the five skills the owner's headline names, each in the CV skill groups; React is "React.js" there) plus AI Integration (CV group "AI & Software Engineering"; the CV's Gemini API work at STEG and in Fight Zone). Flutter appears in Stack only.
- **Summary:** the hero lede sentence (CV summary wording).
- **Availability:** "Open to international relocation · Available January 2027", as given in the brief.
- **Stack:** the five CV skill groups, the same data the Skills section uses (`skillGroups` moved from `Skills.tsx` to `profile.ts`, so the two can't drift).
- **Work:** Fight Zone and Farmy with the CV's kinds and dates; both link to `#projects` (no new destinations).
- **Contact:** email (mailto plus the existing copy button), LinkedIn, GitHub and the CV's portfolio URL, the same links the page already had.

**Interaction and motion (GSAP only)**
- Tabs: ARIA tablist, roving tabindex, Left/Right (wrapping), Home/End; only the open view is readable (a view fading out is `aria-hidden` and `inert`). View change: shared cross-fade plus a 14px slide, 350ms in, 220ms out.
- Swipe: touch only, at least 48px sideways and 1.5x more sideways than vertical; `touch-action: pan-y` leaves vertical scrolling to the browser. The panel needs `overflow-x: hidden` (otherwise `overflow-y: auto` makes it a sideways scroller and the browser cancels the pointer), and `overscroll-behavior: contain` only applies while a view actually overflows (`data-scrolls`), so a short view never traps the page scroll.
- Tilt and sheen: the Phase 3 `TiltCard` (max 6°), fine pointer with motion allowed only; the hero's old GSAP phone tilt is removed. Chip hover raise (2px) on fine-pointer hover only, using the `translate` property so it can't fight GSAP's transform.
- Entrance: device settles, then top bar, status and tabs, then the open view's items, 75ms apart, about 1.4s; on stacked layouts it starts when the panel comes into view.
- Reduced motion: view changes are instant, no tilt, pulse, stagger, slide or entrance.
- Tab state lives in React, so it survives the assembly and the reverse-on-scroll (both only move wrappers).

**Fit changes**
- Short landscape (max-height 520px): the device is squatter (ratio 0.6 instead of 0.485), sized to the height left under the nav with a 186px floor, so the four tabs stay 44px wide and the whole device fits under the 69px nav at 844x390. Panel padding 12px.
- The touch fade-up now leaves out pieces below the first screen (same rule as the assembly), so a stacked phone is no longer faded by the scroll reverse.
- The phone's scroll turn is keyed to its panel instead of the hero, so on stacked layouts it is flat while being read (desktop is unchanged: the panel starts at the hero's top).
- The email breaks at the "@"; on the narrowest device the copy button takes its own line.

**Layout numbers (`qa/phone-fit.mjs`, Chromium, reduced motion and again with motion; all 11 sizes pass)**

| Size | Device (px) | Tab (px) | Views that scroll inside the screen |
|---|---|---|---|
| 1280x720 | 264x544 | 63x44 | Stack (91px) |
| 1366x768 | 287x592 | 69x44 | Stack (67px) |
| 1440x900 | 340x701 | 81x44 | Stack (46px) |
| 1536x864 | 334x688 | 80x44 | Stack (50px) |
| 1920x1080 | 340x701 | 81x44 | Stack (46px) |
| 2560x1440 | 340x701 | 81x44 | Stack (46px) |
| 1280x650 | 230x474 | 55x44 | Stack (182px) |
| 390x844 | 250x515 | 60x44 | Stack (106px) |
| 360x740 | 230x475 | 55x44 | Stack (181px) |
| 768x1024 | 320x660 | 76x44 | Stack (60px) |
| 844x390 | 186x310 | 44x44 | all four (42 / 448 / 50 / 145px) |

At every size: device whole inside the panel and the viewport and clear of the nav, both tags inside the panel, every view inside the screen with no sideways scroll, rows and the copy button at least 44px, no page overflow, and on phones the name, identity line, buttons and social row on the first screen.

**Assembly targets (`qa/hero-layout.mjs`, now all 11 sizes plus 768 with a mouse):** after scrolling down and back, touch layouts match the reduced-motion layout to 0px (390x844: 0.04px). Desktop matches to 0.08px except the two tags, which sit 9–13px further out with motion on: TiltCard adds `transformPerspective: 900` to the tilting plane, which projects the tags' 24/32px depth more than the hero's 1400px perspective alone. Landed and scrolled-back values are identical. On stacked layouts the first "landed" reading shows the phone's entrance not yet played (it is below the fold), as intended.

**Frame timing (`qa/phone-record.mjs`, production build, unrecorded pass)**

| Scene | Light | Dark |
|---|---|---|
| Desktop 1440: tilt loop, 4 tab clicks, 4 arrow keys (620 frames) | avg 16.69ms, p95 16.7ms, 1 frame over 20ms (33.3ms), no long tasks | avg 16.72ms, p95 16.7ms, 1 frame over 20ms (50ms), no long tasks |
| Touch 390: 6 swipes, 1 vertical swipe (495 frames) | avg 16.67ms, p95 16.8ms, 0 over 20ms, no long tasks | avg 16.67ms, p95 16.7ms, 0 over 20ms, no long tasks |

Swipes went Overview → Stack → Work → Contact → Overview (wrap) → Contact → Work; the vertical swipe scrolled the page 225px and kept the view.

**Accessibility:** axe-core (WCAG 2.0–2.2 A/AA) with each of the four views open, at 1440x900 and 390x844, light and dark: 0 violations. Contrast of every text style on the screen: lowest 5.08:1 in light, 4.52:1 in dark (coral chips, Work dates, selected tab label); none below AA. Lighthouse accessibility 100.

**Lighthouse (3 runs each, production preview):** mobile performance 97 / 100 / 98, LCP 1.8 / 0.9 / 1.8s, TBT 140 / 60 / 80ms, CLS 0.001; desktop 100 / 100 / 100, LCP 0.2–0.4s. Accessibility, best practices and SEO 100 in every run.

**Bundle (gzipped, against `0b5fb4b`):** app JS 82.3 → 84.3 kB (+1.9 kB), CSS 15.0 → 15.7 kB (+0.7 kB), GSAP unchanged. No new dependencies. Nothing is lazy-loaded: everything added renders in the first screen.

**Tests:** 102 pass (85 before, plus 15 in `PhoneObject.test.tsx` and 2 for the fade-up rule). Typecheck clean; lint at the 3 pre-existing errors.

**Skills and MCP servers:** none used for this work. QA used the same local tools as earlier phases, from the npx cache and not added to the project: Playwright (Apache-2.0), axe-core (MPL-2.0), Lighthouse (Apache-2.0).

**QA output (untracked, under `qa/`):** `phone-fit.mjs`, `phone-shots.mjs` (88 shots plus 22 contact sheets in `qa/phone-shots/`), `phone-record.mjs` (recordings and `report.json` in `qa/phone-recordings/`), `hero-layout.mjs` extended to 11 sizes. Firefox: checks 21–24 added to `qa/firefox-check.mjs` (tabs, swipe, fit, contrast) and items 21–24 to QA-FIREFOX.md. **Not run in Firefox** (yours to run); dry-run in Chromium: all pass, and check 19 passes too. Check 19's screen selector was updated to `.phone-screen`, because the old `.overflow-hidden` now matches the tilt sheen.

Commits: `ef0e992` profile screen and CV content, `23dd82c` tabs with keyboard and swipe, `3cb6349` tilt, sheen and entrance, `41061d8` responsive fit and assembly targets, `c4481b5` tests.

## Projects: featured sequence and More work index (2026-12-03, branch feat/motion-enhancement, not merged)

Commits: `d59276a`, `2905105`, `ad63e5e`, `e6991da`, `09a0bae`, then the HANDOFF commit. Image choices are in `AUDIT-IMAGES.md`.

**Featured (Fight Zone, Farmy, AnOps).** Data lives in `src/data/projects.ts`, with three images each where they exist. Fight Zone and Farmy text is from the CV only. AnOps shows its name and three stage captions taken from what its screens show; see the open questions.
- **Desktop** (fine pointer, 1024 px and wider, motion allowed): each block pins. Scrolling cross-fades its images, and the matching stage line is highlighted. Scrolling back reverses the same steps. The logic is in `src/lib/project-sequence.ts`.
- **Touch and below 1024 px:** a horizontal snap row with dots. It never blocks vertical scrolling, and the row can be focused for keyboard scrolling.
- **Reduced motion:** a plain stack, with no pin and no fades.
- **Images:** `ProjectImage` uses `<picture>` with a WebP source, `width`/`height`, `srcset`/`sizes`, `loading="lazy"` and `decoding="async"`. They load only within one viewport of the block. `MediaPlaceholder` is removed; it had no tests.

**More work (numbered index).** `WorkIndex.tsx` and `WorkPreview.tsx`, with the maths in `src/lib/work-preview.ts`.
- **Rows:** each row shows the number, the name (a link stretched over the row), a type line, the site's existing description, credit and links, the stack, and the year where the site gives one (eco.net only). The text is unchanged from the site. Rows have hairline separators and reveal with a stagger.
- **Hover and keyboard focus** look the same: the name shifts 0.5 rem and the accent turns coral.
- **Floating preview** (desktop with motion only): the card follows the pointer with a frame-rate-independent lerp of 0.15 and a small velocity tilt, animating transform only. It stays inside the band between the header and the footer and flips left near the right edge. It cross-fades between rows with a scale and blur settle, and hides 140 ms after the pointer leaves. Each image is decoded before it is shown. Keyboard focus places the card at the row's centre, and Escape hides it. The card is portalled to `<body>` and is `aria-hidden`.
- **Touch, below 1024 px and reduced motion: inline thumbnails.** There is no floating card; each row shows its image as a small thumbnail beside the stack. This was chosen over a detail panel because it needs no extra tap or hidden state, and every row still reads in one pass.
- **STAR Challenge** has no image, so it shows no card and no thumbnail.

**Pen trail.** It is unchanged everywhere else. Over the index (`data-trail="quiet"`) its life eases down to 0.4 of normal, so the preview card leads. `TRAIL.quietLife` is in `src/lib/pen-trail.ts`.

**Colours and type** are Nesrine's own: blush, ink, coral, Fraunces and Inter, with small coral text at `#b13125` in light mode. Nothing from the template's colours, fonts, layout or text is used.

**Verification** (production build, Chromium 1440 unless noted)
- **Featured pin:** Fight Zone steps 0→1→2; Farmy 0→1, holding its second image at step 3; AnOps 0→1→2. Reverse scrolling matches.
- **Frame timing:** featured pin averages 16.7 ms (p95 16.7 ms, worst 33–50 ms), 1 frame in about 775 over 20 ms, no long tasks. Index preview averages 16.7 ms (p95 16.7–16.8 ms, worst 33–50 ms), 1 in about 535 over 20 ms, no long tasks.
- **Lighthouse mobile:** performance 98 / 97 / 97, accessibility 100, best practices 100, SEO 100; LCP 1.8 s, TBT 100–140 ms, CLS ≤ 0.001.
- **Lighthouse desktop:** performance 100; accessibility 97 / 100 / 100. The single 97 is the pre-existing hero cursor label caught mid-fade; see the open questions.
- **axe:** 0 violations at 1440 and 390, light and dark.
- **Fit:** no sideways scroll at 360, 390, 1024, 1440 and 844x390, and frames keep 16:10.
- **Checks:** 131 tests pass, `tsc` is clean, lint shows 3 errors (the baseline, all in untouched files), and the build is OK.
- **Recordings and screenshots** are in `qa/projects-recordings/` and `qa/projects-shots/` (`qa/` is gitignored, and the videos are not committed).
- **Firefox:** checks 25–28 were added to `qa/firefox-check.mjs` and items 25–28 to QA-FIREFOX.md. They did **not run**: Firefox could not open its profile folder from the sandboxed shell here, so all 28 checks came back unverified. Run them with the QA-FIREFOX.md command.

## Projects round 2: owner's answers, new rows, phone, accessibility (2026-12-04, branch feat/motion-enhancement, not merged)

Commits: `22b0d1a` (featured), `e675351` (More work), `e028811` (phone), `41baf2f` (accessibility), then this HANDOFF commit. Image choices and bytes are in `AUDIT-IMAGES.md`.

**Correction, More work count.** The first brief's "seven" was wrong. The site listed four projects (Tache-Lik, STAR Challenge, eco.net, HireUp); the owner asked for two more, STEG and Tunisie Telecom E-Shop, so the index now has **six rows**. Mallouka Motors is not added (not requested).

**Row order.** The site's four keep their existing order. The two new rows follow them, newest first: STEG Internship (2026), then Tunisie Telecom E-Shop (2023).

**Sources for each new text** (only these were used; nothing invented)

| Text | Source |
|---|---|
| AnOps: kind, dates ("Academic year 2026/2027"), description, her domains, stack, the three stage lines | AnOps README (github.com/nesrine-derouiche/AnOps). Not in the CV. The stage lines follow the README's screenshot captions ("the public portal", "the application directory", "cash flow, receivables, income vs expenses"), which also match the three images |
| STEG Internship: description and stack (Angular, Flutter, Node.js, Express 5, PostgreSQL, Python, FastAPI) | Internship report, "Rapport de stage — Nesrine Derouiche" (introduction and architecture), translated |
| STEG Internship: title "Full-Stack & AI Engineering Intern", dates "Jul 2026 – Aug 2026", Google Gemini API | CV. The report has no job title, and its dates (1 July – 31 August 2026) agree with the CV. Gemini is named in the CV, not the report |
| Tunisie Telecom E-Shop: description, demonstration/simulated payments note, stack, co-author | Project README (github.com/nesrine-derouiche/tunisie-telecom-eshop) |
| Tunisie Telecom E-Shop: title "Software Development Intern", date "Jul 2023" | CV. The internship report is the STEG report and does not mention Tunisie Telecom |
| Phone Work view: AnOps | Built from the featured data (`WORK` in `src/data/profile.ts` now maps `featured`), so its wording always matches the featured blocks |

The report was not at `/mnt/user-data/uploads/`. The copy used is `~/Downloads/Rapport de stage — Nesrine Derouiche.md`, the Markdown of the PDF already in `public/projects/steg-internship/`.

**What changed**
- **Featured:** AnOps shows its README-based kind, dates, description and stack. Farmy uses its three images, one per step. The "hold the last image" fallback (`shotFor`) is removed, and a test now requires one image per stage line. Fight Zone is unchanged; the set is still exactly Fight Zone, Farmy, AnOps.
- **More work:** STEG Internship and Tunisie Telecom E-Shop rows, with the same layout, keyboard focus, floating preview and touch thumbnails. STAR Challenge now has a preview too, so every row has one; a test keeps the no-image path working. Hyphenated names stay on one line ("E-Shop" no longer splits at 390).
- **Phone:** AnOps is in the Work view, next to Fight Zone and Farmy.
- **Accessibility, the earlier Lighthouse 97:** the cause was the hero's demo-cursor labels. Their text faded with the cursor's opacity, so axe sometimes measured it part-faded (1.36:1 and 3.44:1 in two of three runs; about 6:1 when fully shown). This was a real issue, not only a test artefact: the cursors' opacity also follows the scroll as the hero comes apart, so a stopped scroll could leave a label at low contrast. Fix: the label shows only while its cursor is fully opaque (it appears at the end of the fade-in and hides as the release fade starts), on the same timeline, so it reverses with the scroll. A unit test sweeps the timeline forwards and back.
- **Tools:** no new skill, MCP or npm dependency. WebP copies come from cwebp, as before.

**Verification** (production build, Chromium)
- **Lighthouse desktop:** before the fix, 3 runs scored 100 / 97 / 97. After it, 6 runs of 6 scored 100. Final build, 3 runs: performance 100, accessibility 100, best practices 100, SEO 100; LCP 0.51–0.55 s.
- **Lighthouse mobile,** final build, 3 runs: performance 97 / 97 / 95, accessibility 100, best practices 100, SEO 100; LCP 1.94–2.10 s, CLS 0.001.
- **axe:** 0 violations on the whole page at 1440 and 390, light and dark.
- **Contrast of the new rows' text:** lowest 5.08:1 in light and 4.52:1 in dark, all at or above AA.
- **Preview on the new rows (1440):** shows its own image, follows the pointer, flips left at the index's right edge and stays clamped (card right 1392 px with the pointer at 1420), and hides after the pointer leaves.
- **Touch (390):** no floating card; six thumbnails, all loading when near. No sideways scroll.
- **Farmy pin:** pres → preview → dashboard-login, and back.
- **Phone Work view:** fits at all 11 fit sizes, with motion and with reduced motion (`qa/phone-fit.mjs`); at 844x390 it scrolls inside the screen, like the other views.
- **Checks:** 136 tests pass, `tsc` is clean, lint shows 3 errors (the baseline), and the build is OK.
- **Firefox:** checks 25–28 in `qa/firefox-check.mjs` and QA-FIREFOX.md are updated for six rows and Farmy's three images. They are **not run**: Firefox cannot start from the sandboxed shell here. The same behaviour was checked in Chromium (`qa/projects-new.mjs`).
- **QA note:** with ScrollSmoother, `scrollIntoView` and Playwright's element screenshots scroll the smoother's wrapper rather than the window, so ScrollTrigger misses the move. The QA scripts now scroll the window. Real reading paths (wheel, keyboard Tab) reveal every row normally.

## Projects round 4: her own voice, owner's dates (2026-12-04, branch feat/motion-enhancement, not merged)

- **Voice:** every project text is now written as Nesrine, in action verbs with an implied "I" ("Engineered…", "Built…", "I owned…"), matching About's first person. Nothing on the site refers to her as "her" or "she"; tests check the rows and the AnOps block. The same facts as before, with stronger wording, no metrics and no new claims. This replaces the earlier rule of quoting the CV verbatim for Fight Zone and Farmy, at the owner's request.
- **AnOps:** cut from 110 to 70 words. The owner says each team member built their own AI features, so the line crediting "the platform's full design and the AnOps AI" to another member is removed, and the AI features are presented as hers. "Within the team" keeps it a team project.
- **Dates (owner, 2026-12-04), in the site's month format:** Fight Zone Jul 2026 – Aug 2026; Farmy Feb 2026 – Jun 2026; AnOps Oct 2026 – Nov 2026 (was "Academic year 2026/2027"); STEG Internship Jul 2026 – Aug 2026; Tache-Lik Oct 2025 – Dec 2025; STAR Challenge Jul 2025 – Aug 2025; eco.net Feb 2025 – Jun 2025 (was "2024–2025"); HireUp Feb 2024 – Jun 2024; Tunisie Telecom E-Shop Jul 2023. STEG stays "Jul 2026 – Aug 2026", as the owner prefers.
- **More work:** every row now has its period in the right-hand column (`WorkItem.year` renamed `dates`, now required). The column is 9.5rem with `nowrap`, so each period stays on one line. Rows run newest first. Role lines replace the old credit lines and no longer carry dates: "Full-Stack & AI Engineering Intern · STEG", "Mobile Developer · Team project", "Developer · Team project", "Forums Management module · ESPRIT team project", "AI/ML Engineer · Be.net team project", "Software Development Intern · Tunisie Telecom". Type lines no longer have to repeat the description's opening words. The intro now reads "Internships and team projects, newest first, each with its code on GitHub."
- **Featured order** is unchanged (Fight Zone, Farmy, AnOps), as set in round 1. The phone Work view follows it and shows AnOps as Oct 2026 – Nov 2026.

### AnOps: source of each claim (replaces the round-3 table)

| Claim on the site | Source |
|---|---|
| Multi-tenant, AI-native business platform for small and mid-sized companies | README |
| HR, Finance, Inventory, Purchasing, Manufacturing and Marketing in one workspace | README |
| Within the team, I owned Marketing & Branding, Subscriptions and Project Documentation | README (domain split) |
| AI email templates tailored to each company | owner, 2026-12-04 |
| AI logo generation | owner, 2026-12-04 |
| Telegram integration | owner, 2026-12-04 |
| Facebook publishing where AI writes and posts content | owner, 2026-12-04 |
| My modules connect fully to the AI Command Center, which handles contacts, email and everyday tasks to cut repetitive work | owner, 2026-12-04 |
| The AI features are hers (no credit to another member) | owner, 2026-12-04 |
| Dates Oct 2026 – Nov 2026 | owner, 2026-12-04 |
| Kind, stack, stage captions | README |

### Checks (production build, Chromium)

- Vitest 138/138, `tsc` clean, `eslint` only the 3 baseline errors, `npm run build` OK.
- Rendered page at 1440 and 390: 0 matches for "Karim Feki", "fin d'études", "end-of-studies", "credited to another", "Academic year", and no "her"/"she" anywhere.
- More work at 1440, 1024 and 390, light and dark: no sideways overflow, and every period on one line.
- AnOps block: fits the pinned screen at 1440 (text 111–788 px of 900); no overflow at 390.
- axe: 0 violations at 1440 and 390, light and dark. Lowest contrast 5.08 (light) and 4.52 (dark); small coral text is #b13125 in light mode.
- Lighthouse 12, 3 runs each: mobile a11y 100/100/100, performance 96/98/96, LCP 1.93–2.07 s; desktop a11y 100/100/100, performance 100/100/100, LCP 0.45–0.46 s.

## Projects round 3: owner's answers recorded (2026-12-04, branch feat/motion-enhancement, not merged)

Commits: `98681df` STEG dates, `02ef3c0` Tunisie Telecom stack, `b5a0698` Tunisie Telecom co-author, `5ff0c55` AnOps. The five round-2 questions are closed (see Resolved).

- **STEG dates:** confirmed by the owner as 1 Jul to 31 Aug 2026. Shown in the site's month format, "Jul 2026 – Aug 2026", in Experience and on the More work row, like every other row. The job title stays the CV's ("Full-Stack & AI Engineering Intern") and the description stays the report's. It is never called an end-of-studies internship (no "end-of-studies", "fin d'études"); `site-text.test.tsx` enforces that across Experience, About and More work.
- **STEG name:** "STEG Internship" everywhere, as the owner decided.
- **Tunisie Telecom E-Shop:** the owner confirmed React 19, Vite 8 and Express 5. The row's stack and description use them. The date stays the CV's (Jul 2023), and so does the title ("Software Development Intern, Tunisie Telecom (Jul 2023)").
- **Tunisie Telecom co-author:** the "built with" credit naming the README's co-author is removed, with no replacement credit. The test checks that no name or "built with <Name>" credit appears.
- **AnOps:** stays featured. Description and stack are updated; the kind, dates, three images and their captions are unchanged. The captions describe what each image shows (landing page, application directory, Finance dashboard), and none of them contradicts the new description. The phone Work view is built from the featured data (`WORK` in `profile.ts`), and its AnOps line ("AnOps · Multi-Tenant Business Platform · Academic year 2026/2027") is unchanged because the kind and dates did not change.
- **AnOps stack:** Auth.js and Vitest are dropped and Meta Graph API and Telegram Bot API are added, so the chips lean towards her parts. All eight come from the README's stack table.

### AnOps: source of each claim (round 3, superseded by round 4)

| Claim on the site | Source |
|---|---|
| Team project; multi-tenant, AI-native business platform for small and mid-sized companies | README |
| HR & Payroll, Finance, Inventory, Purchasing, Manufacturing and Marketing share one workspace | README |
| Her part covers Marketing & Branding, Subscriptions and Project Documentation | README (domain split) |
| An AI email template generator built around the company's needs | owner, 2026-12-04 |
| Telegram integration | owner, 2026-12-04 |
| Meta (Facebook) integration where AI generates and publishes posts | owner, 2026-12-04 |
| An AI image generator for company logos | owner, 2026-12-04 |
| Her modules are fully open to the AI Command Center, where contacts, email and other tasks are managed directly, to reduce repetitive work and simplify management | owner, 2026-12-04 |
| The platform's full design and the AnOps AI are credited to another team member | README |
| Kind "Multi-Tenant Business Platform", dates "Academic year 2026/2027" | README |
| Stack: Next.js 16, React 19, TypeScript, MongoDB, Tailwind CSS 4, Stripe, Meta Graph API, Telegram Bot API | README (stack table) |
| Stage captions (public portal, application directory, Finance) | README screenshot captions, matching the images |

### Checks (production build, Chromium)

- `npx vitest run`: 19 files, 138 tests pass. `tsc --noEmit`: clean. `eslint .`: the 3 baseline errors in untouched files, nothing new. `npm run build`: OK.
- Text search of the rendered page (1440 and 390) and of `src/` and `index.html` for "Karim Feki", "fin d'études" and "end-of-studies": 0 matches on the site.
- AnOps block, 1440 and 390, light and dark: overflowX 0. At 1440 the text fits the pinned screen (69–830 px of 900). The "AnOps" h3 reports scrollHeight > clientHeight because of the display font's line box; the screenshots show no clipping. Lowest contrast in the block is 5.08 (light) and 4.52 (dark); small coral text is #b13125 in light mode.
- axe (wcag2a/aa, 21aa, 22aa): 0 violations at 1440 and 390, light and dark. More work rows: no contrast failures (lowest 5.08 light, 4.52 dark).
- Lighthouse 12, 3 runs each: mobile accessibility 100/100/100, performance 96/96/96, LCP 2.06 s each run; desktop accessibility 100/100/100, performance 100/100/100, LCP 0.46–0.54 s.

## Projects: featured images fill their frames (2026-12-04, branch feat/motion-enhancement, not merged)

The owner asked that every image of the three featured projects fill its container, with no bands. `.case-shot__img` now uses `object-fit: cover`. A new optional `Shot.focus` (CSS `object-position`) picks where a tall image is cropped; Farmy's phone graphic uses `50% 66%` so the onboarding screen stays in view. `Projects.tsx` requests every image at the frame width (`FRAME_SIZES`), and Farmy's preview gained a 1240-wide WebP. Checked at 1440 and 390, light and dark: all nine images fill their frames. axe 0 violations; Lighthouse mobile 95–96 (LCP 2.0–2.1 s), desktop 100, a11y 100.

## Certifications: depth stack, dialog, fallbacks (2026-12-05, branch feat/motion-enhancement, not merged)

A new section after Education, built from every image in `public/assets/certifications/` (13 images, 14 entries; the award has no image). `AUDIT-CERTS.md` lists each file with its printed title, issuer and date and marks it matching, corrected, new or unverifiable. Data: `src/data/certifications.ts`. Layout maths: `src/lib/cert-depth.ts`. Section: `Certifications.tsx`. Dialog: `CertDialog.tsx`. The nav shows it in place of Languages (owner, 2026-12-05); the Languages section stays on the page, reachable by scrolling.

- **Desktop** (≥1024 px, fine pointer, motion allowed): the section pins and scroll scrubs one 3D depth stack (`scrub: 0.8`). The focused card is largest and sharp; the cards behind recede to the right, smaller, fainter and blurred (up to 3 either side, max 4.5 px); a passed card moves toward the viewer and fades out. Layout is a pure function of scroll progress, so it is the same forward and in reverse. Transform, opacity and filter only, in one `perspective` container. The "01 / 14" counter runs on the same timeline. Keyboard focus on a card scrolls the stack to it.
- **Dialog:** click or Enter on a card opens a Radix modal with the full image, title, issuer, date, description and "View certificate" (the original image in a new tab; its accessible name says so). Focus is trapped, Escape closes, focus returns to the card that opened it, and left/right arrows or Previous/Next move between certificates (announced politely).
- **Touch or under 1024 px:** no pin. A horizontal snap row with dots, as in Projects; vertical scrolling is not blocked.
- **Reduced motion:** a plain grid (2 columns from 768 px) with descriptions and links, and no pin, depth, blur, scale or scrubbing.
- **Without JavaScript:** the site is a client-rendered SPA (`index.html` has an empty `#root`), so with scripts off nothing renders, as for every other section. The section's base CSS is the grid, so before the motion script runs and if it fails, the grid and its links show.
- **Images:** WebP copies at 640 and 1280 wide in `public/assets/certifications/opt/` (26 files, 859,682 bytes), made with `cwebp` (BSD licence) via `scripts/optimize-project-images.sh`. The originals are untouched. Width and height are set, and only the first card loads eagerly. The card image has `alt=""` because its title is the button's name; the dialog image has alt text that describes only what is visible.
- **Tools:** no new skill, MCP server or npm package. `cwebp` was the only new tool.

### Description sources

Each description says only what the issuer's public course page (or the certificate itself) says the course covers. It does not mention her skill level, scores or results.

| Certificate | Source |
|---|---|
| Applications of AI for Predictive Maintenance | nvidia.com/en-gb/training/instructor-led-workshops/predictive-maintenance/ |
| Generative AI with Diffusion Models | nvidia.com/en-gb/training/instructor-led-workshops/generative-ai-with-diffusion-models/ |
| Fundamentals of Deep Learning | nvidia.com/en-gb/training/instructor-led-workshops/fundamentals-of-deep-learning/ |
| AWS Academy Graduate - Cloud Foundations | AWS Academy Cloud Foundations course outline (aubh.edu.bh PDF; kentico.nait.ca) |
| Hedera Certified Developer Associate HCDA | hashgraphdev.com/courses/hedera-certified-developer-associate-en; courses.hashgraphdev.com/bundles/hedera-technical-track-en |
| Hedera Business Foundation HBF | hashgraphdev.com/courses/hedera-business-foundation-hbf |
| Hedera Certified Foundation HCF | courses.hashgraphdev.com/courses/hedera-certified-foundation-hcf-en |
| JavaScript Essentials 2 | the "graduate has studied" list printed on the certificate; training.cam.ac.uk/ucs/event/5207574 |
| Python Essentials 1, Python Essentials 2 | the "graduate has studied" list printed on each certificate |
| Career Essentials in Generative AI | learning.linkedin.com/resources/upskilling-and-reskilling/ai-skill-pathways-library; techrepublic.com/article/career-essentials-generative-ai-review/ |
| Bal des Projets 2023, Bal des Projets 2024 | **title-based** |
| 2nd Place - Best Video Game Design | **title-based** |

### Results (Chromium, production build)

- **Depth stack, 1440, light and dark:** forward and reverse match; counter 01 → 14; the pin releases with 0 px jumps; the focused card is always in view; at most 3 cards are blurred at the sampled positions (the unit test checks ≤ 6 at every position).
- **Frame timing while scrubbing (1440, blur on, 3 runs × 2 themes):** average 16.69–16.71 ms, p95 16.7–16.8 ms, 1–2 frames over 20 ms per run (worst 33–50 ms), and no long tasks.
- **Dialog, 1440 and 390, both themes:** focus moves in and is trapped; arrows, Escape and focus return all work.
- **Touch:** a horizontal swipe changes the card and the dot, and a vertical swipe scrolls the page.
- **Reduced motion:** a grid with 0 transforms.
- **Fit:** 360, 390, 768, 1024, 1280x650, 1280x720, 1440x900, 1920x1080 and 844x390, both themes: no horizontal overflow, no clipping, and the focused card is fully visible.
- **axe:** 0 violations in the Certifications section and dialog at 1440 and 390, both themes. One pre-existing contrast failure elsewhere is listed below.
- **Contrast:** lowest text contrast in the section is 5.08 (light) and 4.52 (dark).
- **Lighthouse 12, 3 runs each:**
  - mobile: performance 96/96/96, accessibility 100, LCP 2.1 s (the hero lede is still the LCP element);
  - desktop: performance 100, accessibility 100, LCP 0.5–0.6 s.
- **Tests:** vitest 152 passed. Typecheck clean. Lint shows only the 3 baseline errors. Build OK.
- **Firefox:** checks 29–31 were added to `qa/firefox-check.mjs` and QA-FIREFOX.md. They have not been run in Firefox.
- **Recordings:** `qa/certs-shots/stack-{light,dark}-1440.webm` (not committed).

### Notes

- **Education contrast, dark (pre-existing):** at 390 px in the dark theme, axe flagged `Education.tsx:53`, where #d9564a on #201d1d gives 4.28:1. Fixed on 2026-12-05 in the Education rebuild (see that section).
- **File permissions:** seven certificate PNGs (AWS, the three Hedera files, the three NVIDIA files) are mode 600 (owner-only). The build copies them as they are, so some hosts may refuse to serve them. A `chmod 644` before deploying avoids that.

## Education, round 3: owner adjustments (2026-12-05, branch feat/motion-enhancement, not merged)

Round 2 (template letter light-up and looping rows) was accepted in principle. Round 3 makes the owner's adjustments. `AUDIT-EDUCATION.md` has the template analysis and what is built. Unchanged: the institution link (https://www.esprit.tn, "(opens in a new tab)", never dimmed), the degree line's letter light-up, centre lighting, the eight coursework names and order, colours, type and both themes.

**Changes:**
- **Pause control removed** (button, state, tests, Firefox text). The rows still stop off screen and in a hidden tab, and reduced motion stops everything. Education adds no focus stop.
- **Layout:** name, subtitle and description on the left. Date (coral, #b13125 in light mode) and location (body ink) are two lines in the right column on desktop, top-aligned with the name (same 12-column grid and container edges as Experience and Projects). DOM order = reading order: name, subtitle, description, date, location, coursework label, tags. On phones it all stacks in that order.
- **Slower loop:** 19, 24 and 16 px/s idle (round 2 less about 13%). The scroll cap (60 px/s), the eased speed and the seamless wrap are unchanged.
- **Template-style rows:**
  - Most pills are blank shapes in four fixed widths (5, 8, 12 and 16 rem, ×1.25 from 768 px), with no text in the DOM, on the card surface with a soft shadow.
  - The real tags sit among them and look blank until active.
  - A tag is active while its centre is inside the zone at the middle of its row (half-width 18% of the row, 130–260 px) and the whole pill is on screen. It then turns solid (ink fill, blush text in light mode; blush fill, ink text in dark mode) with a coral ring, and its name slides in once the fill is solid. Visible text is therefore always at full contrast. Transform and opacity only.
- **Description** (new, under the subtitle), with the same letter light-up as the degree line: same unit, direction, range (its own top from 60% to 30% of the viewport), 0.6 s smoothing, 0.68 floor and reversal. One `sr-only` string for screen readers. Reduced motion: full ink.

**Shadow exception (owner-approved):** the flat-surface rule is broken in one place only, the blank pill surface (`.edu-pill__bg`, also under inactive real tags). Light: `0 2px 6px hsl(0 10% 15% / 0.08), 0 1px 2px hsl(0 10% 15% / 0.06)`. Dark: `0 2px 6px rgb(0 0 0 / 0.45), 0 1px 2px rgb(0 0 0 / 0.35)`. The active tag and the reduced-motion list have no shadow. A unit test checks that this shadow is used nowhere else.

**Description source:** "I trained in full-stack and mobile engineering with an artificial intelligence focus: machine learning, deep learning, computer vision, ANN, CNN and RNN, plus iOS, Android and UI/UX design."
- The terms were supplied by the owner and are not in the CV's coursework list. **The owner should confirm they are covered by ESPRIT courses before the page is published.**
- The owner's default text ran to 3 lines at 1440 and 6 at 360. This shortened version keeps every term but drops the words "architectures" (after ANN, CNN and RNN) and "development" (after iOS and Android).
- Lines: 2 at 1440; 3 at 1280, 1024, 768 and 844x390; 5 at 390 and 360.

**Tag pattern per row** (one set; each row repeats its set 3 times, all aria-hidden; [s], [m], [l], [xl] are blank pills):
- Row 1 (moves left): Software Engineering, [m], [s], Software Architecture, [l], Full-Stack Development, [xl], [m]
- Row 2 (moves right): [s], Mobile Application Development, [l], [m], AI for Mobile Systems, [xl], DevOps and Cloud Computing, [m]
- Row 3 (moves left): Database Systems, [xl], [s], [l], UI/UX Design, [m], [l], [s]
- Every real tag crosses its row's centre once per cycle (one set width). At idle speed a cycle lasts about 93 s, 80 s and 101 s at 1440 (sets 1774, 1914 and 1615 px), and 78 s, 67 s and 84 s at 390.
- Two real tags are always further apart than the active zone, so at most two show text at once in a row. In practice one: measured maximum 1 at all 7 sizes.

**Commits:** 5d0f7e5 remove pause control; e3302ac date and location in the right column; 4aa3b44 slower loop speed; 996c6f9 template-style rows; 63b8556 ESPRIT description; then tests and verification, and this HANDOFF commit. The tests commit also makes a tag active only when its whole pill is on screen; at 360 a wide tag could otherwise light up half off the screen edge.

**Tools:** no new skill, MCP server or package.

### Results (Chromium, production build)

- **Loop speeds,** with scrolling stopped: 19.0 / 23.9 / 16.0 px/s at 1440 and 19.1 / 24.1 / 16.1 px/s at 390 (target 19 / 24 / 16 ± 0.5). Rows hold still off screen.
- **Contrast:**
  - active tag text: 12.56:1 in light and 15.71:1 in dark;
  - dim letters (0.68): 5.11 in light and 7.51 in dark;
  - lowest of any visible text in the section: 5.11 in light and 4.70 in dark (the coral date line);
  - 0 failures through the light-up and the loop.
- **axe:** 0 violations at 1440 and 390, light and dark.
- **Responsive** at 360, 390, 768, 1024, 1280, 1440 and 844x390, both themes, motion and reduced motion: no horizontal overflow, no overlapping pills, active text always inside its pill and on screen, at most 1 tag with text per row; reduced motion shows the static list with no rows, no shadows and no light-up.
- **Touch (390, emulated swipes):** a vertical swipe over the rows scrolls the page (301 px); a horizontal swipe scrolls nothing sideways.
- **Frame timing,** wheel scroll through the section and 4 s of idle loop:
  - desktop 1440: average 16.67 ms, worst 16.8 ms;
  - mobile emulation 390 at 4x CPU throttle: average 16.67 ms, worst 16.8 ms.
  - No layout shift from Education.
- **Lighthouse 12, 3 runs each:**
  - mobile: performance 96 / 96 / 96, accessibility 100, LCP 2.07–2.09 s (hero lede);
  - desktop: performance 100 ×3, accessibility 100, LCP 0.46–0.57 s.
- **Tests:** vitest 171 passed. Typecheck clean. Lint shows only the 3 baseline errors. Build OK.
- **Firefox:** check 32 in `qa/firefox-check.mjs` and item 32 in QA-FIREFOX.md were rewritten for round 3. Not run in Firefox.
- **QA files (not committed):**
  - scripts `qa/edu-check.mjs`, `qa/edu-loop.mjs`, `qa/edu-resp.mjs`;
  - recordings `qa/edu-shots/r3-1440-{light,dark}-down-up.webm`, `r3-1440-{light,dark}-rows-still.webm`, `r3-390-touch.webm`;
  - screenshots `qa/edu-shots/r3-*` (description start/mid/end, rows at rest, rows with an active tag).

## Education, round 4: final adjustments (2026-12-05, branch feat/motion-enhancement, not merged)

Unchanged from round 3: the institution link (https://www.esprit.tn, "(opens in a new tab)"), the subtitle and description text and their light-up range, date and location in the right column, speeds 19 / 24 / 16 px/s, the eight tags and their order, the reduced-motion static list, no pause control.

**Changes:**
- **Always-visible rows:** every pill (blank or real) is on screen at full opacity the whole time; nothing hides or fades at the row edges. Real tags always show their name; blank pills have no text. The only thing that changes is the active state (fill and text colour, CSS transition). Blank widths are fixed (5, 8, 12, 16 rem, x1.25 from 768 px); real tags take their natural width. The wrap stays seamless, the direction alternates per row, and scrolling can boost speed up to the 60 px/s cap.
- **One accent colour:** the logo primary is the only accent. No coral ring, no second accent.
  - **Value:** #D95448 = rgb(217, 84, 72) = hsl(5 65% 57%). Read from the pixels of `public/assets/nesrine-logo.png`; it matches `--brand-primary` in `src/styles/tokens.css`.
  - **Active pill:** solid fill hsl(5 65% 44%) (the same hue, deepened so blush text passes AA; the logo tone itself gives only 3.16:1 against blush) with blush text in both themes (light `--background`, dark `--foreground`). No ring, no shadow.
  - **Inactive pills:** light surface (white in light mode, hsl(0 6% 19%) in dark) with a soft shadow tinted in the primary. Light: `0 6px 16px -4px hsl(var(--brand-primary) / 0.22), 0 1px 3px hsl(var(--brand-primary) / 0.14)`. Dark: `0 6px 18px -4px hsl(var(--brand-primary) / 0.3), 0 1px 3px hsl(var(--brand-primary) / 0.2)`. This replaces round 3's grey/black shadow; it is still only on `.edu-pill__bg`.
- **Degree-line light-up** (subtitle and description, the same way): each letter's level (0 to 1) follows scroll.
  - Before: ink at opacity 0.65 in light mode and 0.5 in dark, the lowest tint that still meets AA.
  - After: full ink plus a soft primary-tinted shadow `0 2px 6px hsl(var(--brand-primary) / a)`, with a = 0.3 in light mode and 0.4 in dark.
  - The soft edge blends both the opacity and the shadow, and scrolling up reverses it.
  - Reduced motion: full ink, no shadow. Screen readers get one unbroken string; the letter layer is aria-hidden.
- No focus stops: the rows are aria-hidden and the hidden list stays as the screen-reader copy.

**Contrast** (browser-measured; unit-test values from the tokens in brackets):

| | Light | Dark |
|---|---|---|
| Active tag text (blush on hsl(5 65% 44%)) | 4.76:1 (4.74) | 5.24:1 (5.22) |
| Before-state letters | 4.66:1 (4.65) | 4.70:1 (4.69) |
| After-state, worst case: shadow at its peak alpha fully under the ink | 9.57:1 | 8.72:1 |
| Full ink on the section ground | 13.64:1 | 14.87:1 |

**Commits:** 6431cd2 always-visible rows; f1440c9 logo primary only, clearer inactive shadows; 0fa07d3 lighter before-state and shadowed after-state; then tests and verification (d08a34f), and this HANDOFF commit.

**Tools:** no new skill, MCP server or package.

### Results (Chromium, production build)

- **Loop:** at 7 sizes (360, 390, 768, 1024, 1280, 1440, 844x390) x 2 themes, 4 s of frames each: 0 frames with a hidden, transparent or undisplayed pill; at most 1 active tag per row; no off-accent colour on any pill; no overflow, overlap or clipped label; no active pill off screen.
- **Speeds,** with scrolling stopped: 19.0 / 24.0 / 16.0 px/s at 1440 and 19.2 / 24.3 / 16.2 px/s at 390 (target ± 0.5). No jump at the seam (largest step 0.46 px per frame).
- **Reduced motion,** all sizes and both themes: the static list, no rows, no shadow, no light-up.
- **axe:** 0 violations at 1440 and 390, light and dark. Lowest contrast of any visible text through the light-up: 4.66 in light mode and 4.70 in dark (a before-state letter).
- **Touch (390, emulated swipes):** a vertical swipe over the rows scrolls the page (301 px); a horizontal swipe scrolls nothing sideways.
- **Frame timing,** wheel scroll through the section and 4 s of idle loop: desktop 1440 average 16.67 ms, worst 16.8 ms; mobile 390 at 4x CPU throttle average 16.67 ms, worst 16.8 ms. No layout shift from Education.
- **Lighthouse 12, 3 runs each:** mobile performance 97 / 96 / 96, accessibility 100, LCP 2.1 s; desktop performance 100 x3, accessibility 100, LCP 0.5 s.
- **Tests:** vitest 173 passed. Typecheck clean. Lint shows only the baseline (12 problems: 3 errors, 9 warnings). Build OK.
- **Firefox:** check 32 in `qa/firefox-check.mjs` and item 32 in QA-FIREFOX.md were rewritten for round 4. Not run in Firefox.
- **QA files (not committed):** recordings `qa/edu-shots/r4-1440-{light,dark}-down-up.webm`, `r4-1440-{light,dark}-rows-still.webm`, `r4-390-touch.webm`; screenshots `qa/edu-shots/r4-*` (degree and description start/mid/end, rows at rest and with an active tag, at 360, 390, 1024, 1440 and 844x390 in both themes).

## Education, round 5: tag colours, row edges, lighter unlit text (2026-12-05, branch feat/motion-enhancement, not merged)

Owner adjustments after round 4; everything else is unchanged.
- **Light-up:** the primary-tinted text shadow is removed. Unlit letters are a lighter ink tint, opacity 0.5 in light mode and 0.36 in dark (3.04:1 and 3.09:1 on the ground, the large-text AA level; round 4 was 4.66 / 4.70), so the change to full ink is clearer. The subtitle and description light up the same way. Lit text is full ink (13.64:1 light, 14.87:1 dark). Screen readers still get one unbroken string; the dimmed letters are the aria-hidden visual layer only. Reduced motion: full ink.
- **Tag colours, as in the template:** every real tag is always solid primary, hsl(5 65% 44%), with blush text (4.76:1 light, 5.24:1 dark). There is no active zone any more. Blank pills are a pale tint of the same primary (logo #D95448 at 16% opacity in light mode, 20% in dark). No pill shadows.
- **Row edges:** the rows fade into the ground at both edges (a mask, `clamp(1.5rem, 7vw, 6rem)` wide), like the template's start and end.
- **Bigger pills:** 50 px tall (60 px from 768 px), blank widths x1.125 (x1.5 from 768 px), tag text 16 px (19 px from 768 px), gaps 18 px (20 px).

**Commit:** a2524bc, then this HANDOFF commit.

**Results (Chromium, production build):** all 7 sizes x 2 themes pass (no hidden pill, no overflow, overlap or clipped tag, one accent hue only); reduced motion shows the static list. Speeds 19.0 / 24.0 / 16.0 px/s at 1440 and 19.1 / 24.2 / 16.1 at 390, seamless wrap. axe 0 at 1440 and 390, both themes. Touch: vertical swipe scrolls the page, horizontal scrolls nothing. Frame timing: desktop average 16.67 ms, worst 16.8 ms; mobile 390 at 4x CPU, idle loop worst 16.8 ms, scroll average 16.86 ms with one 33.3 ms frame (p95 16.8 ms). Lighthouse x3: mobile 96 / 96 / 97, desktop 100 x3, accessibility 100, LCP 2.1 s mobile and 0.5–0.6 s desktop. Vitest 170 passed (the active-zone tests were removed with that logic), typecheck clean, lint at the baseline, build OK. Firefox check 32 updated, not run in Firefox. Screenshots and recordings: `qa/edu-shots/r5-*` (not committed).

## Footer: Halden-style letter interaction on the name (2026-12-06, branch feat/motion-enhancement, not merged)

Reference analysis: `AUDIT-FOOTER.md`. The template bolds letters on a variable font (weight 600 → 850, smooth falloff over about 0.87 em, settled about 0.6 s after leaving). We took the interaction system only. None of the template's letterforms, layout, colours, copy or code were used.

**What it does:**
- **Response:** with a fine hovering pointer, each letter of "Nesrine Derouiche" in the footer scales with the pointer's distance from its centre. The closest letter goes to 1.12; neighbours fall off on a smoothstep curve and reach rest at 0.9 em. That is about 1.08–1.09 for the letters next to it at 1440.
- **Easing:** letters move 15% of the remaining way per frame (frame-rate independent). When the pointer leaves the footer they return to rest in 0.59 s (measured), with an ease-out. Re-entry continues from the current scale, with no jump.
- **Scale, not weight:** the site loads Fraunces only at 300, 400 and 500, and weight changes glyph widths. Scale is transform-only, so the name never reflows. Each letter scales around 50% / 70% of its box.
- **Colour:** none. Ink stays ink (blush on the footer's ink ground). This is an open question.
- **Accessibility:** the plain name stays as one text string, read once as "Nesrine Derouiche". The per-letter layer is aria-hidden and only shown while the effect is on. No focus stop is added.
- **Fallbacks:** touch, reduced motion and no JS show today's plain name with no split. A CSS media guard keeps the plain name on touch and reduced motion.
- **Performance:** the loop runs on the GSAP ticker only while a letter is moving and the footer is on screen, and stops when everything is at rest. Layout is read in pointer and scroll handlers; the frame loop only writes transforms.
- **Scope:** the footer links, social links and copyright line are untouched.

**Commits:** f834e86 audit; b6d5af7 letter split with accessible name; d461738 pointer-distance response with easing and settle; 109f816 touch, reduced-motion and no-JS fallbacks; 8f133dc tests and verification; then this HANDOFF commit.

**Tools:** no new skill, MCP server or package.

### Results (Chromium, production build)

- **Responsive,** at 360, 390, 768, 1024, 1440 and 844x390, light and dark, pointer on the 5th letter:
  - the closest letter reaches 1.12 and its neighbours less;
  - no horizontal overflow and no letter outside the footer or the screen;
  - the footer links, social links and copyright keep their exact positions, and the name's height does not change.
- **Touch (390) and reduced motion (1440):** no effect, the plain name, no letter layer.
- **Settle:** the peak is 1.12. After leaving: 1.102 (0 ms), 1.028 (137 ms), 1.008 (273 ms), 1.002 (409 ms), 1 at 589 ms. After a fast sweep across the name and back, every letter is at 1 within 0.7 s.
- **Frame timing,** pointer sweeping the name 4 times at 1440 (3 runs): average 16.67 ms, worst 16.8 ms, p95 16.8 ms.
- **Contrast** (the colour does not change with scale): 12.56:1 in light mode, 15.71:1 in dark.
- **axe:** 0 violations at 1440 and 390, light and dark, with the effect active. The accessible name is "Nesrine Derouiche".
- **Lighthouse 12, 3 runs each:**
  - mobile: performance 96 ×3, accessibility 100, LCP 2.1 s (the hero lede);
  - desktop: performance 100 ×3, accessibility 100, LCP 0.5 s (the hero name). The hero still paints first.
- **Build checks:** Vitest 181 passed. Typecheck clean. Lint at the baseline (12 problems: 3 errors, 9 warnings). Build OK.
- **Firefox:** check 33 was added to `qa/firefox-check.mjs` and to QA-FIREFOX.md. Item 32 was also brought up to date with Education round 5. Neither has been run in Firefox.
- **Noted, not from this change:** jumping straight to the bottom of the page records a layout shift of about 0.033 from the Certifications cards' text (`.cert-card__text`) settling. The footer adds none.
- **QA files (not committed):**
  - `qa/footer-check.mjs`;
  - recordings `qa/footer-shots/1440-{light,dark}-sweep.webm` (rest, slow sweep, fast return, settle after leaving);
  - screenshots `qa/footer-shots/{light,dark}-{size}-{rest,hover}.png` and `touch-390-rest.png`.

## Contact link and copy buttons (2026-12-06, branch feat/motion-enhancement, not merged)

**Contact: portfolio link removed** (b3dffb6). Contact now lists email (copy button), phone, location, LinkedIn and GitHub. The portfolio link is left in two other places, as asked: the hero phone's Contact tab (`PhoneObject.tsx`, the Globe row) and its source, `PORTFOLIO` in `src/data/profile.ts`. Tab order in Contact: copy button, phone "+216 54 033 861", LinkedIn, GitHub, then the footer.

**Copy buttons: "Copied" on the button, no message below** (7db133c). Every copy button uses `CopyEmailButton` (`src/components/ui/copy-email-button.tsx`):

| Where | Visible: before, after | Accessible name: before, after |
|---|---|---|
| Contact section, big dark button | "Copy email address", "Copied" (no icon) | "Copy email address", "Email address copied" |
| Hero, social row next to LinkedIn and GitHub | Copy icon + "Copy", check icon + "Copied" | "Copy email address", "Email address copied" |
| Hero phone, Contact tab, the icon button on the email row | Copy icon, check icon (icon only, no text) | "Copy email address", "Email address copied" |

- Both labels share one grid cell, so the button is as wide as the wider label and never changes size (measured: Contact 244.9x56 in both states; hero 111.7x44 at 360/390, 113.2x47.9 at 1440 and 844x390; phone about 44x45).
- The swap is a 200 ms opacity and small vertical move; under reduced motion it switches with no transition.
- It returns after 2 s. Pressing again while "Copied" copies again and restarts the 2 s. Focus stays on the button. The timer is cleared on unmount.
- A visually hidden polite status says "Copied" once per copy, then empties.
- Clipboard missing or blocked: no "Copied"; it opens the mailto: link as before.
- Removed: the "Email copied" message element under the buttons, its CSS (`.copy-status`, `.phone-copy-status`) and its tests.
- **Wording choice (owner can change):** the brief asked for the name "Copy email address" before and after. Keeping that name while the button shows "Copied" fails axe's `label-content-name-mismatch` (the visible word must be part of the name, so voice-control users can say what they see). So while "Copied" shows the name is "Email address copied". Both are props (`name`, `doneName`) if you prefer other words.

### Results (Chromium, production build)

- States: 24/24 pass (3 buttons x 360x780, 390x844, 1440x900, 844x390 x light/dark): same width and height, no wrap or overflow, clipboard holds the address, focus stays, status "Copied" then empty.
- axe: 0 violations at 1440 and 390, light and dark, measured in the "Copied" state.
- Tests 184 passed; typecheck clean; lint at the baseline 12 problems (3 errors, 9 warnings), none in the changed files; build OK.
- Firefox: check 12 in `qa/firefox-check.mjs` and item 12 in `QA-FIREFOX.md` updated (and item 13 for the portfolio link); not run here, so no Firefox pass is claimed.

### Open questions

- Keep the check icon on the hero "Copied", or text only?
- Accept "Email address copied" as the name while copied?
- The phone's copy button only swaps its icon (no "Copied" text, which would not fit the row); the status still announces "Copied". OK?

## Hero phone rebuild: interactive, scrollable profile device (2026-12-06, branch feat/motion-enhancement, not merged)

Commits: a73e518 portrait hero and compact header · c550d17 scrollable screens and swipe · 8fc8e60 tilt, sheen and press feedback · b596aec Work image cards · 8ab37dc Stack sticky headings · 2edf6a3 Contact rows with copy · 39aedd2 responsive fit.

**What changed**
- Portrait: `public/assets/nesrine-pro.jpeg` (original untouched) → `public/assets/opt/`: a 4:5 head-and-shoulders crop at 160 and 320 px wide (1x/2x, 3.7 KB / 10.6 KB) and a square face crop for the avatar at 40 and 80 px (0.6 KB / 1.5 KB). Made by `scripts/optimize-project-images.sh` (cwebp). The old `nesrine-profile.png` is no longer used by the phone (still in the repo; not deleted).
- Overview: the portrait in a soft coral panel (44% of the screen width at every size: 143 CSS px at 1440, 105 at 390), then name, headline, availability badge, summary and the six highlight chips. Other tabs: a compact row (40px avatar, name, availability dot; the availability text stays as screen-reader text).
- Each tab scrolls inside the screen (`overscroll-behavior: contain` when it overflows), with a soft mask fade at the top and bottom edges; the tab bar stays fixed. Each tab's scroll offset is saved on leave and restored on return. Swipe (48px threshold, mostly sideways) and the ARIA tablist / arrow keys were already in place and are kept. Tab change: 0.35 s cross-fade plus 14px slide (transform/opacity), instant under reduced motion.
- Tilt and sheen: the existing TiltCard (fine pointer, motion allowed). Hover raise (2px, `translate`) on chips, rows and cards only with hover + fine pointer + motion allowed; `press-scale` (0.97) on tabs, rows, cards and the Copy button. `press-scale` now also transitions `translate` so the raise and the press don't fight.
- Work: three image cards (AnOps, Fight Zone, Farmy), each the project's first featured image from `public/projects/<name>/opt/` in a fixed 16:10 box, title, role line, dates, arrow. Each card jumps to `#<id>-title` (the project's heading in Projects) through `scrollToTarget`. All three projects have their own image, so the coral/blush placeholder panel (CSS background of the image box) is not shown for any of them.
- Stack: pinned strip React, Angular, Swift, Kotlin, Python, Flutter (`STACK_PINNED`; Gemini API removed at the owner's request, round 2), then the CV's five groups with sticky headings and chips in a two-column grid (one column on narrow devices; long chips span the row). Group and chip text is `skillGroups`, the same data as the Skills section (tested).
- Contact: Email (mailto) with a labelled "Copy" button (shared `CopyEmailButton`: "Copied" on the button for 2 s, mailto fallback), LinkedIn, GitHub, Phone (`tel:`), Location; each row has a visible label and is at least 44px tall. Portfolio row removed; `PORTFOLIO` was only used here and is removed from `src/data/profile.ts`. `PHONE` and `LOCATION` moved to `profile.ts` so the phone and the Contact section share them.
- Responsive: every text style inside the device is at least 14px. Under 280px of device width (phones, 1280x720, 1280x650, 844x390) a 14px "Overview" no longer fits its tab, so the tab bar shows icons only (labels stay as the tabs' accessible names), the skills grid is one column and the Copy button takes its own line. On portrait phones the two edge tags sit on the device's top corners instead of overhanging. On the 186px landscape device the email address still breaks inside "derouiche15" at 14px.

**Results (Chromium, production build)**
- Fit (`qa/phone-fit.mjs`, now also checking a 14px floor and tab-label overflow): all 11 sizes pass; on phones the hero name, badge and social row stay on the first screen.
- Touch 390 (`qa/phone-record.mjs`): swipes went Overview → Stack → Work → Contact → Overview → Contact → Work → Stack; a vertical swipe inside Stack scrolled its content 571px (light) / 580px (dark) and the page 0px, the tab unchanged.
- Hero assembly: at 1440 the phone lands at identity transform; after scrolling down 900px and back, it is at the same position and the selected tab (Work) is kept. At 390 the tab is kept as well.
- Frame timing (unrecorded runs): desktop tilt + tabs avg 16.69 ms, p95 16.7–16.8, worst 33.3 ms (1–2 frames over 20 ms in ~620); touch swipe + scroll avg 16.67 ms, worst 16.8 ms, 0 long tasks.
- Portrait density: 2x screens load `nesrine-pro-320.webp` (also at 3x on 390, where 105 CSS px needs 315 px), 1x loads the 160 file; sharp in the 1440 @2x capture.
- axe-core: 0 violations with each view open at 1440x900 and 390x844, light and dark. Contrast: lowest 5.08:1 light, 4.52:1 dark (coral chips, dates, selected tab); none below AA.
- Lighthouse (3 runs each): mobile performance 96 / 99 / 96, LCP 2.0 / 0.9 / 2.0 s (FCP = LCP each run, so the hero paints first and the lazy-decoded portrait does not delay it), TBT 130–140 ms, CLS 0.001; desktop 100 / 100 / 100, LCP 0.2–0.4 s. Accessibility, best practices and SEO 100 in every run.
- Vitest 190/190, typecheck clean, lint: the 3 baseline errors only (command.tsx, textarea.tsx, tailwind.config.ts), production build OK.
- Firefox: `qa/firefox-check.mjs` and QA-FIREFOX.md updated (items 12, 13, 22, 23, new 23b); not run (no Firefox in the sandbox).

**Skills and MCP servers:** none added. QA used the npx-cache tools already listed above (Playwright, axe-core, Lighthouse) and cwebp (libwebp, BSD) for the WebP files.

### Round 2 (2026-12-06): clicks, drag to scroll, Contact, avatar, Gemini

- **Clicks fixed.** Cause: the tilt rotates the device in 3D, so part of the screen sat behind the flat wrappers around it (`[data-hero-phone]`, `[data-phone-settle]`, the TiltCard root, `.phone-body`), and those took the clicks. Only `.phone-frame` now takes the pointer (`pointer-events`), and the screen is `overflow: clip` so a mouse selection drag can no longer scroll it out of place. Verified with real mouse clicks at 1440 while tilted: every Work card jumps to its project, Copy copies, LinkedIn opens; real taps at 390.
- **Drag to scroll.** Touch scrolls natively as before. With a mouse, a vertical drag scrolls the view like a finger, with momentum after release (decay 0.95 per 16 ms, none under reduced motion); a sideways drag changes tab; a drag never also clicks the card under it; the wheel stops a glide. Grab cursor on fine pointers; no text selection on the screen. Constants: `DRAG` in `phone-views.ts`.
- **Contact.** The dark Copy block is gone: a small coral-outlined "Copy" pill sits on the Email label line (44px hit area), turning ink with "Copied" for 2 s; the address gets the row's full width and breaks only at the "@" on phones.
- **Avatar.** New square crop (720px from x 180, y 130 of the original): head and shoulders centred in the circle instead of a face filling it.
- **Gemini API** removed from the Stack strip. It remains where the CV names it as project/experience tech (Experience STEG stack, Fight Zone and STEG project stacks, About detail), not as a skill.
- Results: Vitest 193/193, typecheck clean, lint 3 baseline errors, build OK; fit all 11 sizes; axe 0 violations (1440, 390, both themes), contrast lowest 5.08:1 light / 4.52:1 dark; touch vertical swipe on Stack scrolled 573px, page 0. Frame timing this round read a flat 33.3 ms on every frame, desktop and touch: the Mac was on battery at 18% (30 Hz cap), so it says nothing about smoothness; re-run `node qa/phone-record.mjs` on mains power.

### Round 3 (2026-12-06): one-line email, cleaner Stack chips

- Gemini API stays where the CV lists it (owner).
- Contact: the phone's Copy button is removed (the Contact section keeps its own). The address is on one line: 14px from about a 290px device, 12-13px on phones (the row icons are hidden and the side padding is slimmer under 280px, so it never drops below ~12px; the visible labels still name each row). Exception: the 186px landscape device (844x390) is too narrow for a readable line, so the address breaks at the "@" there, at 14px. This trades the 14px floor for one line on phones, as asked.
- Stack: chips keep their natural width on one line and wrap as whole chips (no grid columns stretching "Swift", "Jetpack Compose" on one line). "Role-Based Access Control (RBAC)" shows as "RBAC" (full name as tooltip and screen-reader text) and short chips go first, so RBAC sits beside SQLite. Same skills as the Skills section (tested as a set).
- The view content now starts 14px down, below the 12px top fade, and stuck group headings keep their text below it too, so the first chips are no longer dimmed.
- Checks: Vitest 192/192, lint 3 baseline errors, build OK, fit all 11 sizes (email size logged per size), axe 0 violations and contrast 0 failing at 1440 and 390 in both themes, touch scroll inside Stack with the page still.

**Open questions**
- Work card images: each card uses the project's first featured image (AnOps landing, Fight Zone home, Farmy presentation). Keep these, or supply a dedicated card image per project?
- Should the phone tilt stay on by default on desktop?
- Icon-only tab bar on narrow devices (needed for the 14px floor). OK, or would you rather shorter visible labels?

## Skills: five colour layers in a sideways scrubbed stack (2026-12-06, branch feat/motion-enhancement, not merged)

Audit first (`AUDIT-SKILLS.md`); nothing copied from the reference template. Owner chose the sideways
direction (panels enter from the right; earlier ones collapse to vertical-title spines on the left).

**What it does.** Desktop (fine pointer, ≥1024px, motion allowed): the section pins; each layer slides in
with `translateX`, scrubbed and reversible (`scrub: 0.7`). Inside an arriving layer the h3 rises 24px with
a fade and the chips follow 50ms apart (12px). Counter "0X / 05" beside the heading, aria-hidden.
Touch or <1024px: no pin, five stacked cards, one short reveal each. Reduced motion and no JS: the
same stack, all visible. Chip hover (fine pointer only): lift 2px, border takes the layer's edge colour.
Semantics: "Skills" h2; each layer a `section` labelled by its h3, with a plain `ul`; spines aria-hidden.
No new dependency.

**New tokens** (`src/styles/tokens.css`, beside the existing palette; HSL channels):

| Layer | Light surface / text / hover edge | Dark surface / text / hover edge |
|---|---|---|
| 1 Programming Languages | 0 20% 85% / 0 10% 15% / 5 65% 42% | 0 5% 15% / 0 10% 95% / 5 65% 57% |
| 2 Frontend & Backend | 5 65% 42% / white / 0 33% 92% | same as light |
| 3 Mobile Development | white / 0 10% 15% / 5 65% 42% | 0 10% 20% / 0 10% 95% / 5 65% 57% |
| 4 Databases & Security | 0 10% 15% / 0 33% 92% / 5 65% 57% | 0 33% 92% / 0 10% 15% / 5 65% 42% |
| 5 AI & Software Engineering | 5 50% 65% / 0 10% 10% / 0 10% 10% | 5 50% 50% / white / white |

Every value is an existing token (secondary, primary-text, card, foreground, background, accent, primary).

**Contrast (lowest text ratio per layer; title and chips share the text colour):**
light 10.50, 6.30, 15.49, 12.50, 6.03 · dark 13.60, 6.30, 11.69, 12.50, 4.90 — all AA for body text.
Hover edge vs surface ≥ 3.36 everywhere. Chip outlines (text at 35%) are 1.8–2.9:1: decorative, chips are
not interactive, so 1.4.11 does not apply; the chip text carries the content.

**Results (Chromium, preview build).** axe on the section at start/middle/end of the stack: 0 violations at
1440 and 390, light and dark. Frame timing while wheel-scrubbing through the stack at 1440 (charging, 60Hz):
median 16.7ms, p99 16.8ms, 0 frames >50ms. Lighthouse mobile ×3: performance 99/97/99, accessibility 100,
LCP 0.9/2.0/0.9s, CLS 0.001; LCP element is still the hero lede. Vitest 199/199 (7 new in
`Skills.test.tsx`), typecheck clean, lint at the 3-error baseline, build OK. Screenshots at 360, 390, 768,
1024, 1280, 1440 and 844x390, both themes, start/middle/end, in `qa/skills/` (untracked). Firefox: check 34
added to `qa/firefox-check.mjs` and `QA-FIREFOX.md`; not run (Firefox cannot start in this sandbox).

**Open questions.** (1) All five layers in colour (as built), or only the two coral layers with the rest on
blush? (2) Pin on desktop (as built), or move the layers without pinning?

## Open questions for the owner

- Skills: all five layers in colour, or only the two coral layers with the rest on blush? Pin on desktop, or move without pinning? (see the Skills section above)

- **Education, description terms:** do you confirm that ESPRIT covers machine learning, deep learning, computer vision, and ANN, CNN and RNN? The CV doesn't list them.
- **Education, lighting:** should it stay centred (a tag lights as it crosses the middle of its row), or switch to scroll-driven?
- **Education, shadow exception:** are you happy with the soft shadow on the blank pills?
- **Education, unlit text at 3:1:** the dimmed letters are below the 4.5:1 body-text level until they light up (the readable copy for screen readers is full text). Say if you want the floor back at 4.5:1 (a subtler effect).
- **Footer name, colour:** keep the scale only, or also shift the closest letter toward coral (one extra colour, within the palette)?
- **Footer name, page heading:** should the same letter wave also apply to the hero name at the top of the page?
- **Education link in the nav:** should the ESPRIT link also appear in the nav? It is not there now.

- **Certifications, title-based descriptions:** both Bal des Projets attestations and the video-game award are described only from their titles. Send any text you want used.
- **Fundamentals of Deep Learning date:** the certificate prints no date, so none is shown. Give one if it should appear.




- **`twitter:site` handle:** `@nesrine_derouiche` was in `index.html` with no source (not in the CV, LinkedIn not readable, no link on GitHub). It was removed in `9956e86`. Restore it if you confirm the account is hers.
- **LinkedIn text:** the profile only shows a sign-in wall to logged-out visitors, so nothing from it is used. Paste anything you want included.
- **Fight Zone / Farmy screenshots:** resolved on 2026-12-03. The real images in `public/projects/` replace the placeholders (see `AUDIT-IMAGES.md`).
- **Farmy role:** the CV states no role, so none is shown. Provide one if it should appear. (Fight Zone: freelance client project, owner 2026-12-04.)
- **Fight Zone / Farmy links:** add a repo or demo URL if one becomes public.
- **CV PDF:** not linked from the hero until a file is supplied.
- **Award issuer:** "2nd Place - Best Video Game Design" still shows the site's issuer "Competition 2023". There's no certificate image, so the competition name can't be checked. Please name it or supply the certificate (AUDIT.md C6, AUDIT-CERTS.md).
- **Generative AI certificate:** resolved on 2026-12-05. `microsoft-gen-ai.jpeg` is in the repo, so the title, issuer and date are now as printed ("Career Essentials in Generative AI by Microsoft and LinkedIn", LinkedIn Learning and Microsoft, 29 Nov 2024; see AUDIT-CERTS.md).
- **Canonical domain:** Dev Tunnels URL vs `nesrine-derouiche.is-a.dev`.
- **Pen trail, echo layer:** the brief describes a faint offset second line, but I could not see one in the reference recording at full resolution. It is implemented at low strength; set `--trail-echo-alpha: 0` in tokens.css to remove it.
- **Hero, Firefox:** checks 3 (identity reveal), 17 (assembly), 18 (scroll scrub), 19 (fit at 11 sizes) and 20 (labels) in `qa/firefox-check.mjs`, items 3 and 17–20 in QA-FIREFOX.md. Not run in Firefox from here; the new checks were dry-run in Chromium (all pass).
- **Hero, Firefox checks after 2026-12-03:** left as they were, as asked. Check 3 at desktop-1440x900 is expected to fail on "one height": it reads the line's height from `getBoundingClientRect`, which now includes the drag's rotation while the line is carried (Chromium: 55.19–78.88 px on screen, layout height fixed at 55.19 px). That is the drag, not a layout change; reading `getComputedStyle(line).height` instead (as `qa/hero-check.mjs` now does) fixes the check. The mobile and landscape rows of check 3 are unaffected (no drag there).
- **Hero, identity line carried while empty:** its words stay under their masks until it lands, so for about 1.2 s the cursor carries an empty box (the grab shadow has nothing to draw). Say if the words should show while it is carried instead.
- **Hero, scroll cue at 1024–1100 x 600–640:** the hero is already taller than the screen there (665 px at 1024x600, before these changes too), so the cue sits 53 px below the first screen. Not one of the 11 fit sizes.
- **Phone, short landscape:** under 520px tall the device is squatter (0.6 instead of a real phone's 0.485), so it fits under the nav with 44px tabs. The alternatives are smaller tabs or a device that only shows whole with the nav hidden. Say if you prefer one of those.
- **Phone tags with tilt:** on desktop, TiltCard's own perspective shows the "Full-Stack" and "AI Integration" tags 9–13px further from the device than with reduced motion. They stay inside the panel. Removing it would mean changing the shared Phase 3 TiltCard.
- **Phone highlights:** the six chips are the headline's five skills plus AI Integration. Say if you want a different six (all from the CV).
- **Pen trail, Firefox:** not run in Firefox from here (same launch problem as above). QA check 9 in `qa/firefox-check.mjs` and the manual list in QA-FIREFOX.md now test the trail.

## Content notes

- **Contact and Footer:** from the CV header only: email, phone (+216 54 033 861), Tunis, Tunisia, the availability wording, LinkedIn, GitHub (nesrine-derouiche) and the CV's portfolio URL (https://nesrine-derouiche.is-a.dev/, not the Dev Tunnels link).
- **Removed links:** Facebook, Instagram and every `nesrine77` GitHub link are gone from the whole page (checked in the rendered HTML). Restore Facebook/Instagram only if you want them; they are not on the CV.
- **Contact band contrast:** coral `#d95448` with dark ink is 3.98:1, which passes AA only for large text, so all Contact text is >= 24px (or >= 19px bold) and the focus ring is ink inside the band.

- **Skills:** built from the CV only (5 groups, names and order verbatim). Site-only skills were removed: Docker, MongoDB, Flask, Figma, Bootstrap, HTML, CSS, Postman, GitHub, Firebase, Android/iOS (as skills), C and C++ listed separately. Say if any should return; they would need to be added to the CV first.
- **Skills marquee: skipped.** It would repeat the chip list as visual noise and need extra screen-reader handling, without adding information.
- **Education:** from the CV only: ESPRIT School of Engineering, Engineering Degree, Computer Science, Sep 2022 – Present, Ariana, Tunisia, plus the 8 coursework items. The link is https://www.esprit.tn. No expected graduation date, grades or GPA are shown because the CV doesn't give them.
- **Certifications:** the site's 7 items, checked against the certificate images. Not in the nav (secondary content). Text-only; the old image viewer is replaced by plain "View certificate" links to the same images. No certificate prints an expiry date, so none are shown and none are expired. Dates follow the printed issue dates in one format (e.g. "12/06/2024" shown as "12 Jun 2024").
- **Languages:** from the CV only, as text labels (English B2, French B2, Arabic Native). No bars or numeric levels.

## Resolved
- **Fight Zone screenshots (closed 2026-12-04, owner):** the owner supplied three new captures (home, member area, AI daily message), which replace the old images, including the one that showed another person's name. They are served cropped, without the browser bar (AUDIT-IMAGES.md). Checks: one image per step forwards and back at 1440; all three load on a phone; axe 0 violations at 1440 and 390, light and dark; Lighthouse, 3 runs each: mobile a11y 100, performance 96, LCP 2.01–2.07 s; desktop a11y 100, performance 100, LCP 0.45–0.46 s.
- **STAR Assurances dates (closed 2026-12-04, owner):** Jul 2025 – Aug 2025. Experience now matches the More work row (the CV says Jun 2025 – Jul 2025; the owner's dates win). `site-text.test.tsx` checks that both places agree.
- **Round-4 questions (closed 2026-12-04, owner):** STAR Challenge was an internship at STAR Assurances; its row now reads "Full-Stack Development Intern · STAR Assurances" (the CV's title). The name is "Tâche-Lik" (row and image alt; the repository URLs are unchanged). Fight Zone and the STEG internship both ran Jul 2026 – Aug 2026: Fight Zone was built part-time, alongside the internship. The featured order is now AnOps, Fight Zone, Farmy (also the phone Work view), and Fight Zone's description opens "Freelance client project: …". The phone layout of More work stays as it was, the period at the end of each row, because the owner approved it. A change moving it above the name was prepared but not committed; it is saved as `phone-period-above-name.patch` in the session scratchpad. Checks after these changes: Vitest 138/138, tsc clean, eslint only the 3 baseline errors, build OK; axe 0 violations at 1440 and 390, light and dark; no sideways overflow; AnOps fits the pinned screen as the first block (text 111–788 px of 900) and Fight Zone as the second (167–732 px); Farmy still shows one image per step; Lighthouse, 3 runs each: mobile a11y 100, performance 96–97, LCP 1.91–2.00 s; desktop a11y 100, performance 100, LCP 0.45–0.54 s.
- **Round-3 questions (closed 2026-12-04, owner):** the AnOps AI features are hers (the credit line is removed); STEG stays "Jul 2026 – Aug 2026". Details: "Projects round 4" above.
- **Round-2 questions (closed 2026-12-04, owner):** STEG dates 1 Jul to 31 Aug 2026, never called end-of-studies; Tunisie Telecom stack React 19, Vite 8, Express 5 with the CV's Jul 2023 date; Tunisie Telecom co-author line removed; AnOps stays featured with her parts from the owner; the name stays "STEG Internship". Details: "Projects round 3" above.
- **Wrong "CDIO" certificate titles:** now "Attestation de participation · Bal des Projets, 10ème édition" (ESPRIT, 28 Jul 2023) and "… 11ème édition" (ESPRIT, 12 Jun 2024), taken from the certificate images. CDIO is only a partner logo on them.

- **Back-to-top over cards (mobile):** fixed in `Back-to-top: clear project cards on mobile`. It now shows only past the hero while scrolling up or at the footer.
- **Nav jump overshoot / skipped keyboard content:** fixed in the Navigation and Reveal commits.

## Content rewrite, whole site (2026-12-25)

All copy was rewritten in the first person at the owner's request. Sources for claims that are new or changed:

| Claim | Source |
|---|---|
| Fight Zone "co-developed"; frontend, event calendar, automated emails, daily Gemini message | fight-zone README (two co-lead developers, areas listed per person) |
| Farmy "built as a team"; frontend; AI classification | Farmy README (Frontend Developer); CV (classification) |
| HireUp: AI matching, chatbot, voice recognition | HireUp README, her listed areas |
| eco.net: forum management | econet README |
| Tunisie Telecom E-Shop: co-developed in 2023, since rebuilt; simulated payments | tunisie-telecom-eshop README |
| STEG verification: text extraction, type and name checks, confidence score, HR decides | STEG internship report. The report does not attribute verification to Gemini, so the copy does not either |
| STEG platform "designed to replace" paper files | STEG report: a demonstration, not yet deployed, so no adoption is claimed |

Replaced owner-supplied line: the phone headline "AI & Mobile Developer | React, Angular, Swift, Kotlin & Python" is now
"AI & Software Engineer | Full-Stack, Mobile & Applied AI", because the brief asks for a broader position than mobile.

To confirm with the owner: the personal statements in About ("I like AI that prepares the work and lets a person approve it").

## Tunis clock and AI skills (2026-12-25)

- **Clock** (`TunisClock.tsx`, `lib/tunis-time.ts`): date, HH:mm and "Tunis time" beside the portrait on the phone's
  Overview. `Intl` with `Africa/Tunis`; checks the real clock every second, renders once a minute.
- **AI & Machine Learning** (fifth skills layer, coral): the ten skills supplied by the owner, not in the CV, under
  three sub-headings. It replaces "AI & Software Engineering" (AI Integration, MVC/MVVM, WebSockets, Git) at the owner's request. On short or narrow pinned desktops the architectures show as ANN, CNN, RNN, LSTM, GRU.
- **Pin fallback**: if a layer's content can't fit the pinned height (e.g. 1024x600), Skills uses the plain stack.
- **Fixed on the way**: skill chips stayed 12px low after their entrance, because their CSS hover transition and GSAP
  shared `transform`. Hover now uses `translate`.

## Search and social metadata (2026-12-26)

- **Strategy:** one public page, so static tags in the HTML at build time; no SSR and no client-side head library.
  Source `src/data/seo.ts`, written in by `vite-seo-plugin.ts`, which also emits `robots.txt`, `sitemap.xml`, `404.html`.
- **Adding a route:** add it to `ROUTES` and give it its own HTML file and tags; client-side tags don't reach link previews.
- **404s:** `_redirects` (`/* /index.html 200`) was removed. It answered every unknown URL, `/sitemap.xml` included, with
  the home page and a 200. `404.html` is the app shell with `noindex`; React Router shows the NotFound page.
- **Claims:** title and role from the site; description from the About section (degree) and `SUMMARY` in `profile.ts`
  (utility, insurer, coach). JSON-LD leaves out email and phone. No `twitter:site` (see the open item on the handle).
- **Card:** `public/assets/nesrine-derouiche-og.jpg` from `scripts/og-image.html`; replaces the 800x420 page screenshot.

## 404 page (2026-12-26)

- **Concept** (`src/pages/NotFound.tsx`, `.nf*` in `index.css`): the number's zero is the hero phone, crooked in a dashed
  slot, showing an unbuilt wireframe. It can be pulled out and springs back; "Back to home" (hover, focus, press)
  straightens it and builds the screen, in CSS only.
- **Go back** shows only with a referrer and tab history; otherwise the button is "View my work" (`/#projects`).
- **Links are full page loads**, so the home page gets its own title, robots tag and 200 status instead of 404.html's.
- **`/#section` addresses** now work on arrival (`Index.tsx`): after load, and after the intro if it plays.
- **Fixed on the way:** certificate frames collapsed until their images loaded, so with reduced motion the page grew by
  about 3,600px and links to Contact missed.

## Phase 4: verification (2026-12-01, branch feat/motion-enhancement, not merged)

All measurements on the production build (`vite build` + `vite preview`), headless Chromium, Lighthouse 12,
same settings as the Phase 0 baseline in AUDIT.md (default simulated throttling).

### Lighthouse, before vs after

| | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| Desktop, before | 95 | 96 | 100 | 92 | – | 1.2 s | 0 | 0 ms |
| Desktop, after | **99** | **100** | 100 | **100** | 0.5 s | 0.8 s | 0.002 | 0 ms |
| Mobile, before | 89 | 96 | 100 | 92 | 2.1 s | 3.3 s | 0 | 80 ms |
| Mobile, after | **98** | **100** | 100 | **100** | 1.8 s | **2.0–2.1 s** | 0 | 60–70 ms |
| Mobile, after (applied "devtools" throttling, cross-check) | 95 | 100 | 100 | 100 | 2.3 s | 2.3 s | 0 | 0 ms |

Mobile was 76 (LCP 5.4 s) at the start of Phase 4; the fixes below brought it to 98.

### Bundle (gzipped)

| | App JS | GSAP chunk | CSS |
|---|---|---|---|
| Before Phase 1 | 120.6 kB | 55.0 kB | 12.1 kB |
| After Phase 4 | **77.1 kB** | 55.0 kB | 14.5 kB |

- No libraries added or removed from package.json. The unused template providers (React Query, Tooltip, two toasters) are no longer imported; the packages remain installed and could be uninstalled later.
- GSAP is the largest dependency (ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText are all used). Lighthouse reports ~22 kB of it unused on first load: expected for a plugin bundle; accepted.

### Runtime performance (desktop, production build)

- Scripted scroll through the whole page: 423 frames, average 8.3 ms, p95 9.0 ms, p99 10.1 ms, worst 10.4 ms; no frame over 20 ms, no long tasks during scroll.
- Intro: one 73 ms long task at page start (initial React render + GSAP setup, unthrottled). Accepted; Lighthouse TBT is 0–70 ms.
- CLS over load, intro, scramble, reveals, cursor (then dot + ring; the pen trail is a canvas and adds no layout) and a full scroll: 0.0015 (nav text on web-font swap).

### Accessibility

- axe-core 4.10.2: 0 violations on the full page (desktop and 390), mobile menu open, Hero, a project, Certifications, and Contact after "Email copied".
- Contrast checker (every visible text node, real background, inherited opacity) at 1440 and 390, light and dark, including the coral Contact band, blush sections, ink footer and the open mobile menu: **0 failures** after fixes. Before fixes: About dimmed lines 1.42:1, dimmed coral terms 2.49:1, date separators 2.31:1.
- Headings: one h1, eight h2, h3/h4 below, no skipped levels. Images: logo and profile photo decorative (alt=""), project placeholders aria-hidden.
- Keyboard, whole page: 49 stops forward and backward, every stop has the 2px ring and is in view; no hidden-but-focusable elements. Mobile menu traps focus, page behind is inert, Escape returns focus to the menu button.
- Reduced motion: no intro, native scroll, no pins, no hidden text, no infinite animations, system cursor only (originally "cursor follows the pointer exactly"; the pen trail now draws nothing and creates no canvas under reduced motion).

### Responsive and touch

- 360, 390, 768 (touch), 1024, 1280, 1440 and landscape 844x390: no horizontal overflow (measured as scrollWidth vs clientWidth and innerWidth vs viewport, which also catches mobile zoom-out).
- Touch: no custom cursor or pen-trail canvas, no tilt, no magnetic pull; nothing is hover-only.
- Tap targets on touch layouts: all >= 44px (inline text links inside paragraphs excepted).

### Browsers

| Engine | Result |
|---|---|
| Chromium desktop + mobile emulation | Pass (all checks above) |
| WebKit desktop 1440 | Pass: intro once/skip, fixed nav hide/show, progress bar, back-to-top, nav jump + focus, copy + fallback, reduced motion, no errors |
| WebKit iPhone emulation (390, touch, iOS UA) | Pass: same, plus mobile menu jump; back-to-top fully on screen |
| Firefox | **Not tested yet.** Correction: the Playwright that `npx playwright` resolves here is 1.64.0 (in `~/node_modules`), which expects **firefox-1555 (Firefox 157)**; that build is installed and runs (`--version` prints 157.0). An earlier note said it expected r1578: that came from a different, cached 1.66 alpha and was wrong. Headless launches from the agent's shell still exit with "Could not find profile folder". The owner runs `qa/firefox-check.mjs` locally (steps in QA-FIREFOX.md, both git-ignored); the script prints a header before launching and, if launch fails, exits 2 with unverified results and the browser log. |

### Functionality and links

- Copy email: clipboard path shows "Email copied"; rejected and missing clipboard show nothing and open mailto (Chromium and WebKit).
- Intro: plays once per session, skips on key/click/wheel/touch, absent under reduced motion. Back-to-top: hidden at top and while scrolling down, shown on scroll up and at the footer.
- Links: all 8 section anchors resolve; GitHub profile + 8 repos, esprit.tn, the portfolio domain and all certificate images return 200. LinkedIn profile and the LinkedIn Learning certificate block scripted requests, so they were not verified automatically.

### Content

- Every CV fact (identity, contact, availability, all three roles with bullets, ESPRIT and coursework, both projects, all skills, languages) is present verbatim in the rendered text.
- Facebook, Instagram, `nesrine77`, the old identity line and `twitter:site` appear nowhere. "CDIO" remains only inside the certificate image **file names** used as link URLs (not visible text).

### Fixes made in Phase 4

| Commit | Fix |
|---|---|
| 4f870d2 | About statement: dimmed lines 1.42:1, prohibited aria-label on a `<p>` |
| e05ad81 | Mobile LCP: hero type composed under the intro curtain |
| 80b743e | Google Fonts stylesheet no longer render-blocking |
| 09b259d | Unused template providers removed from App (app JS 115 -> 77 kB gz) |
| 5dcf6ac | robots.txt added (SEO 92 -> 100) |
| d7b06fe | Tilt card sheen widened the page to 553px on mobile (regression from Phase 3; caused mobile zoom-out) |
| 74221eb | Mobile header tap targets 40px -> 44px |
| b716f6d | Mobile menu unusable on landscape/short screens (links off-screen, no scroll) |
| dbeb453 | Dimmed coral About terms 2.49:1 and date separators 2.31:1 |
| 0d7e8ec, f7d5200 | Regression from 80b743e, found while writing the Firefox QA script: with non-blocking fonts, `fonts.ready` resolved before the web fonts loaded, so scroll triggers used fallback metrics and the Projects pin held 42px below the top. ScrollTrigger now refreshes after the font stylesheet loads and Fraunces/Inter are loaded via `document.fonts.load()` (WebKit does not fire `loadingdone`), plus on `loadingdone`. Verified: pin holds at 0 in Chromium and WebKit |

### Remaining items

| Item | Status |
|---|---|
| Firefox not tested: Firefox installed, but it cannot launch from the agent's shell ("Could not find profile folder") | Open, run from a normal terminal; blocking until done if Firefox support is required |
| No real-device testing (iPhone/Android, Safari on macOS proper); WebKit and Chromium were emulated in headless browsers | Open, needs a human pass |
| No screen-reader pass with VoiceOver/NVDA; axe-core used instead | Open, needs a human pass |
| LinkedIn links not verifiable by script | Accepted (profile page reached in a browser earlier) |
| Keyboard focus can land on a link while its reveal is still fading in (~0.4 opacity for under a second) | Accepted, not blocking |
| 73 ms long task at startup | Accepted, not blocking |
| Hero badge says "Open to international relocation" (brief wording); CV capitalises "International Relocation" (Contact uses the CV form) | Accepted, owner may want one form |
| "CDIO" in certificate image file names | Accepted (not visible); rename files if wanted |
| 3 pre-existing lint errors (unused shadcn `command`, `textarea`, `tailwind.config.ts`) | Accepted, pre-existing |
| Brief deliverables not produced yet: MOTION.md and the screen recording | Open |
