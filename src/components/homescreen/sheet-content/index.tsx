"use client";

import { getAppById } from "@/data/homescreen-apps";
import AboutSheet from "@/components/homescreen/sheet-content/about-sheet";
import BuildNorthSheet from "@/components/homescreen/sheet-content/build-north-sheet";
import ExperienceSheet from "@/components/homescreen/sheet-content/experience-sheet";
import MedleySheet from "@/components/homescreen/sheet-content/medley-sheet";
import MusicSheet from "@/components/homescreen/sheet-content/music-sheet";
import PlaygroundSheet from "@/components/homescreen/sheet-content/playground-sheet";
import ProjectSheet from "@/components/homescreen/sheet-content/project-sheet";
import SettingsSheet from "@/components/homescreen/sheet-content/settings-sheet";
import ShowcaseSheet from "@/components/homescreen/sheet-content/showcase-sheet";
import SocialsSheet from "@/components/homescreen/sheet-content/socials-sheet";
import WatchSheet from "@/components/homescreen/sheet-content/watch-sheet";
import WritingSheet from "@/components/homescreen/sheet-content/writing-sheet";

export default function AppSheetContent({ appId }: { appId: string }) {
  const app = getAppById(appId);

  if (appId === "music" || appId === "music-dock") {
    return <MusicSheet />;
  }

  if (!app) {
    return <p className="text-muted">App not found.</p>;
  }

  if (app.category === "project" && app.projectIndex !== undefined) {
    return <ProjectSheet projectIndex={app.projectIndex} />;
  }

  switch (app.id) {
    case "about":
      return <AboutSheet />;
    case "showcase":
      return <ShowcaseSheet />;
    case "playground":
      return <PlaygroundSheet />;
    case "experience":
      return <ExperienceSheet />;
    case "watch":
      return <WatchSheet />;
    case "build-north":
      return <BuildNorthSheet />;
    case "writing":
    case "writing-dock":
      return <WritingSheet />;
    case "socials":
      return <SocialsSheet />;
    case "medley":
      return <MedleySheet />;
    case "settings":
      return <SettingsSheet />;
    default:
      return <p className="text-muted">Coming soon.</p>;
  }
}