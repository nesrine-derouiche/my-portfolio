# AUDIT — Starting state (Phase 0)

Date: 2026-12-01 · Branch: `feat/motion-enhancement` (from `main` @ `0a59b26`)
Method: read every file in `src/`, ran build/Lighthouse on the production build. The Dev Tunnels URL needs a GitHub sign-in and was not opened; it serves this repo's Vite dev server (port 8080 in `vite.config.ts`), so the source below is assumed to be what the tunnel shows. **Please confirm.**

## 1. Stack

| Item | Value |
|---|---|
| Framework | React 18.3 + TypeScript 5.8, single route (`/`) via react-router 6 |
| Build | Vite 5.4 (SWC), Tailwind 3.4 + shadcn/ui (Radix), deploy target Vercel |
| Animation | **GSAP 3.15.1 already in use**: ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText (all free since 3.13). No Lenis, no Motion, no Three.js |
| Tests | vitest, 1 placeholder test |
| Bundle | app JS 377 kB (121 kB gz) + gsap chunk 140 kB (55 kB gz), CSS 69 kB (12 kB gz) |

A previous "Studio Coral" redesign (8 batches, documented in `PORTFOLIO_TRANSFORMATION_ROADMAP.md`) is already committed. **That redesign is the current theme to preserve.**

## 2. Sections, in order

`Navigation` (fixed, outside smooth wrapper) → `Hero` → `About` → `Skills` → `Experience` → `Projects` → `Certifications` → `Contact` → `Footer`.
There is **no Education section and no Languages section**. Certifications is a section the brief doesn't mention.

## 3. Design tokens (now in `src/styles/tokens.css`)

- **Colour:** primary coral `#d95448` (`5 65% 57%`), blush ground `#f2e4e4` (`0 33% 92%`), ink `0 10% 15%`, section-alt `0 25% 95%`, plus a dark theme (warm near-black `0 5% 10%`). Flat surfaces: no gradients, no glass, no shadows.
- **Type:** Fraunces (display, opsz 9–144, 300/400/500) + Inter (400/500/600), Google Fonts with `display=swap`. Fluid display scale `--text-display-xl/lg/md` (clamp).
- **Radius:** `--radius` 0.75rem (lg), md/sm derived; pills on social icons.
- **Spacing:** container gutter 1rem / 2rem (md+), max 1800px; section padding 6rem / 10rem (md+).
- **Breakpoints:** Tailwind defaults (640/768/1024/1280), container 2xl = 1800. Motion splits at 1024 + fine pointer (`MEDIA` in `src/lib/gsap.ts`).
- **Motion (added from the brief):** `--dur-micro/base/reveal/hero`, `--ease-out-expo`, `--ease-in-out-quint`, `--ease-spring-soft`, `--stagger`; zeroed under reduced motion. The current GSAP defaults are `power3.out`, 0.9s.

Colour values were moved verbatim out of `src/index.css`. Build verified identical output for light and dark variables.

## 4. Existing motion and interaction

| Where | What | Reduced motion |
|---|---|---|
| `SmoothScroll.tsx` | ScrollSmoother (smooth 1.1), desktop fine-pointer only | off |
| `Hero.tsx` | Coral loader with logo (~1.3s, **every visit, not skippable**), masked name lines, staggered CTAs, CSS-3D phone turns on scroll, pointer tilt, magnetic CTAs | loader removed, static |
| `Navigation.tsx` | Active-section underline + `aria-current`, magnetic links, full-screen coral mobile menu (clip-path, Escape, `inert`, scroll lock) | yes |
| `SectionHeading.tsx` | SplitText masked line reveal on every h2 | off |
| `useReveal.ts` | `[data-reveal]` / `[data-reveal-group]` rise + fade | off |
| `TiltField.tsx` | 3D pointer tilt on project visuals | off |
| `CustomCursor.tsx` | Single trailing ring, scales over interactive elements; native cursor kept | off |

Missing compared with the brief: scroll progress bar, nav hide-on-scroll and blur-after-40px, cursor dot and states (text/media/drag/hidden), availability badge, scroll-linked About text, timeline line, pinned project sequence, marquee, text scramble, copy-email button, focus trap in the mobile menu (it uses `inert` + Escape but doesn't trap Tab or return focus).

## 5. Content vs. CV — the biggest gap

The site content **predates the CV** and conflicts with it in several places:

| Area | Live site | CV |
|---|---|---|
| Identity | "Software & Mobile Engineering Student, Full-Stack Developer" | "AI & Software Engineer" / Final-year Computer Engineering student |
| Experience | STAR (Jun–**Aug** 2025, "Corporate Immersion Internship"), Tunisie Telecom (Jun–Jul 2023). **No STEG.** Bullets differ (React dashboard, SQLite…) | STEG (Jul–Aug 2026), STAR (Jun–**Jul** 2025), Tunisie Telecom (Jul 2023) |
| Projects | 8: Tache-Lik Android/iOS, STAR Challenge ×3, eco.net ×2, HireUp (all with working GitHub links under `nesrine77`) | **Fight Zone, Farmy** (not on the site; no links in CV) |
| Skills | 6 categories incl. Docker, MongoDB, Firebase, Flask, Figma, Bootstrap… | 5 categories, different list (Angular, Next.js, FastAPI, Jetpack Compose, SwiftUI, JWT, RBAC, MVC/MVVM…) |
| Education / Languages | absent | ESPRIT 2022–present + coursework; EN B2, FR B2, AR native |
| Certifications | 7 items with images | not in CV |
| Availability | absent | 6-month PFE internship from Jan 2027, open to relocation |
| Contact | email, LinkedIn, GitHub **nesrine77**, Facebook, Instagram; no phone | email, phone, LinkedIn, GitHub **nesrine-derouiche** |
| Meta | `index.html` description says "Software & Mobile Engineering Student…"; favicon hot-linked from a gpt-engineer bucket | — |

Both `github.com/nesrine77` and `github.com/nesrine-derouiche` return 200.

## 6. Known issues

**Accessibility**
- Contrast fails AA (Lighthouse): white on coral = **3.9:1** (primary buttons, small tech pills on coral at 3.68:1); coral text on blush = **3.15:1** (`text-primary` spans in Hero/About). Coral is fine for large display type (≥ 3:1) but not for body-size text.
- Mobile menu: no Tab focus trap, focus not returned to the toggle on close.
- Under ScrollSmoother, tabbing to an off-screen element may not scroll it into view (flagged in the previous roadmap, unverified).
- Loader is `aria-hidden` but blocks input for ~1.3s and plays on every load.

**Performance**
- Mobile LCP 3.3s (target < 2.5s): LCP element is the hero tagline, delayed by the intro timeline + webfont load. FCP 2.1s.
- All sections ship in one chunk; no lazy-loading of below-fold sections.

**Other**
- `robots.txt` invalid (30 errors; it's probably the SPA fallback serving HTML).
- 3 lint errors (pre-existing, shadcn/tailwind config).
- No real project screenshots in the repo; project visuals are icon tiles.
- Several unused shadcn/ui components and the `float`/`pulse-glow` keyframes are dead code (left alone).

## 7. Lighthouse baseline (production build, `vite preview`, headless Chrome, Lighthouse 12)

| | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Desktop | 95 | 96 | 100 | 92 | 1.2 s | 0 | 0 ms |
| Mobile | 89 | 96 | 100 | 92 | 3.3 s | 0 | 80 ms |

## 8. Conflicts with the brief (resolved 2026-12-01)

Owner decision: rebuild content from CV → LinkedIn (public only) → GitHub `nesrine-derouiche` → current site extras (secondary). Defaults below accepted as proposed.

1. **Content source:** the brief says CV only; the site has 8 projects + 7 certifications the CV lacks, and lacks Fight Zone/Farmy, STEG, Education and Languages. *(Asked first.)*
2. **Smooth scrolling:** the brief recommends Lenis; the site already uses GSAP ScrollSmoother, which shares GSAP's ticker natively. Recommendation: **keep ScrollSmoother** (no extra dependency, same result), and add touch/reduced-motion handling as today.
3. **Section order:** the brief lists Experience before Skills and adds Education + Languages; the site has Skills before Experience. Recommendation: Hero → About → Experience → Projects → Skills → Education → Languages → (Certifications?) → Contact.
4. **Contrast vs theme:** keep `#d95448` for fills and large type, add a darker coral token for small text (a strict extension, not a new palette).
5. **Custom cursor:** the brief hides the native cursor; the previous pass kept it on purpose. Recommendation: hide it only while the custom cursor is active (fine pointer, motion allowed), per brief §7.3.

## 9. Content-source map

Source key: **CV** = `Nesrine-Derouiche-Resume.md` · **GH** = github.com/nesrine-derouiche (checked 2026-12-01) · **SITE** = current site code · **CERT** = certificate image in `public/assets/certifications/` · **LI** = LinkedIn.

**LinkedIn:** only shows a sign-in wall to logged-out visitors (`/authwall`). **Nothing is used from it.** Owner to paste the text if any LinkedIn-only content is wanted.

### Section order and sources

| # | Section | Content | Source | Flags |
|---|---|---|---|---|
| 1 | Hero | Name; "AI & Software Engineer"; one-line value statement condensed from the CV summary; CTAs "View work" (→ Projects) and "Contact"; availability badge "Open to international relocation · Available January 2027"; LinkedIn, GitHub, email | CV header + summary | Availability is public on the CV, so it's shown. **No CV-PDF button** until a PDF is supplied. Facebook/Instagram removed from the hero (not in CV) |
| 2 | About | CV summary rewritten for flow, same facts: Computer & Mobile Systems; full-stack web + mobile; AI-powered features; REST APIs, relational DBs, auth, real-time, workflow automation; 6-month PFE from Jan 2027 | CV summary | The site's "UI/UX Design", "Scalable Architectures", "adaptability/teamwork" lines are dropped (not in CV) |
| 3 | Experience | **STEG**, Full-Stack & AI Engineering Intern, Jul–Aug 2026, Tunis · **STAR Assurances**, Full-Stack Development Intern (Corporate Immersion), Jun–Jul 2025, La Goulette · **Tunisie Telecom**, Software Development Intern (HR), Jul 2023, El Ghazala Technopark, Ariana. Bullets + stack chips verbatim from CV | CV; STEG backed by GH `intern26` (Angular, Node/Express 5, PostgreSQL, JWT, RBAC) | See conflicts C1–C3. GH `intern26` doesn't mention Gemini/FastAPI/Flutter; those rest on the CV only |
| 4 | Projects (featured) | **Fight Zone** (Jul–Aug 2026): sports management platform, coach–member communication, events, news, real-time notifications, AI daily motivational content; Next.js, React, TS, Tailwind, Supabase, PostgreSQL, Gemini · **Farmy** (Feb–Jun 2026): AgriTech platform, AI classification ranking organic products by quality, reliability, reviews; Flutter, Node.js, MySQL, Socket.IO, Firebase, Stripe, Hedera | CV | **No public repo or demo for either**, so no links. No screenshots yet: visuals will be typographic/stack-based until the owner provides images |
| 5 | Skills | 5 CV groups exactly: Languages · Frontend & Backend · Mobile · Databases & Security · AI & Software Engineering | CV | Site-only skills (Docker, MongoDB, Firebase-as-skill, Flask, Figma, Bootstrap, HTML/CSS, Postman) dropped. Marquee uses the same CV list |
| 6 | Education | ESPRIT, Engineering Degree in Computer Science, Sep 2022–Present, Ariana; coursework list | CV | New section |
| 7 | Languages | English B2 (Professional Working), French B2 (Professional Working), Arabic Native | CV | New section |
| 8 | More work (secondary) | Tache-Lik Android, Tache-Lik iOS, STAR Challenge (Flutter / Backend / Dashboard), eco.net (Web / Desktop), HireUp: descriptions + stacks kept as on site; compact list, no tilt fields, smaller type than Fight Zone/Farmy | SITE; repos verified on GH | Links rewritten `nesrine77` → `nesrine-derouiche` (C4). All 8 repos are **forks of team repos** (e.g. parent `fekikarim/HireUp`), so they're team projects; I'll add no wording about her role beyond what's already on the site |
| 9 | Certifications (secondary) | The 7 items on the site, titles corrected from the certificate images (C5) | SITE + CERT | Expiry: none of these normally expire (Cisco NetAcad "Essentials" course certificates, LinkedIn Learning certificate, participation attestations, competition award). **Nothing flagged as expired.** "2nd Place – Best Video Game Design" has issuer "Competition 2023", which is vague (C6) |
| 10 | Contact | Email `nesrine.derouiche15@gmail.com` (copy + mailto), phone `+216 54 033 861` (`tel:`), LinkedIn, GitHub `nesrine-derouiche`, availability line | CV | Facebook/Instagram removed from Contact (C7) |
| — | Footer | Name, year, back-to-top | — | |
| — | `<head>` meta | Title/description/OG updated to "AI & Software Engineer" + CV summary | CV | Favicon hot-linked from a third-party bucket; will point to local `/assets/nesrine-logo.png` |

### Conflicts (CV wins; none changes what the portfolio says about her beyond the identity change you already approved)

- **C1 STAR dates:** site Jun–**Aug** 2025 vs CV Jun–**Jul** 2025 → CV. Site bullets (React/Material UI dashboard, SQLite) aren't in the CV for this role; they stay under the STAR Challenge entry in "More work".
- **C2 STAR title:** site "Corporate Immersion Internship" vs CV "Full-Stack Development Intern | Corporate Immersion" → CV.
- **C3 Tunisie Telecom:** site Jun–Jul 2023, Tunis vs CV Jul 2023, El Ghazala Technopark, Ariana → CV.
- **C4 GitHub handle:** `nesrine77` was renamed to `nesrine-derouiche` (old URLs 301 to the new account; the API shows 0 repos on `nesrine77`) → `nesrine-derouiche` everywhere.
- **C5 Certificate titles:** site says "Certificate of bal CDIO 2023/2024, issuer CDIO Initiative". The images say **"Attestation de participation, Bal des Projets, 10th edition (28 Jul 2023) / 11th edition (12 Jun 2024)", issued by ESPRIT** (CDIO is only a partner logo) → corrected to the certificate wording.
- **C6 Award issuer:** "2nd Place – Best Video Game Design", issuer "Competition 2023", no image → kept as on the site; the owner should name the competition.
- **C7 Facebook/Instagram:** on the site, not in the CV → dropped (the owner can ask to restore them in the footer).
- **C8 Specialisation:** GH profile README says "Mobile and Embedded Systems (SIM)"; CV says "Computer and Mobile Systems" → CV.
