import { useRef, useState } from "react";
import { useReveal } from "@/hooks/useReveal";
import { SectionHeading } from "@/components/SectionHeading";
import { ArrowUpRight, Smartphone, Globe, Brain, GraduationCap, Apple, Trophy, Server, LayoutDashboard, Leaf, Monitor, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TiltField } from "@/components/TiltField";

const categories = [
  { id: "all", label: "All", icon: null },
  { id: "mobile", label: "Mobile", icon: Smartphone },
  { id: "web", label: "Web", icon: Globe },
  { id: "ai", label: "AI", icon: Brain },
];

const projects = [
  {
    id: 1,
    title: "Tache-Lik (Android)",
    description:
      "Educational Android app with courses, quizzes, AI-assisted features, and real-time capabilities. Features student learning flows, teacher tooling, and admin operations.",
    category: "mobile",
    technologies: ["Kotlin", "Jetpack Compose", "Socket.IO", "Hilt"],
    achievements: ["AI quiz generation", "Real-time chat", "Multi-role support"],
    icon: GraduationCap,
    github: "https://github.com/nesrine77/TacheLik_androidApp",
    demo: "https://github.com/nesrine77/TacheLik_androidApp",
  },
  {
    id: 2,
    title: "Tache-Lik (iOS)",
    description:
      "A premium iOS learning experience built with SwiftUI, MVVM, and real-time capabilities. Delivers role-based learning for Students, Teachers, and Admins.",
    category: "mobile",
    technologies: ["SwiftUI", "MVVM", "Socket.IO", "Combine"],
    achievements: ["Role-based flows", "Real-time messaging", "Email verification"],
    icon: Apple,
    github: "https://github.com/nesrine77/TacheLik_iosApp",
    demo: "https://github.com/nesrine77/TacheLik_iosApp/tree/main/screenshots",
  },
  {
    id: 3,
    title: "STAR Challenge (Flutter)",
    description:
      "Modern mobile gamification app with challenges, performance tracking, and dynamic leaderboards. Built with Material 3 and robust routing.",
    category: "mobile",
    technologies: ["Flutter", "Material 3", "Provider", "go_router"],
    achievements: ["Real-time updates", "Gamification", "Leaderboard"],
    icon: Trophy,
    github: "https://github.com/nesrine77/starChallenge_frontend",
    demo: "https://github.com/nesrine77/starChallenge_frontend/tree/main/assets/demo",
  },
  {
    id: 4,
    title: "STAR Challenge (Backend)",
    description:
      "Modular Node.js/Express backend with REST APIs, real-time Socket.IO updates, leaderboard calculations, and analytics for admin dashboard.",
    category: "web",
    technologies: ["Node.js", "Express 5", "SQLite", "Socket.IO"],
    achievements: ["Real-time updates", "Leaderboard system", "Analytics"],
    icon: Server,
    github: "https://github.com/nesrine77/starChallenge_backend",
    demo: "https://github.com/nesrine77/starChallenge_backend",
  },
  {
    id: 5,
    title: "STAR Challenge (Dashboard)",
    description:
      "Modern admin dashboard for STAR Challenge platform. Features analytics, KPIs, charts, and comprehensive management tools with light/dark theme.",
    category: "web",
    technologies: ["React 19", "Material UI 7", "Recharts", "Formik"],
    achievements: ["Analytics dashboard", "Dark/light theme", "Real-time KPIs"],
    icon: LayoutDashboard,
    github: "https://github.com/nesrine77/starChallenge_dashboard",
    demo: "https://github.com/nesrine77/starChallenge_dashboard/tree/master/public/assets/demo",
  },
  {
    id: 6,
    title: "eco.net (Web)",
    description:
      "Sustainable resource management platform promoting responsible consumption. Features advanced UI with ecological theme and comprehensive environmental tools.",
    category: "web",
    technologies: ["Symfony 6.4", "MySQL", "Twig", "Bootstrap"],
    achievements: ["ML insights", "QR codes", "PDF reports"],
    icon: Leaf,
    github: "https://github.com/nesrine77/econet",
    demo: "https://github.com/nesrine77/econet/tree/main/assets/demo",
  },
  {
    id: 7,
    title: "eco.net (Desktop)",
    description:
      "Desktop companion with cutting-edge AI integration for environmental management. Features chatbot, face recognition, and voice capabilities.",
    category: "ai",
    technologies: ["JavaFX", "Python", "Google Gemini", "OpenCV"],
    achievements: ["AI chatbot", "Face recognition", "Voice recognition"],
    icon: Monitor,
    github: "https://github.com/nesrine77/econet-java",
    demo: "https://github.com/nesrine77/econet-java",
  },
  {
    id: 8,
    title: "HireUp",
    description:
      "AI-driven recruitment platform with intelligent matching and modern tech stack. Creates meaningful connections between talent and opportunity.",
    category: "ai",
    technologies: ["PHP 8", "Python", "TensorFlow", "TypeScript"],
    achievements: ["AI matching", "Computer vision", "ML algorithms"],
    icon: Briefcase,
    github: "https://github.com/nesrine77/HireUp",
    demo: "https://www.youtube.com/watch?v=RhInW6xJelM",
  },
];

// Flat fields, cycled so neighbouring projects never share a colour
const fields = [
  "bg-primary text-primary-foreground",
  "bg-foreground text-background",
  "bg-secondary text-secondary-foreground",
  "bg-accent text-accent-foreground",
];

export function Projects() {
  const root = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredProjects =
    activeCategory === "all" ? projects : projects.filter((p) => p.category === activeCategory);

  useReveal(root, [activeCategory]);

  return (
    <section ref={root} id="projects" className="section-padding">
      <div className="container mx-auto">
        <SectionHeading className="mb-8">Featured Projects</SectionHeading>

        <div data-reveal className="mb-16 flex flex-wrap gap-2 md:mb-24" role="group" aria-label="Filter projects">
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={activeCategory === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(cat.id)}
              aria-pressed={activeCategory === cat.id}
              className="gap-2"
            >
              {cat.icon && <cat.icon className="h-4 w-4" />}
              {cat.label}
            </Button>
          ))}
        </div>

        <div className="space-y-20 md:space-y-32">
          {filteredProjects.map((project, i) => (
            <article
              key={project.id}
              data-reveal
              className="group grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-x-12"
            >
              {/* Visual field: layered, pointer-reactive on desktop */}
              <TiltField
                className={`relative aspect-[4/3] overflow-hidden lg:col-span-6 ${fields[i % fields.length]} ${
                  i % 2 ? "lg:order-2 lg:col-start-7" : ""
                }`}
              >
                <div style={{ transform: "translateZ(70px)" }}>
                  <project.icon
                    className="h-24 w-24 stroke-[1] transition-transform duration-700 ease-out group-hover:scale-125 group-hover:-rotate-6 md:h-32 md:w-32"
                    aria-hidden="true"
                  />
                </div>
                <p
                  className="absolute bottom-5 left-8 right-8 text-sm font-medium opacity-90"
                  style={{ transform: "translateZ(14px)" }}
                >
                  {project.technologies.join(" · ")}
                </p>
              </TiltField>

              {/* Story */}
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}>
                <h3 className="text-display-md font-display transition-colors duration-300 group-hover:text-primary">
                  {project.title}
                </h3>
                <p className="mt-5 text-lg text-foreground">{project.description}</p>
                <ul className="mt-5 space-y-1 text-foreground">
                  {project.achievements.map((achievement) => (
                    <li key={achievement} className="flex items-center gap-3">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      {achievement}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-lg font-medium">
                  {[
                    { label: "Code", href: project.github },
                    { label: "Demo", href: project.demo },
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${link.label}: ${project.title}`}
                      className="group/link inline-flex items-center gap-1 underline decoration-primary decoration-2 underline-offset-8 transition-colors hover:text-primary"
                    >
                      {link.label}
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
