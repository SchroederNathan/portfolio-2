"use client";

import AppIcon from "@/components/homescreen/app-icon";
import DynamicIsland from "@/components/homescreen/dynamic-island";
import IconPages from "@/components/homescreen/icon-pages";
import LiveActivityBanner from "@/components/homescreen/widgets/live-activity";
import ClockWeatherWidget from "@/components/homescreen/widgets/clock-weather-widget";
import NowPlayingWidget from "@/components/homescreen/widgets/now-playing-widget";
import { dockApps, projectApps, utilityApps } from "@/data/homescreen-apps";
import { cn } from "@/lib/utils";

const gridUtilities = utilityApps.filter((a) =>
  [
    "showcase",
    "playground",
    "about",
    "experience",
    "watch",
    "build-north",
    "writing",
    "socials",
    "medley",
    "settings",
  ].includes(a.id),
);

const gridApps = [...projectApps, ...gridUtilities];

export default function DeviceShell({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <div className="homescreen-wallpaper" aria-hidden />
      <DynamicIsland />

      <div className="relative flex h-full min-h-0 flex-col px-5 pb-2 pt-12">
        <div className="grid shrink-0 grid-cols-2 gap-3">
          <div className="col-span-1 min-h-[100px]">
            <ClockWeatherWidget />
          </div>
          <div className="col-span-1 min-h-[100px]">
            <NowPlayingWidget />
          </div>
        </div>

        <div className="mt-3 shrink-0">
          <LiveActivityBanner />
        </div>

        <div className="mt-4 min-h-0 flex-1">
          <IconPages apps={gridApps} />
        </div>

        <div className="ios-dock mt-1 shrink-0">
          <div className="flex items-end justify-around px-2 py-1.5">
            {dockApps.map((app) => (
              <AppIcon key={app.id} app={app} size="dock" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}