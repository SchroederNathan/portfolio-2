"use client";

import ThemeToggle from "@/components/theme-toggle";
import { projectApps, utilityApps } from "@/data/homescreen-apps";
import { useHomeScreen } from "@/context/homescreen-context";
import { motion } from "motion/react";
import Link from "next/link";

const quickApps = [
  utilityApps.find((a) => a.id === "about")!,
  utilityApps.find((a) => a.id === "showcase")!,
  projectApps[0],
  utilityApps.find((a) => a.id === "settings")!,
];

export default function DynamicIsland() {
  const {
    openApp,
    islandExpanded,
    setIslandExpanded,
    launchApp,
    closeApp,
    jiggleMode,
    tap,
  } = useHomeScreen();

  if (islandExpanded) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2">
        <motion.div
          role="region"
          aria-label="Dynamic Island"
          className="pointer-events-auto dynamic-island flex w-full flex-col gap-2 px-3 py-2"
          data-expanded="true"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium text-white/60">
              {jiggleMode ? "Jiggle mode on" : "Nate’s home screen"}
            </p>
            <button
              type="button"
              className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white"
              onClick={() => setIslandExpanded(false)}
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {quickApps.map((app) => (
              <button
                key={app.id}
                type="button"
                className="rounded-lg bg-white/10 px-1 py-1.5 text-[9px] font-medium text-white hover:bg-white/20"
                onClick={() => launchApp(app.id)}
              >
                {app.name.split(" ")[0]}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
            <Link
              href="/plain"
              className="text-[10px] text-white/70 underline-offset-2 hover:text-white hover:underline"
            >
              Plain / resume view
            </Link>
            <ThemeToggle />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2">
      <motion.div
        role="region"
        aria-label="Dynamic Island"
        className="pointer-events-auto dynamic-island flex min-h-[34px] items-center justify-center gap-2 px-4"
        data-expanded="false"
      >
        <button
          type="button"
          className="flex items-center gap-2"
          onClick={() => {
            tap();
            setIslandExpanded(true);
          }}
        >
          {openApp ? (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
              <span className="max-w-[120px] truncate text-xs font-medium text-white">
                {openApp.name}
              </span>
            </>
          ) : (
            <>
              <span className="text-[10px] font-medium text-white/80">Expo</span>
              <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden />
              <span className="text-[10px] text-white/70">DevRel</span>
            </>
          )}
        </button>
        {openApp && (
          <button
            type="button"
            className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white"
            onClick={() => closeApp()}
          >
            Done
          </button>
        )}
      </motion.div>
    </div>
  );
}