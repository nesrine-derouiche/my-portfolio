# Project image audit (2026-12-03, branch feat/motion-enhancement)

The brief names `public/assets/projects/`. The images are actually in **`public/projects/<project>/`**, so that path is used. No file names were invented. Every path in `src/data/projects.ts` is checked against the disk by `Projects.test.tsx`.

WebP copies (cwebp, libwebp, BSD licence, a local tool, no npm dependency) are written by `scripts/optimize-project-images.sh` to `public/projects/<project>/opt/`. The page serves them through `<picture>`, with the original as the fallback.

## What exists and what is used

| Folder | Files (pixels) | Used | Where |
|---|---|---|---|
| fight-zone | home.jpg, dashboard.jpg, admin.jpg (800x500 each) | all 3 | Featured: home → dashboard → admin |
| farmy | pres.jpeg (2912x1610), preview.png (1242x2688) | both (**only 2 exist**) | Featured: presentation, then the phone screen held for the third step |
| anops | home.png, apps.png, finance.png (1440x900), banner.png | home, apps, finance | Featured: landing → application directory → Finance & Invoicing dashboard |
| tachelik | home.png, badges.png, quiz-ai.png (1206x2622) | home.png | More work preview (Tache-Lik) |
| econet | home.png (1875x999) | home.png | More work preview (eco.net) |
| hireup | home.png (1864x971), dashboard.png (1862x970) | home.png | More work preview (HireUp) |
| (none) | — | — | STAR Challenge has no folder, so its row has no preview |
| mallouka-motors | landing.png (2911x1617), dashboard.png (1920x1080) | none | Not on the site |
| tunisie-telecom-eshop | home.png (1440x3158), admin.png (1440x900) | none | Not on the site |
| steg-internship | a PDF report; screenshots/app (8 phone screens), back-office (14), front-office (8); plus macOS `._*` resource files | none | Not on the site (the internship is in Experience, which has no images) |

## Choices

- **AnOps banner.png left out:** it shows the same landing page inside a laptop mockup, so it would repeat home.png.
- **Farmy has fewer than three images.** The sequence still has three text steps; the phone screen stays on screen for the third. A third image would replace that hold with no code change: add it to `media` in `src/data/projects.ts`.
- **More work previews:** one image per project, the first screen of the app (home.png). Tache-Lik's badges and quiz screens are unused; the home screen is the one that names the app.
- **Alt text** describes only what each image shows: the screen and its visible content, not claims about the project.
- **Unused folders** (mallouka-motors, tunisie-telecom-eshop, steg-internship, the extra tachelik/hireup files and anops/banner.png) are left untracked and unchanged. Their projects are not on the site, and no text exists for them.
- **steg-internship** contains macOS `._*` resource files (4 KB each). Delete them before adding that folder to git.
- Certification images are untouched.

## Weight added to a page load

154.2 kB across 11 image requests at 360, 390, 1024 and 1440; 267.6 kB at 844x390, where the swipe rows ask for wider files. Images load only within one viewport of their block.
