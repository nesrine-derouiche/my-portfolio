/**
 * Projects section content. Text sources:
 *  - Featured: the CV "Projects" entries, verbatim (AUDIT.md §9, row 4). AnOps has no CV entry,
 *    no README and no mention on the site, so it shows only its name and its screens
 *    (open question for the owner, see HANDOFF.md).
 *  - More work: the site's existing text (repo READMEs, AUDIT.md §9, row 8), unchanged.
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
  {
    id: "fight-zone",
    name: "Fight Zone",
    kind: "Sports Management & Coaching Platform",
    dates: "Jul 2026 – Aug 2026",
    description:
      "Developed a sports management platform to centralize coach–member communication, events, and news, with real-time notifications and AI-generated daily motivational content.",
    stages: [
      "Coach–member communication, events and news in one place",
      "Real-time notifications",
      "AI-generated daily motivational content",
    ],
    stack: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Google Gemini API"],
    media: [
      shot("fight-zone", "home.jpg", 800, 500, [800],
        "Fight Zone home page: the headline “Boxing, kickboxing & fitness.” beside a silhouette of an athlete over a barbell, with a card for the next event."),
      shot("fight-zone", "dashboard.jpg", 800, 500, [800],
        "Fight Zone member area: a welcome banner, a payment-due notice, the member’s next event, and tiles for messages, notifications, events and achievements."),
      shot("fight-zone", "admin.jpg", 800, 500, [800],
        "Fight Zone coach console overview: confirmed income and unpaid totals, counts for members, registrations and events, and the next event."),
    ],
  },
  {
    id: "farmy",
    name: "Farmy",
    kind: "Full-Stack AgriTech Platform",
    dates: "Feb 2026 – Jun 2026",
    description:
      "Developed an AI-powered classification system to evaluate and rank organic products using quality, reliability, and customer reviews, helping prioritize offerings from highly rated farmers.",
    stages: [
      "AI-powered classification of organic products",
      "Ranked by quality, reliability and customer reviews",
      "Prioritizing offerings from highly rated farmers",
    ],
    stack: ["Flutter", "Node.js", "MySQL", "Socket.IO", "Firebase", "Stripe", "Hedera"],
    media: [
      shot("farmy", "pres.jpeg", 2912, 1610, [720, 1440],
        "Farmy Net landing page in pale green: the title “Farmy Net”, a line about empowering agriculture, Get Started and Watch Demo buttons."),
      shot("farmy", "preview.png", 1242, 2688, [400, 800],
        "Farmy Net mobile app promotion: a phone showing the “Welcome to Farmy!” onboarding screen under the line “Simple meets efficient”."),
      shot("farmy", "dashboard-login.png", 3010, 1585, [720, 1440],
        "Farmy admin sign-in on a dark green background: the Farmy logo, the title “Admin Portal”, email and password fields, and an Access Dashboard button."),
    ],
  },
  {
    id: "anops",
    name: "AnOps",
    // Source: the AnOps README (github.com/nesrine-derouiche/AnOps). Not in the CV.
    kind: "Multi-Tenant Business Platform",
    dates: "Academic year 2026/2027",
    description:
      "Team project: a multi-tenant, AI-native business platform for small and mid-sized companies, where HR & Payroll, Finance, Inventory, Purchasing, Manufacturing and Marketing share one workspace and every change the AI assistant proposes is confirmed by a person. Her domains: Marketing & Branding, Subscriptions and Project Documentation.",
    stages: [
      "Public portal: one platform for every operation",
      "Application directory: one workspace, shared records",
      "Finance: cash flow, receivables, income vs expenses",
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "MongoDB", "Auth.js", "Tailwind CSS 4", "Stripe", "Vitest"],
    media: [
      shot("anops", "home.png", 1440, 900, [720, 1440],
        "AnOps landing page: the headline “One platform. Every operation.” with Try it free and Sign in buttons."),
      shot("anops", "apps.png", 1440, 900, [720, 1440],
        "AnOps application directory: the heading “Every operation has its app.” beside a grid of app icons, with category filters below."),
      shot("anops", "finance.png", 1440, 900, [720, 1440],
        "AnOps Finance & Invoicing dashboard: cash flow and receivables cards above a bar chart of income against expenses for six months."),
    ],
  },
];

export type WorkLink = { label: string; href: string };
export type WorkItem = {
  name: string;
  /** Short type line: the opening words of the site's description */
  type: string;
  /** Only where the site states one */
  year?: string;
  description: string;
  credit: string;
  stack: string[];
  links: WorkLink[];
  /** Main image from the owner's folder; rows without one get no preview */
  preview?: Shot;
};

const GH = "https://github.com/nesrine-derouiche";

export const secondary: WorkItem[] = [
  {
    name: "Tache-Lik",
    type: "Learning app",
    description:
      "Learning app for students, teachers and admins, with courses, quizzes, AI-assisted features and real-time capabilities, as native Android and iOS clients.",
    credit: "Team project · listed as Developer in the Android README",
    stack: ["Kotlin", "Jetpack Compose", "Hilt", "Socket.IO", "SwiftUI", "MVVM"],
    links: [
      { label: "Android", href: `${GH}/TacheLik_androidApp` },
      { label: "iOS", href: `${GH}/TacheLik_iosApp` },
    ],
    preview: shot("tachelik", "home.png", 1206, 2622, [160, 320],
      "Tache-Lik student home screen on a phone: shortcuts for messages, courses, quizzes and badges, quick stats, and an AI reel generator field."),
  },
  {
    name: "STAR Challenge",
    type: "Gamified challenge platform",
    description:
      "Gamified challenge platform: a Flutter mobile app with leaderboards, a Node.js/Express backend with REST APIs and real-time Socket.IO updates, and a React admin dashboard with analytics.",
    credit: "Team project · listed among the authors in the backend README",
    stack: ["Flutter", "Material 3", "Node.js", "Express 5", "SQLite", "Socket.IO", "React 19", "Material UI"],
    links: [
      { label: "Mobile app", href: `${GH}/starChallenge_frontend` },
      { label: "Backend", href: `${GH}/starChallenge_backend` },
      { label: "Dashboard", href: `${GH}/starChallenge_dashboard` },
    ],
  },
  {
    name: "eco.net",
    type: "Sustainable resource management platform",
    year: "2024–2025",
    description:
      "Sustainable resource management platform promoting responsible consumption, with a Symfony web app and a JavaFX desktop companion featuring an AI chatbot, face recognition and voice features.",
    credit: "ESPRIT team project (2024–2025) · her module: Forums Management",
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
    type: "AI-driven recruitment platform",
    description: "AI-driven recruitment platform with intelligent matching between talent and opportunities.",
    credit: "Be.net team project · her focus: AI/ML engineering",
    stack: ["PHP 8", "Python", "TensorFlow", "MySQL"],
    links: [{ label: "Repository", href: `${GH}/HireUp` }],
    preview: shot("hireup", "home.png", 1864, 971, [360, 720],
      "HireUp home page: “We are hiring people like you.” above two illustrated people reaching toward each other."),
  },
];
