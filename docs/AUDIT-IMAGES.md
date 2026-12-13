# Project image audit (2026-12-03, updated 2026-12-04, branch feat/motion-enhancement)

The brief names `public/assets/projects/`. The images are actually in **`public/projects/<project>/`**, so that path is used. No file names were invented. Every path in `src/data/projects.ts` is checked against the disk by `Projects.test.tsx`.

WebP copies (cwebp, libwebp, BSD licence, a local tool, no npm dependency) are written by `scripts/optimize-project-images.sh` to `public/projects/<project>/opt/`. The page serves them through `<picture>`, with the original as the fallback.

## What exists and what is used

| Folder | Files (pixels) | Used | Where |
|---|---|---|---|
| fight-zone (replaced 2026-12-04) | home.png (3005x1696), dashboard.png (3009x1701), ai-quotes.png (3010x1703) | all 3 | Featured: public home → member area with the notifications prompt → AI daily motivational message, one per stage line |
| farmy | pres.jpeg (2912x1610), preview.png (1242x2688), dashboard-login.png (3010x1585, added 2026-12-04) | all 3 | Featured: presentation → phone screen → admin sign-in, one per step |
| anops | home.png, apps.png, finance.png (1440x900), banner.png | home, apps, finance | Featured: landing → application directory → Finance & Invoicing dashboard |
| tachelik | home.png, badges.png, quiz-ai.png (1206x2622) | home.png | More work preview (Tache-Lik) |
| econet | home.png (1875x999) | home.png | More work preview (eco.net) |
| hireup | home.png (1864x971), dashboard.png (1862x970) | home.png | More work preview (HireUp) |
| star-internship (added 2026-12-04) | app-acceuil.png, app-about.png, app-login.png, app-profile.png (480x1080); dashboard.png (2739x1451); backoffice-login-light.png (2623x1417), backoffice-login-dark.png (2529x1416) | app-acceuil.png | More work preview (STAR Challenge) |
| mallouka-motors | landing.png (2911x1617), dashboard.png (1920x1080) | none | Not on the site |
| tunisie-telecom-eshop | home.png (1440x3158), admin.png (1440x900) | admin.png | More work preview (Tunisie Telecom E-Shop) |
| steg-internship | a PDF report; screenshots/app (8 phone screens, 1206x2622), back-office (14), front-office (8); plus macOS `._*` resource files | screenshots/app/home-screen.png | More work preview (STEG Internship) |

## Choices

- **AnOps banner.png left out:** it shows the same landing page inside a laptop mockup, so it would repeat home.png.
- **Farmy:** the owner added `dashboard-login.png` (2026-12-04), so each of its three steps now has its own image. The earlier hold-the-last-image fallback is removed from the code.
- **More work previews:** one image per project. For the site's original rows it is the app's first screen (home.png); Tache-Lik's badges and quiz screens are unused, because the home screen is the one that names the app. The new rows are covered below.
- **Alt text** describes only what each image shows: the screen and its visible content, not claims about the project.
- **STAR Challenge (`star-internship/`):** every file is a real PNG, and both `app-acceuil.png` and `dashboard.png` show the title "STAR Challenge", so the folder is the right project. The mobile app's home screen (`app-acceuil.png`) is used: the app is the row's first link, and it is the screen the project centres on. The back-office captures are sign-in pages, and `dashboard.png` is mostly empty space at preview size.
- **STEG:** `screenshots/app/home-screen.png`, the interns' mobile app home screen. Every web capture (front office and back office) includes the macOS menu bar and Dock with personal apps, so none of those is used as is.
- **Tunisie Telecom E-Shop:** `admin.png`, the admin dashboard. The storefront `home.png` is a pale full-page capture (1440x3158) that reads poorly at preview size.
- **Unused:** mallouka-motors (not requested), the other star-internship, steg-internship and tunisie-telecom-eshop files, the extra tachelik and hireup files, and anops/banner.png. They are left untracked and unchanged.
- **File permissions:** `farmy/dashboard-login.png` is mode 600 (owner-only), as are three unused `star-internship` files. The page serves its WebP copies, so this matters only for browsers without WebP or if a host serves files under another user. Left untouched, because the originals stay as supplied.
- **steg-internship** contains macOS `._*` resource files (4 KB each). Delete them before adding that folder to git.
- Certification images are untouched.

## Fight Zone captures (2026-12-04)

The owner replaced the three Fight Zone images (`home.jpg`, `dashboard.jpg`, `admin.jpg`, 800x500, deleted) with full-resolution captures of fight-zone.app. Each capture includes the browser's address bar and extensions, so the WebP copies crop off the top 94 px (`makecrop` in `scripts/optimize-project-images.sh`); the originals are unchanged. The old member-area image showed another person's name; the new ones show only the owner's own account ("nesrine"). The PNG fallbacks are mode 600 and 0.5–1.8 MB, but a page load uses only the WebP copies: 116,986 bytes for all six (720 and 1440 wide). The crop is about 1.87:1; since 2026-12-04 the 16:10 frame covers it (`object-fit: cover`), trimming a little at the sides.

## Bytes added on 2026-12-04 (new WebP files)

75,704 bytes (about 74 kB) across 8 files: farmy dashboard-login 720/1440 (4,238 + 11,328); star-internship app-acceuil 160/320 (6,620 + 16,006); steg-internship home-screen 160/320 (5,074 + 13,664); tunisie-telecom-eshop admin 360/720 (4,866 + 13,908). A page load fetches only the width it needs, once the image is within one viewport.

## Weight added to a page load (2026-12-03)

154.2 kB across 11 image requests at 360, 390, 1024 and 1440; 267.6 kB at 844x390, where the swipe rows ask for wider files. Images load only within one viewport of their block.

## Featured frames filled (2026-12-04)

At the owner's request every featured image now fills its 16:10 frame (`object-fit: cover` in `src/index.css`) instead of sitting letterboxed. Wide captures lose a little at the sides. A tall image is cropped around a focus point: `Shot.focus` in `src/data/projects.ts`, applied as `object-position`. Only Farmy's `preview.png` (1242x2688) sets one, `50% 66%`, so the frame shows the phone's "Welcome to Farmy!" screen. Since that crop is magnified, it gained a 1240-wide WebP (`opt/preview-1240.webp`, 61,562 bytes), and all featured images are now requested at the frame width (`(min-width: 1024px) 50vw, 86vw`).
