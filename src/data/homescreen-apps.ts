import { projects } from "@/data/projects";

export type AppCategory = "project" | "folder" | "utility";

export interface HomeScreenApp {
  id: string;
  name: string;
  category: AppCategory;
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
  projectIndex: index,
}));

export const utilityApps: HomeScreenApp[] = [
  {
    id: "showcase",
    name: "Showcase",
    category: "utility",
    subtitle: "Motion demos",
  },
  {
    id: "playground",
    name: "Playground",
    category: "utility",
    subtitle: "Experiments",
  },
  {
    id: "about",
    name: "About",
    category: "utility",
  },
  {
    id: "experience",
    name: "Experience",
    category: "utility",
  },
  {
    id: "watch",
    name: "Watch",
    category: "utility",
    subtitle: "YouTube",
  },
  {
    id: "build-north",
    name: "Build North",
    category: "utility",
    subtitle: "Toronto",
  },
  {
    id: "writing",
    name: "Writing",
    category: "utility",
  },
  {
    id: "socials",
    name: "Connect",
    category: "utility",
  },
  {
    id: "medley",
    name: "Medley",
    category: "utility",
  },
  {
    id: "settings",
    name: "Settings",
    category: "utility",
  },
];

export const dockApps: HomeScreenApp[] = [
  utilityApps.find((a) => a.id === "about")!,
  {
    id: "writing-dock",
    name: "Safari",
    category: "utility",
    externalUrl: "https://blog.nathanschroeder.dev",
  },
  utilityApps.find((a) => a.id === "socials")!,
  {
    id: "music-dock",
    name: "Music",
    category: "utility",
  },
];

export const allAppsById = new Map<string, HomeScreenApp>(
  [...projectApps, ...utilityApps, ...dockApps.filter((d) => !utilityApps.some((u) => u.id === d.id))].map(
    (app) => [app.id, app],
  ),
);

export function getAppById(id: string): HomeScreenApp | undefined {
  if (id === "writing-dock") {
    return dockApps.find((a) => a.id === "writing-dock");
  }
  if (id === "music-dock") {
    return { ...dockApps.find((a) => a.id === "music-dock")!, id: "music-dock", name: "Music" };
  }
  return allAppsById.get(id);
}