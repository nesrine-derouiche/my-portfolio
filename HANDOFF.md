# HANDOFF (in progress)

## Phase 3: interaction components (src/components/ui, each with tests)

| Component | File | Used on the page | Notes |
|---|---|---|---|
| Magnetic | `magnetic.tsx` | Contact copy-email button | ~80px reach, elastic return; fine pointer + motion only |
| CopyEmailButton | `copy-email-button.tsx` | Contact | Polite live region; mailto fallback, never claims a failed copy |
| TiltCard | `tilt-card.tsx` | Featured project panels | ≤8°, sheen; replaces the old TiltField (removed); sets no cursor state (the dot + ring cursor was later replaced by the pen trail) |
| TextReveal | `text-reveal.tsx` | Every section heading (via SectionHeading) | Splits an aria-hidden copy only; sr-only full string |
| TextScramble | `text-scramble.tsx` | Hero "AI & Software Engineer" | Once per view, after the intro; sr-only final text; no layout shift |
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

## Hero demo-cursor assembly (2026-12-02)

What it does
- On desktop and tablet with a mouse or trackpad (`(min-width: 768px) and (hover: hover) and (pointer: fine)`), once per page load, after the intro hands off: the hero pieces start a little out of place, 40–120 px with at most 2° of rotation. Up to four demo cursors arrive on curves from outside the hero, "grab" each piece (cursor scales to 0.9, the piece lifts 4 px with a `--grab-shadow` drop shadow), drag it home with about 1.25% overshoot (`back.out(0.6)`), let go and fade out. Order: badge, name lines, identity line, paragraph, buttons, social row, phone, then the two floating tags. 10 pieces at 1440: 4 cursors, 0.4 s gaps, 5.1 s in total; the identity-line scramble runs once at the end.
- **The cursors are simulated.** There is no realtime connection, backend, database or analytics. They are a scripted GSAP timeline and their labels are roles ("Designer", "Engineer", "Reviewer"), not people.
- Code: `src/lib/hero-assembly.ts` (plan, timeline, cursor layer, skip/pause/resize), wired in `src/components/sections/Hero.tsx`. Cursor layer: one fixed `div.hero-cursors`, `aria-hidden`, `pointer-events: none`, z-index 60 (below the header), removed when the sequence ends. Colours come from `--trail` / `--background`, so a theme switch recolours them live.
- Positions are measured from live bounding boxes in one read pass before any write, and the measurements stay right inside ScrollSmoother. The two floating tags sit inside the phone, so their hold point follows the phone's own transform. Every piece is only transformed (no layout change) and returns to `transform: none` (the floats keep their `translateZ`), so the final layout is the same as with the sequence off.
- Nothing is hidden from screen readers at any point, and the text order never changes. The name lines are now two block spans with a space between them, so the h1's accessible name is "Nesrine Derouiche" (it used to read "NesrineDerouiche").

Skipping, pausing, resizing
- Any click, key, wheel or touch jumps straight to the final layout. Pressing a button or link holds the sequence still and skips on release, so the click still lands. Skipping the intro skips the assembly too.
- **Off-screen decision:** the sequence pauses when the hero leaves the viewport. If it comes back within 2 s it resumes; after longer than that it snaps to the final layout (`OFFSCREEN_SNAP_MS`). A hidden tab pauses and then resumes.
- Resize or orientation change: if the layout changed (offset sizes and positions of the pieces), snap to final; otherwise re-measure and carry on. A font swap re-measures.
- The pen trail never draws for demo cursors: they send no pointer events. Pointer tilt and parallax start once the hero has settled.

Mobile, touch and reduced motion
- Below 768 px or with no fine pointer: no cursors. The pieces fade in and rise 12 px, 0.7 s each with 100 ms stagger, finishing in about 1.2 s; the panel fades in as before. The text is painted under the intro curtain first, so LCP is unaffected.
- `prefers-reduced-motion: reduce`: final layout immediately, no displacement, fade or scramble.

**To turn it off:** set `HERO_ASSEMBLY_ENABLED = false` in `src/lib/hero-assembly.ts`. Desktop then uses the same fade-up as mobile.

Measured (production build, headless Chromium 1440x900, 120 Hz)
- Frames during load, intro and assembly: light 722 frames, average 8.33 ms, p95 9.8 ms, worst 10.4 ms; dark 718 frames, average 8.36 ms, p95 10.1 ms, worst 17 ms. No frame over 20 ms. The only long task is page start (70–83 ms at t≈25 ms, the same as the Phase 4 baseline of 73 ms).
- Placement, frame by frame through the first 6 s of the recordings: 0 frames with a piece in the wrong place (zero tolerance, about 505 held frames per theme). Cursor layer present from about 0.1 s to 5.1 s.
- Final layout against the build before this work (`4b31e3c`): maximum box difference 0 px at 360, 390, 768 (touch and mouse), 844x390 and 1440.
- Lighthouse mobile: 98 / 99 performance (two runs), 100 accessibility, best practices and SEO; FCP 1.2 s, LCP 1.2 s (the hero paragraph), CLS 0, TBT 80–130 ms. Desktop: 100 across, LCP 0.2 s, CLS 0.002.
- axe-core (WCAG 2.1 AA) on the hero mid-assembly and after: 0 violations, light and dark. Cursor labels: 5.08:1 (light), 14.24:1 (dark).
- Bundle: app JS 78.55 → 81.81 kB gzipped (+3.3 kB). No new dependency.
- Recordings and stills (not committed): `qa/hero-recordings/`.

Commits: `7d13b6f` desktop sequence, `32e86b5` mobile/touch fade-up, `6bc0dc7` skip/pause/resize, `236ddca` reduced-motion and accessibility tests, `5d21095` cursors stay on the floating tags while the phone still moves (found by the frame check).

Future real presence (not built)
Real multiplayer cursors would need: a realtime backend (WebSocket or a hosted presence service), a consent and privacy notice before any pointer position is sent, throttled updates (about 10–20 per second, interpolated on arrival), anonymous labels only (no names or IP-derived data), and a check that the chosen service's free tier covers the expected traffic.

## Open questions for the owner

- **`twitter:site` handle:** `@nesrine_derouiche` was in `index.html` with no source (not in the CV, LinkedIn not readable, no link on GitHub). It was removed in `9956e86`. Restore it if you confirm the account is hers.
- **LinkedIn text:** the profile only shows a sign-in wall to logged-out visitors, so nothing from it is used. Paste anything you want included.
- **Fight Zone / Farmy screenshots:** no public repo, demo or images exist. Both panels are coral PLACEHOLDERS (`MediaPlaceholder` in `src/components/sections/Projects.tsx`); swap in real images with descriptive alt text.
- **Fight Zone / Farmy role:** the CV states no role for either project, so none is shown. Provide one if it should appear.
- **Fight Zone / Farmy links:** add a repo or demo URL if one becomes public.
- **CV PDF:** not linked from the hero until a file is supplied.
- **Award issuer:** "2nd Place - Best Video Game Design" still shows the site's issuer "Competition 2023". There's no certificate image, so the competition name can't be checked. Please name it or supply the certificate (AUDIT.md C6).
- **Generative AI certificate:** "Career Essentials in Generative AI" (Microsoft & LinkedIn, 2024) has no image in the repo. The site text and its LinkedIn Learning link are kept unverified.
- **Canonical domain:** Dev Tunnels URL vs `nesrine-derouiche.is-a.dev`.
- **Pen trail, echo layer:** the brief describes a faint offset second line, but I could not see one in the reference recording at full resolution. It is implemented at low strength; set `--trail-echo-alpha: 0` in tokens.css to remove it.
- **Hero assembly, replay:** it plays once per page load, so it plays again after a reload. Should it be once per session instead (like the intro)?
- **Hero assembly, labels:** keep the role labels (Designer / Engineer / Reviewer) or show bare cursors?
- **Hero assembly, Firefox:** check 17 in `qa/firefox-check.mjs` and item 17 in QA-FIREFOX.md; not run from here.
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
- **Wrong "CDIO" certificate titles:** now "Attestation de participation · Bal des Projets, 10ème édition" (ESPRIT, 28 Jul 2023) and "… 11ème édition" (ESPRIT, 12 Jun 2024), taken from the certificate images. CDIO is only a partner logo on them.

- **Back-to-top over cards (mobile):** fixed in `Back-to-top: clear project cards on mobile`. It now shows only past the hero while scrolling up or at the footer.
- **Nav jump overshoot / skipped keyboard content:** fixed in the Navigation and Reveal commits.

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
