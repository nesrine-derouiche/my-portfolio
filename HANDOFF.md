# HANDOFF (in progress)

## Phase 3 components already built
- **Magnetic** (`src/components/ui/magnetic.tsx`, tests in `magnetic.test.tsx`): built during Contact. Pulls within ~80px, springs back, transform only, inert on touch and under reduced motion. Phase 3 can skip it and reuse it.
- **CopyEmailButton** (`src/components/ui/copy-email-button.tsx`, tested): clipboard copy with a polite live region and a mailto fallback.

Filled in as phases complete. Final version (libraries, Lighthouse before/after, screenshots) comes with Phase 4.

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
