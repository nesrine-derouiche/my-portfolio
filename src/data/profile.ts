/**
 * Profile facts shared by the hero phone and the page sections. Sources: the CV
 * (Nesrine-Derouiche-Resume.md, AUDIT.md §9) and the owner's project records (HANDOFF.md).
 */

import { featured } from "./projects";

/** CV header. */
export const LINKEDIN = "https://www.linkedin.com/in/nesrine-derouiche/";
export const GITHUB = "https://github.com/nesrine-derouiche";
export const EMAIL = "nesrine.derouiche15@gmail.com";
export const PHONE = { display: "+216 54 033 861", href: "tel:+21654033861" };
export const LOCATION = "Tunis, Tunisia";
export const AVAILABILITY = "Open to international relocation · Available January 2027";

/** Role line on the hero phone: the site's title plus the CV header's three areas. */
export const HEADLINE = "AI & Software Engineer | Full-Stack, Mobile & Applied AI";

/** Hero phone only: who the work was for (STEG, STAR Assurances, Fight Zone). The hero lede says who I am. */
export const SUMMARY = "I've built software for a national utility, an insurer and a boxing coach: internship management, sales challenges and event booking.";

/**
 * The phone's highlight chips (6 at most): the owner's five headline skills, plus AI
 * Integration from the CV (the Google Gemini API work in the STEG and Fight Zone entries).
 * Flutter and everything else is on the phone's Stack view and in the Skills section.
 */
export const HIGHLIGHTS = ["React", "Angular", "Swift", "Kotlin", "Python", "AI Integration"] as const;

/** The Stack view's pinned strip (owner, 2026-12-06): the headline's five skills and Flutter. */
export const STACK_PINNED = ["React", "Angular", "Swift", "Kotlin", "Python", "Flutter"] as const;

export type SkillCluster = { title: string; skills: string[] };
export type SkillGroup = {
  id: string;
  title: string;
  intro: string;
  /** Every skill in the group, in order (the phone's Stack view lists these) */
  skills: string[];
  /** Sub-headings for a group too varied for one list; together they hold exactly `skills` */
  clusters?: SkillCluster[];
};

/** Added by the owner (2026-12-25), in place of the CV's "AI & Software Engineering" group. */
const aiClusters: SkillCluster[] = [
  { title: "Core Disciplines", skills: ["Machine Learning", "Deep Learning", "Generative AI"] },
  {
    title: "Neural Network Architectures",
    skills: [
      "Artificial Neural Networks (ANN)",
      "Convolutional Neural Networks (CNN)",
      "Recurrent Neural Networks (RNN)",
      "Long Short-Term Memory (LSTM)",
      "Gated Recurrent Units (GRU)",
    ],
  },
  { title: "Applications & Specializations", skills: ["Computer Vision", "AI for Mobile Systems"] },
];

/**
 * CV "Skills", verbatim (first four groups); then AI & Machine Learning, from the owner.
 * No proficiency levels: the CV gives none.
 * `intro` says where the skills were used (Skills section only); each one is backed by a project on the page.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: "languages",
    title: "Programming Languages",
    intro: "I choose the language to suit the job: TypeScript for the web, Dart for Flutter, Python for AI services.",
    skills: ["JavaScript", "TypeScript", "Python", "Dart", "Java", "PHP", "C/C++"],
  },
  {
    id: "frontend-backend",
    title: "Frontend & Backend",
    intro: "I build web interfaces and the REST APIs behind them, so I can follow a feature through the whole stack.",
    skills: ["Angular", "React.js", "Next.js", "Node.js", "Express.js", "Spring Boot", "FastAPI", "REST APIs"],
  },
  {
    id: "mobile",
    title: "Mobile Development",
    intro: "I develop cross-platform apps with Flutter, and native ones with Jetpack Compose on Android and SwiftUI on iOS.",
    skills: ["Flutter", "Kotlin", "Swift", "Jetpack Compose", "SwiftUI"],
  },
  {
    id: "databases-security",
    title: "Databases & Security",
    intro: "I work with relational data and control who can reach it, through token-based authentication and role checks.",
    skills: ["PostgreSQL", "MySQL", "SQLite", "JWT Authentication", "Role-Based Access Control (RBAC)"],
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    intro: "I've studied these at ESPRIT and in NVIDIA workshops, and applied machine learning to candidate matching in HireUp.",
    skills: aiClusters.flatMap((c) => c.skills),
    clusters: aiClusters,
  },
];

/** The featured projects (Fight Zone, Farmy, AnOps), worded exactly as the Projects section shows them. */
export const WORK = featured.map(({ id, name, kind, dates, media }) => ({ id, name, kind: kind ?? "", dates: dates ?? "", image: media[0] }));
