# Portfolio Transformation Roadmap

Statuses: `NOT STARTED` · `IN PROGRESS` · `COMPLETED` · `BLOCKED`
Last updated: 2026-11-10

## Batch 1 — Project Audit & Foundation — COMPLETED

### Objectives
Inspect architecture, record baseline, define direction and animation architecture.

### Audit findings
- **Stack:** Vite 5 + React 18 + TypeScript, Tailwind 3.4 + shadcn/ui (Radix), react-router (single route `/` + NotFound), next-themes-style custom `ThemeProvider` (light default, dark supported), Vercel deploy (`vercel.json`), vitest (1 placeholder test).
- **Structure:** `src/pages/Index.tsx` composes `Navigation` + sections: `Hero, About, Skills, Experience, Projects, Certifications, Contact` + `Footer` (all in `src/components/sections/`, ~1,000 lines total). Content is hard-coded in each section (arrays at top of file).
- **GSAP:** `gsap@^3.15.1` is already in `package.json` but is **not used anywhere** in `src/`. (GSAP 3.13+ is fully free incl. ScrollTrigger, ScrollSmoother, SplitText — no Club license needed.) No three.js / R3F installed.
- **Brand:** primary coral `#d95448` (HSL 5 65% 57%), blush background `#f2e4e4`. Fonts: Inter + Playfair Display (Google Fonts). Logo `public/assets/nesrine-logo.png`, profile photo `nesrine-profile.png`, 5 certificate images, 2 demo screenshots.
- **Real content that MUST be preserved:** hero bio/tagline (Software & Mobile Engineering student; Swift, Kotlin, Flutter, Node.js), social links (LinkedIn nesrine-derouiche, GitHub nesrine77, Facebook, Instagram), email `nesrine.derouiche15@gmail.com`, 6 skill categories, 2 internships (STAR ASSURANCES, Tunisie Telecom), projects (Tache-Lik Android/iOS, STAR Challenge Flutter/Backend/Dashboard, …; each with github + demo links), 7 certifications/awards.

### Design / technical weaknesses
- Hero: generic profile circle with gradient ring + blurred blobs + `animate-pulse-glow`; bouncing arrow.
- All sections use the same pattern: centered title + small bar + grid of translucent cards (`backdrop-blur`, icon-in-tinted-square). No hierarchy variety, no scroll narrative.
- Animation: only CSS `animate-fade-up` on hero; nothing scroll-driven; no reduced-motion handling; `scroll-behavior: smooth` + `scrollIntoView` for nav.
- Gradients on project cards (`from-blue-500 to-purple-600` etc.) clash with brand palette.
- Nav: plain bar with blur; mobile menu is a max-height accordion; no active-section state.
- Contact has links only (no form) — keep functional links; a mailto-composed form is acceptable.
- Baseline lint: 3 errors (shadcn `textarea` empty interface, `tailwind.config.ts` require, 1 more) + 8 warnings — all pre-existing, outside scope.

### Baseline (2026-11-10)
- `npm run build`: OK, 1.08s. JS 374 kB (118 kB gz), CSS 68 kB (12 kB gz).
- `npm test`: 1/1 pass (placeholder).
- `npm run lint`: 3 errors / 8 warnings, pre-existing.
- Visual / responsive / FPS baseline: **to capture in Batch 7/8** with browser tooling (screenshots at 1440 / 768 / 390).

### Visual direction ("Studio Coral" — editorial, art-directed)
- **Idea:** Nesrine builds mobile apps (Swift/Kotlin/Flutter). The device is her material. The 3D motif is a **single phone object** (CSS 3D first, Three.js only if justified) that carries her real app screenshots as she scrolls; project section becomes "screens in the hand".
- **Palette (from brand):** ground blush `#f2e4e4` (light) / warm near-black (dark); ink `#241a1a`; accent coral `#d95448`. Flat fields, one deep-coral full-bleed section as a chapter change. No gradients, no glass, no glow.
- **Type:** one expressive display serif at very large scale (replace Playfair with a more distinctive face, e.g. Fraunces or Instrument Serif) + Inter for text. Headlines ≤ 2 lines. Sentence case, no tiny tracked caps.
- **Layout:** 12-col grid, tight equal outer margins, big type running to edges, each section a different composition (editorial about with sticky heading, skills as typographic index wall, projects as pinned/horizontal showcase, experience as editorial timeline, contact as giant email type).
- **Motion:** one coordinated GSAP system (see architecture below).

### Animation architecture (target for Batch 3)
- `src/lib/gsap.ts` — registers `ScrollTrigger`, `ScrollSmoother`/Lenis decision, `SplitText`; single place for defaults (`ease`, durations).
- `src/hooks/useGsapContext.ts` — wraps `gsap.context()` + `gsap.matchMedia()` with cleanup on unmount.
- `src/hooks/usePrefersReducedMotion.ts`; all timelines gated through `matchMedia("(prefers-reduced-motion: no-preference)")`.
- Reusable reveals: `revealLines`, `revealMask`, `stagger-in`, `parallax`, `magnetic` utilities in `src/lib/motion/`.
- Smooth scroll: evaluate GSAP `ScrollSmoother` (needs wrapper/content structure and conflicts with fixed nav + `scrollIntoView`) vs lightweight alternative; decision recorded in Batch 3. Desktop-only; native scroll on touch.
- Breakpoints via `matchMedia`: `(min-width: 1024px)` full cinematic (pins, horizontal, cursor, 3D tilt); `(max-width: 1023px)` simplified reveals only, no pins.
- Content must stay visible if JS fails: initial hidden states set by GSAP (`gsap.set`/`from`), not CSS.

### Verification
- Audit based on reading all source; build/lint/test run. 

### Next recommended action
Start Batch 2.

---

## Batch 2 — Visual Identity & Design System — COMPLETED
- [x] Fonts: Fraunces (display, opsz variable) + Inter 400/500/600 via Google Fonts link in `index.html`; Playfair removed; `tailwind.config.ts` `font-display` -> Fraunces
- [x] Fluid display scale utilities `.text-display-xl/lg/md` in `src/index.css`; section spacing enlarged (`.section-padding`)
- [x] `.text-gradient` now flat accent colour; `.hover-lift` transform-only (no shadow); reduced-motion override for legacy CSS animations
- [x] `SectionHeading` primitive (`src/components/SectionHeading.tsx`) adopted by About, Skills, Experience, Projects, Certifications, Contact (centered title + bar removed)
- [ ] Deferred: dark-theme token tuning and Button variants -> done alongside section rebuilds in Batch 5 (brand `--primary`/`--background` values unchanged)
- Files modified: index.html, tailwind.config.ts, src/index.css, src/components/SectionHeading.tsx (new), sections About/Skills/Experience/Projects/Certifications/Contact
- Known issues: Hero still has gradient ring + blobs + `animate-pulse-glow` (replaced in Batch 4); section cards still use `backdrop-blur`/icon tiles (replaced in Batch 5); headings left-aligned over centered content until Batch 5. Not yet visually checked in a browser.
- Verification: `npm run build` OK (JS 373 kB); `npm test` pass; lint unchanged.
- Next: Batch 3.

## Batch 3 — GSAP Animation Infrastructure — COMPLETED
- [x] `src/lib/gsap.ts`: registers ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText (all free in gsap 3.15); defaults; `MEDIA` conditions (desktop/mobile/motion/reduce); `refreshOnLoad()` (fonts + load)
- [x] `src/hooks/useGsap.ts`: gsap.matchMedia + context scoped to a ref, auto-revert on unmount; setup receives `{desktop, mobile, motion, reduce}`
- [x] `src/lib/motion/index.ts`: `revealLines` (SplitText masked lines), `revealStagger`, `parallax`, `magnetic`
- [x] Smooth scroll: `src/components/SmoothScroll.tsx` — ScrollSmoother only on desktop fine-pointer + no reduced-motion; touch/reduced-motion keep native scroll. Fixed nav stays outside wrapper (`Index.tsx`).
- [x] `src/lib/scroll.ts` `scrollToTarget()` routes nav/hero anchor clicks through the smoother (or gsap ScrollTo / instant for reduced motion); CSS `scroll-behavior: smooth` removed
- [x] First consumer: `SectionHeading` uses `revealLines` (only when motion allowed; text visible otherwise). Display-lg line-height 1.1 so mask doesn't clip descenders.
- Files modified: src/lib/gsap.ts, src/lib/scroll.ts, src/lib/motion/index.ts, src/hooks/useGsap.ts, src/components/SmoothScroll.tsx (new); Index.tsx, Navigation.tsx, Hero.tsx, SectionHeading.tsx, index.css
- Known issues: JS bundle grew to >500 kB (gsap plugins) — code-split/measure in Batch 8. ScrollSmoother mobile path untested on real touch. Heading reveal verified at 1440 only.
- Verification: `npm run build` OK; no console errors in browser at 1440; nav click -> #projects lands exactly at section top; no horizontal overflow; SplitText masked lines created; lint unchanged (3 errors, pre-existing); test pass.
- Next: Batch 4.

## Batch 4 — Cinematic Hero & Navigation — COMPLETED
- [x] Hero rebuilt (`sections/Hero.tsx`): 2-line `text-display-xl` name with masked line reveal; coral field panel (right 42% on desktop, stacked below on mobile) holding the phone; all original copy, CTAs, socials, email preserved ("Hello, I'm" line dropped)
- [x] `components/PhoneObject.tsx`: CSS-3D phone (stacked thickness slabs, front face with real profile photo/name/role/stack, two floating chips at translateZ for depth)
- [x] Entry: coral loader w/ logo wipes up (~1.3s, portalled to `body` because fixed elements inside ScrollSmoother content break), then name/tagline/CTAs/panel/phone assemble. Reduced motion: loader removed, no animation.
- [x] Motion: phone turns on scroll (scrub, all devices); desktop-only pointer tilt + depth parallax on chips + magnetic CTAs
- [x] Navigation rewritten: flat bar (no blur/shadow), active-section underline + `aria-current` via ScrollTrigger, magnetic links (desktop), full-screen coral mobile menu with clip-path + masked line stagger, scroll lock (incl. ScrollSmoother pause), Escape closes, `inert` when closed, logo turns white when open
- Files modified: sections/Hero.tsx, Navigation.tsx, PhoneObject.tsx (new), index.css (display-xl scale)
- Known issues: Pane throttling made intro look slow during testing (real timing ~1.3s, unmeasured on real device); no tablet-width pass yet; phone screen content is HTML (the only real screenshots are landscape portfolio images); hero 3D pointer effects untested on real mouse; active underline checked only via aria-current state.
- Verification: build OK; lint = 3 pre-existing errors; tests pass; browser at 1440 (hero composition OK, no console errors) and 375 (stack layout OK, no overflow, menu opens/closes, link scrolls to #projects, scroll lock released).
- Next: Batch 5.

## Batch 5 — Main Portfolio Sections — COMPLETED
- [x] `src/hooks/useReveal.ts`: `[data-reveal]` (single) and `[data-reveal-group]` (staggered children) entrances, motion-gated, re-runnable via deps
- [x] About: large statement + two-column body, focus areas as an editorial hover list (icon tiles/cards removed)
- [x] Skills: typographic index (category left, skills as large type right, hover lift/colour); cards/pills removed
- [x] Projects: zig-zag showcase, flat colour fields (gradients removed, `color` data dropped), real `<a>` Code/Demo links (same URLs), filters kept with `aria-pressed`, all technologies shown
- [x] Experience: editorial two-column layout (timeline line/dots/cards removed), all content kept
- [x] Certifications: featured award band + image tile grid; images lazy; click opens dialog (caption no longer on a gradient); LinkedIn cert stays an external link
- [x] Contact: full-bleed coral chapter, giant mailto link, links list, same copy + "Let's Connect"; fixed dark ink for contrast in both themes. No form added (none existed; mailto links are the contact path)
- [x] Footer: ink band, name at display scale, socials/email/copyright kept; hairline/heart removed; scroll-to-top button portalled to body (was mispositioned inside the smooth-scroll content)
- [x] Frame fix: container padding 1rem/2rem(md) and max 1800px; `.section-padding` no longer adds horizontal padding (hero/nav/sections now share the same margins); `grid-cols-1` base on grids (fixed 26px mobile overflow caused by min-content)
- Files modified: all `src/components/sections/*`, Navigation.tsx, tailwind.config.ts, index.css, hooks/useReveal.ts (new)
- Known issues: dark theme not visually reviewed; tablet (768/1024) not reviewed; Certifications dialog still has shadcn's built-in close button plus ours (pre-existing pattern); project visuals are flat icon fields because no project screenshots exist in the repo (demo links point to GitHub screenshot folders); footer name does not span full width; Experience/About `useReveal` untested with reduced motion in browser.
- Verification: tsc clean; build OK; tests pass; lint = 3 pre-existing errors; browser at 1440 (every section viewed, nav active state works) and 390 (no overflow, contact legible).
- Next: Batch 6.

## Batch 6 — Advanced 3D & Interactive Experiences — COMPLETED
- [x] Decision: **CSS 3D + GSAP, no Three.js/R3F** (no dependency added; hero phone + project fields are simple planes/layers where WebGL would add ~500 kB for no storytelling gain). Pinned/horizontal scroll sections deliberately not added: content is list-like and mobile-first; scroll-scrubbed phone turn in the hero is the one pinned-feel moment.
- [x] `components/TiltField.tsx`: pointer-reactive 3D plane (desktop + motion only) with `translateZ` layers; used for every project visual field in Projects
- [x] `components/CustomCursor.tsx`: trailing ring (portalled to body, desktop fine-pointer + motion only, never on touch/reduced motion), native cursor kept, ring scales over links/buttons/tilt fields
- [x] Hero (Batch 4) already provides the interactive 3D phone with pointer tilt, depth chips, scroll turn
- Files modified: TiltField.tsx (new), CustomCursor.tsx (new), sections/Projects.tsx, pages/Index.tsx
- Known issues: effects judged via synthetic pointer events (tilt matrix + ring scale confirmed) not a physical mouse; tilt amplitude/feel and cursor ring size need a human pass; no real project screenshots to show in 3D fields.
- Verification: tsc clean, build OK, tests pass, lint = 3 pre-existing errors; browser 1440: tilt matrix3d applied on pointermove, ring visible and scaled 1.9x over field, no console errors.
- Next: Batch 7.

## Batch 7 — Responsive Optimization — COMPLETED
- [x] Measured horizontal overflow at 320, 390, 768, 1024, 1440: none (document scrollWidth == viewport at every width)
- [x] Fixed: two grids (Contact lower block, Projects article) lacked a base `grid-cols-1`, causing a 64px overflow at 320 (content min-width); all section grids now have it (audited)
- [x] Fixed: hero floating chips overlapped phone-screen content below xl; now `hidden xl:block`
- [x] Tablet 768: hero stacks (type above phone panel), nav inline links fit (right edge 680/768); 1024: side-by-side hero, no overlap after chip fix
- [x] Headline line counts: h1 = 2 lines at all widths; section h2 = 1-2 lines at 320/768
- [x] Dark theme reviewed at 1440 (hero not re-checked, projects + contact OK; contact keeps fixed dark ink on coral)
- [x] Animation adaptation (already by matchMedia): tilt/cursor/magnetic/pointer parallax desktop-only; ScrollSmoother desktop-only; mobile keeps reveals + scroll-scrubbed phone turn; no pinned sections
- Files modified: Contact.tsx, Projects.tsx, PhoneObject.tsx
- Known issues: touch-target audit incomplete (probe at 320 flagged only the Contact email link at 28px tall; hero/footer social icons are 44px; nav theme/menu buttons are shadcn icon size 40px); not tested on physical devices; landscape phone not checked; hero not re-viewed in dark mode.
- Verification: tsc clean; build OK; tests pass; lint = 3 pre-existing errors.
- Next: Batch 8.

## Batch 8 — Performance, Accessibility & QA — COMPLETED
- [x] Bundle: GSAP + plugins split into `gsap` chunk via `vite.config.ts` manualChunks (app chunk 377 kB / 121 kB gz; gsap 140 kB / 55 kB gz, separately cacheable). Total JS unchanged (~517 kB) - splitting helps caching, not first-load; lazy-loading below-fold sections not done.
- [x] Reduced motion (Playwright emulation): loader removed, no ScrollSmoother (wrapper static), no cursor ring, 0 hidden elements, hero/headings fully visible
- [x] Motion enabled, scrolling the full 14,100px page: 334 frames, avg 9.2 ms, p95 9.6 ms (headless desktop Chromium, ~100+ Hz), one 152 ms hitch (likely first image decode); 0 console errors
- [x] Console: 0 errors; 2 pre-existing React Router v7 future-flag warnings
- [x] Keyboard: global `:focus-visible` outline (2px ring colour); Tab reaches nav links; mobile menu `inert` when closed (no focus leak)
- [x] Links: all 13 GitHub project/demo URLs + YouTube demo return HTTP 200. LinkedIn/Facebook/Instagram/LinkedIn-Learning URLs not machine-checkable (bot blocking) - unchanged from original
- [x] Touch target: footer email link padded to 44px
- [x] Existing tests: 1/1 pass; production build OK
- Known issues / not done: 3 pre-existing lint errors (shadcn `textarea` empty interface, `tailwind.config.ts` `require`, one more) deliberately untouched; no Lighthouse run; FPS measured headless on desktop only (not on a phone); focus-scroll with ScrollSmoother active not verified (tabbing to an off-screen link may not scroll the smoothed content); screen-reader pass not done; real-device and landscape testing not done; project visuals are icon fields (no screenshots available).
- Next: human review on real devices; supply project screenshots to replace icon fields.

---
## Dependencies log
- `gsap` already installed (3.15.1) — no change in Batch 1.
