import { projects } from "@/data/projects";

export type AppCategory = "project" | "folder" | "utility";

export interface HomeScreenApp {
  id: string;
  name: string;
  category: AppCategory;
  /** Squircle icon image (projects) or utility artwork */
  iconSrc?: string;
  /** CSS gradient for generated utility icons */
  iconGradient?: string;
  /** Short label under icon */
  subtitle?: string;
  /** Tie to projects.ts index */
  projectIndex?: number;
  externalUrl?: string;
}

function projectId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const projectApps: HomeScreenApp[] = projects.map((project, index) => ({
  id: projectId(project.title),
  name: project.title,
  category: "project" as const,
  iconSrc: project.image,
  projectIndex: index,
}));

export const utilityApps: HomeScreenApp[] = [
  {
    id: "showcase",
    name: "Showcase",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)",
    subtitle: "Motion demos",
  },
  {
    id: "playground",
    name: "Playground",
    category: "utility",
    iconSrc: "/images/playground/particle-effects.png",
    subtitle: "Experiments",
  },
  {
    id: "about",
    name: "About",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #f97316 0%, #fb923c 100%)",
  },
  {
    id: "experience",
    name: "Experience",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #0ea5e9 0%, #2563eb 100%)",
  },
  {
    id: "watch",
    name: "Watch",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #ef4444 0%, #b91c1c 100%)",
    subtitle: "YouTube",
  },
  {
    id: "build-north",
    name: "Build North",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #059669 0%, #047857 100%)",
    subtitle: "Toronto",
  },
  {
    id: "writing",
    name: "Writing",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #78716c 0%, #44403c 100%)",
  },
  {
    id: "socials",
    name: "Connect",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #22c55e 0%, #16a34a 100%)",
  },
  {
    id: "medley",
    name: "Medley",
    category: "utility",
    iconSrc: "/images/medley.jpg",
  },
  {
    id: "settings",
    name: "Settings",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #6b7280 0%, #374151 100%)",
  },
];

export const dockApps: HomeScreenApp[] = [
  utilityApps.find((a) => a.id === "about")!,
  {
    id: "writing-dock",
    name: "Safari",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #38bdf8 0%, #2563eb 100%)",
    externalUrl: "https://blog.nathanschroeder.dev",
  },
  utilityApps.find((a) => a.id === "socials")!,
  {
    id: "music-dock",
    name: "Music",
    category: "utility",
    iconGradient: "linear-gradient(145deg, #f43f5e 0%, #e11d48 100%)",
  },
];

export const allAppsById = new Map<string, HomeScreenApp>(
  [...projectApps, ...utilityApps, ...dockApps.filter((d) => !utilityApps.some((u) => u.id === d.id))].map(
    (app) => [app.id, app],
  ),
);

export function getAppById(id: string): HomeScreenApp | undefined {
  if (id === "writing-dock") return utilityApps.find((a) => a.id === "writing") ?? allAppsById.get(id);
  if (id === "music-dock") return { ...allAppsById.get("music-dock")!, id: "music-dock", name: "Music" };
  return allAppsById.get(id);
}