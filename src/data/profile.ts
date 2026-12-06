/**
 * Profile facts shared by the hero phone and the page sections. Sources: the CV
 * (Nesrine-Derouiche-Resume.md, AUDIT.md §9) and one owner-supplied headline.
 */

import { featured } from "./projects";

/** CV header. */
export const LINKEDIN = "https://www.linkedin.com/in/nesrine-derouiche/";
export const GITHUB = "https://github.com/nesrine-derouiche";
export const EMAIL = "nesrine.derouiche15@gmail.com";
export const PHONE = { display: "+216 54 033 861", href: "tel:+21654033861" };
export const LOCATION = "Tunis, Tunisia";
export const AVAILABILITY = "Open to international relocation · Available January 2027";

/**
 * Supplied by the owner, read by her from her LinkedIn header (LinkedIn itself could not be read).
 * Used only on the hero phone's top bar.
 */
export const HEADLINE = "AI & Mobile Developer | React, Angular, Swift, Kotlin & Python";

/** Same sentence as the hero lede (CV Summary). */
export const SUMMARY = "Final-year Computer Engineering student building full-stack web and mobile applications with AI-powered features.";

/**
 * The phone's highlight chips (6 at most): the five skills named in the owner's headline, plus AI
 * Integration from the CV's Skills (the Google Gemini API work in the STEG and Fight Zone entries).
 * Flutter and everything else is on the phone's Stack view and in the Skills section.
 */
export const HIGHLIGHTS = ["React", "Angular", "Swift", "Kotlin", "Python", "AI Integration"] as const;

/**
 * The Stack view's pinned strip, as listed by the owner (2026-12-06): the headline's five skills, Flutter,
 * and the Gemini API (named in the CV's STEG and Fight Zone entries, not as a Skills chip).
 */
export const STACK_PINNED = ["React", "Angular", "Swift", "Kotlin", "Python", "Flutter", "Gemini API"] as const;

/** CV "Skills", verbatim: group names, skill names and order. No proficiency levels: the CV gives none. */
export const skillGroups = [
  { id: "languages", title: "Programming Languages", skills: ["JavaScript", "TypeScript", "Python", "Dart", "Java", "PHP", "C/C++"] },
  {
    id: "frontend-backend",
    title: "Frontend & Backend",
    skills: ["Angular", "React.js", "Next.js", "Node.js", "Express.js", "Spring Boot", "FastAPI", "REST APIs"],
  },
  { id: "mobile", title: "Mobile Development", skills: ["Flutter", "Kotlin", "Swift", "Jetpack Compose", "SwiftUI"] },
  {
    id: "databases-security",
    title: "Databases & Security",
    skills: ["PostgreSQL", "MySQL", "SQLite", "JWT Authentication", "Role-Based Access Control (RBAC)"],
  },
  { id: "ai-se", title: "AI & Software Engineering", skills: ["AI Integration", "MVC/MVVM", "WebSocket", "Git"] },
];

/** The featured projects (Fight Zone, Farmy, AnOps), worded exactly as the Projects section shows them. */
export const WORK = featured.map(({ id, name, kind, dates, media }) => ({ id, name, kind: kind ?? "", dates: dates ?? "", image: media[0] }));
