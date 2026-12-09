"use client";

import ThemeToggle from "@/components/theme-toggle";
import { projectApps, utilityApps } from "@/data/homescreen-apps";
import { useHomeScreen } from "@/context/homescreen-context";
import { AnimatePresence, motion } from "motion/react";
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

  return (
    <div className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2">
      <div
        role="region"
        aria-label="Dynamic Island"
        className="pointer-events-auto dynamic-island flex items-center justify-center gap-2 px-4"
        data-expanded={islandExpanded ? "true" : "false"}
      >
        <button
          type="button"
          className="flex min-h-[34px] w-full items-center justify-center gap-2"
          onClick={() => {
            tap();
            setIslandExpanded(!islandExpanded);
          }}
          aria-expanded={islandExpanded ? "true" : "false"}
        >
          <AnimatePresence mode="wait">
            {!islandExpanded && (
              <motion.span
                key="compact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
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
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {openApp && !islandExpanded && (
          <button
            type="button"
            className="absolute right-3 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white"
            onClick={() => closeApp()}
          >
            Done
          </button>
        )}

        {islandExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="flex w-full flex-col gap-2 pb-1"
          >
            <p className="text-center text-[10px] font-medium text-white/60">
              {jiggleMode ? "Jiggle mode on" : "Nate’s home screen"}
            </p>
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
        )}
      </div>
    </div>
  );
}