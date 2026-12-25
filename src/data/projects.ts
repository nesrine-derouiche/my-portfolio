/**
 * Projects section content. Text sources:
 *  - Written in the owner's own voice ("I"; never "her"), rewritten on 2026-12-04 and 2026-12-25
 *    at the owner's request from the same facts: the CV (Fight Zone, Farmy), the AnOps README and
 *    the owner's list of her parts, the repo READMEs, the STEG report and the CV. Dates: the owner
 *    (2026-12-04). Every claim's source: HANDOFF.md.
 * Images: the owner's files in public/projects/<project>/; WebP copies in ./opt are made by
 * scripts/optimize-project-images.sh. Choices are listed in AUDIT-IMAGES.md.
 */

export type Shot = {
  /** Original file (fallback) */
  src: string;
  /** WebP derivatives, narrowest first */
  webp: { src: string; w: number }[];
  /** Intrinsic size of the original, for width/height (no layout shift) */
  width: number;
  height: number;
  /** Describes what is visible in the image */
  alt: string;
  /** Where a featured frame crops around (CSS object-position); centre when absent */
  focus?: string;
};

const shot = (project: string, file: string, width: number, height: number, widths: number[], alt: string): Shot => {
  const base = file.replace(/\.[^.]+$/, "");
  return {
    src: `/projects/${project}/${file}`,
    webp: widths.map((w) => ({ src: `/projects/${project}/opt/${base}-${w}.webp`, w })),
    width,
    height,
    alt,
  };
};

export const srcSet = (s: Shot) => s.webp.map((v) => `${v.src} ${v.w}w`).join(", ");

export type FeaturedProject = {
  id: string;
  name: string;
  kind?: string;
  dates?: string;
  description?: string;
  /** Lines highlighted in turn while the block is pinned; one per scroll step */
  stages: string[];
  stack?: string[];
  media: Shot[];
};

export const featured: FeaturedProject[] = [
  // Order set by the owner (2026-12-04): AnOps, Fight Zone, Farmy.
  {
    id: "anops",
    name: "AnOps",
    // Sources: the AnOps README, and the owner (2026-12-04) for the parts she built. Not in the CV. Claims: HANDOFF.md.
    kind: "Multi-Tenant Business Platform",
    dates: "Oct 2026 – Nov 2026",
    description:
      "A multi-tenant, AI-native platform that gives smaller companies one workspace for HR, finance, stock, production and marketing, in place of disconnected tools. On the team, I owned Marketing & Branding, Subscriptions and Project Documentation. I built AI email templates tailored to each company, AI logo generation, a Telegram integration and Facebook publishing with AI-written posts. My modules also connect to the AI Command Center, the platform's assistant for everyday tasks.",
    stages: [
      "Public portal, where a company discovers the platform",
      "Application directory, built on shared records",
      "Finance app, from cash flow to receivables",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "MongoDB", "Tailwind CSS 4", "Stripe", "Meta Graph API", "Telegram Bot API"],
    media: [
      shot("anops", "home.png", 1440, 900, [720, 1440],
        "AnOps landing page: the headline “One platform. Every operation.” with Try it free and Sign in buttons."),
      shot("anops", "apps.png", 1440, 900, [720, 1440],
        "AnOps application directory: the heading “Every operation has its app.” beside a grid of app icons, with category filters below."),
      shot("anops", "finance.png", 1440, 900, [720, 1440],
        "AnOps Finance & Invoicing dashboard: cash flow and receivables cards above a bar chart of income against expenses for six months."),
    ],
  },
  {
    id: "fight-zone",
    name: "Fight Zone",
    // Freelance project for a client, built alongside the STEG internship (owner, 2026-12-04). Two developers;
    // her areas are the ones the fight-zone README lists for her.
    kind: "Sports Management & Coaching Platform",
    dates: "Jul 2026 – Aug 2026",
    description:
      "Freelance client project, co-developed for a boxing coach to bring events, news and coach–member communication into one place. I focused on the frontend, the event calendar and the automated emails, and built the daily message Google Gemini writes for each member.",
    stages: [
      "Public home page and events",
      "Member area with coach chat",
      "Daily message from Google Gemini",
    ],
    stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Google Gemini API"],
    // The owner's captures (2026-12-04). Width and height are the served WebP crop (browser bar removed).
    media: [
      shot("fight-zone", "home.png", 3005, 1602, [720, 1440],
        "Fight Zone home page: the headline “Boxing, kickboxing & fitness.” beside the silhouette of an athlete over a barbell, with See upcoming events and Create a free account buttons."),
      shot("fight-zone", "dashboard.png", 3009, 1607, [720, 1440],
        "Fight Zone member area: a “Let’s go, Nesrine” welcome card with events attended, shortcuts to events and coach chat, and a prompt to turn on notifications for coach messages, payments and event updates."),
      shot("fight-zone", "ai-quotes.png", 3010, 1609, [720, 1440],
        "Fight Zone daily corner talk: a motivational message addressed to Nesrine in large type, above today’s round, “Push hard and protect your partner”."),
    ],
  },
  {
    id: "farmy",
    name: "Farmy",
    kind: "Full-Stack AgriTech Platform",
    dates: "Feb 2026 – Jun 2026",
    description:
      "An AgriTech platform, built as a team, that connects farmers, investors and buyers. I worked on the frontend and developed the AI-powered classification system, which ranks organic products by quality, reliability and customer reviews so that highly rated farmers come first.",
    stages: [
      "Landing page, introducing the platform",
      "Flutter mobile app, starting with a guided welcome",
      "Admin portal, with its own secured sign-in",
    ],
    stack: ["Flutter", "Node.js", "MySQL", "Socket.IO", "Firebase", "Stripe", "Hedera"],
    media: [
      shot("farmy", "pres.jpeg", 2912, 1610, [720, 1440],
        "Farmy Net landing page in pale green: the title “Farmy Net”, a line about empowering agriculture, Get Started and Watch Demo buttons."),
      // A tall promo graphic: the 16:10 frame keeps the phone's onboarding screen
      { ...shot("farmy", "preview.png", 1242, 2688, [400, 800, 1240],
        "Farmy Net mobile app: a phone showing the “Welcome to Farmy!” onboarding screen, with an illustration of two farmers and a Continue button."),
        focus: "50% 66%" },
      shot("farmy", "dashboard-login.png", 3010, 1585, [720, 1440],
        "Farmy admin sign-in on a dark green background: the Farmy logo, the title “Admin Portal”, email and password fields, and an Access Dashboard button."),
    ],
  },
];

export type WorkLink = { label: string; href: string };
export type WorkItem = {
  name: string;
  /** Short type line under the name */
  type: string;
  /** Owner-confirmed period, in the site's month format */
  dates: string;
  description: string;
  credit: string;
  stack: string[];
  links: WorkLink[];
  /** Main image from the owner's folder; rows without one get no preview */
  preview?: Shot;
};

const GH = "https://github.com/nesrine-derouiche";

export const secondary: WorkItem[] = [
  // Newest first, by the owner's dates (2026-12-04).
  {
    // Source: the internship report (description, stack), the CV (title, Gemini API), the owner (dates).
    name: "STEG Internship",
    dates: "Jul 2026 – Aug 2026",
    type: "Internship management platform with AI verification",
    description: 
      "A platform that follows an internship at STEG from application to final evaluation. Candidates apply through a public portal, staff manage each file in a back office, and interns track their tasks and meetings in a mobile app. I contributed to the platform during my internship, including the AI service that checks submitted documents.",
    credit: "Full-Stack & AI Engineering Intern · STEG",
    stack: ["Angular", "Flutter", "Node.js", "Express 5", "PostgreSQL", "Python", "FastAPI", "Google Gemini API"],
    links: [{ label: "Repository", href: `${GH}/intern26` }],
    preview: shot("steg-internship", "screenshots/app/home-screen.png", 1206, 2622, [160, 320],
      "STEG internship mobile app home screen in dark mode: a greeting card for the intern, cards for the internship and the project with progress bars, and a bottom tab bar with Accueil, Agenda, Tâches, Notifications and Profil."),
  },
  {
    name: "Tâche-Lik",
    dates: "Oct 2025 – Dec 2025",
    type: "Native learning apps for Android and iOS",
    description: 
      "A learning platform where students follow courses and take quizzes, teachers manage their content, and administrators handle accounts. As a mobile developer on the team, I worked on the native clients, in Jetpack Compose and SwiftUI. They include AI-generated quizzes, and chat over Socket.IO.",
    credit: "Mobile Developer · Team project",
    stack: ["Kotlin", "Jetpack Compose", "Hilt", "Socket.IO", "SwiftUI", "MVVM"],
    links: [
      { label: "Android", href: `${GH}/TacheLik_androidApp` },
      { label: "iOS", href: `${GH}/TacheLik_iosApp` },
    ],
    preview: shot("tachelik", "home.png", 1206, 2622, [160, 320],
      "Tâche-Lik student home screen on a phone: shortcuts for messages, courses, quizzes and badges, quick stats, and an AI reel generator field."),
  },
  {
    // Internship at STAR Assurances (owner, 2026-12-04); title from the CV.
    name: "STAR Challenge",
    dates: "Jul 2025 – Aug 2025",
    type: "Gamified sales challenge platform",
    description: 
      "An application that turns sales performance into challenges, with stars, rewards and a leaderboard. I worked across its three codebases: the Flutter app, the Node.js/Express API that sends live updates through Socket.IO, and the React dashboard where administrators follow the results.",
    credit: "Full-Stack Development Intern · STAR Assurances",
    stack: ["Flutter", "Material 3", "Node.js", "Express 5", "SQLite", "Socket.IO", "React 19", "Material UI"],
    links: [
      { label: "Mobile app", href: `${GH}/starChallenge_frontend` },
      { label: "Backend", href: `${GH}/starChallenge_backend` },
      { label: "Dashboard", href: `${GH}/starChallenge_dashboard` },
    ],
    preview: shot("star-internship", "app-acceuil.png", 480, 1080, [160, 320],
      "STAR Challenge mobile app home screen in green: a greeting for the signed-in administrator, tiles for active challenges, stars, success rate and this week, shortcuts to the challenges and the leaderboard, and a list of active challenges."),
  },
  {
    name: "eco.net",
    dates: "Feb 2025 – Jun 2025",
    type: "Web and desktop platform for sustainable living",
    description: 
      "A platform that encourages responsible consumption through challenges, events and a community forum. I was responsible for forum management in both the Symfony web app and its JavaFX desktop companion, which share one MySQL database. The team's desktop app also includes an AI chatbot, face recognition and voice features.",
    credit: "Forums Management module · ESPRIT team project",
    stack: ["Symfony 6.4", "Twig", "MySQL", "Bootstrap", "JavaFX", "Python", "Google Gemini", "OpenCV"],
    links: [
      { label: "Web", href: `${GH}/econet` },
      { label: "Desktop", href: `${GH}/econet-java` },
    ],
    preview: shot("econet", "home.png", 1875, 999, [360, 720],
      "eco.net home page: the banner “Empower your green future” over an illustration of people and plants, with Join Challenges and Learn More buttons."),
  },
  {
    name: "HireUp",
    dates: "Feb 2024 – Jun 2024",
    type: "Recruitment platform with AI matching",
    description: "A recruitment platform that helps candidates and employers find the right match. I handled the AI side of the project: matching candidates with job offers using models trained in TensorFlow, along with the chatbot and voice recognition.",
    credit: "AI/ML Engineer · Be.net team project",
    stack: ["PHP 8", "Python", "TensorFlow", "MySQL"],
    links: [{ label: "Repository", href: `${GH}/HireUp` }],
    preview: shot("hireup", "home.png", 1864, 971, [360, 720],
      "HireUp home page: “We are hiring people like you.” above two illustrated people reaching toward each other."),
  },
  {
    // Source: the project README (description, stack), the CV (title), the owner (date, stack).
    name: "Tunisie Telecom E-Shop",
    dates: "Jul 2023",
    type: "Full-stack online store",
    description: 
      "An online store for a telecom operator. Customers browse the catalog, check out and track their orders, while administrators manage products, stock and sales from a dashboard. I co-developed it during my 2023 internship, and it has since been rebuilt on React 19, Vite 8 and Express 5. It is a demonstration project with simulated payments.",
    credit: "Software Development Intern · Tunisie Telecom",
    stack: ["React 19", "Vite 8", "React Router", "Tailwind CSS 4", "Node.js", "Express 5", "SQLite", "JWT"],
    links: [{ label: "Repository", href: `${GH}/tunisie-telecom-eshop` }],
    preview: shot("tunisie-telecom-eshop", "admin.png", 1440, 900, [360, 720],
      "Tunisie Telecom e-shop admin dashboard: totals for products, orders, customers and revenue, a bar chart of revenue over the last 7 days, orders by status, recent orders and low-stock items."),
  },
];
