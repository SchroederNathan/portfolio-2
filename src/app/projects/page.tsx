import type { Metadata } from "next";
import ProjectsPageContent from "@/components/projects/projects-page-content";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Software projects by Nathan Schroeder including Expo Services, Clarity, React Native Motion, Expo UI Examples, Amber, FocusGrid, and ThemeGen.",
};

export default function ProjectsPage() {
  return <ProjectsPageContent />;
}
