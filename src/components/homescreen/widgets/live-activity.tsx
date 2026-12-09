"use client";

import { useHomeScreen } from "@/context/homescreen-context";
import { motion, useReducedMotion } from "motion/react";

export default function LiveActivityBanner() {
  const { launchApp, tap } = useHomeScreen();
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      className="live-activity-pill w-full"
      onClick={() => {
        tap();
        launchApp("build-north");
      }}
      layout
      aria-label="Live Activity: currently building portfolio, next Build North Toronto"
    >
      <span className="live-activity-dot" aria-hidden />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[11px] font-semibold text-white">
          {/* TODO: Nathan — update with your current ship / side project */}
          Building: iOS home screen portfolio
        </span>
        <span className="block truncate text-[10px] text-white/75">
          {/* TODO: Nathan — next talk title, date, and venue */}
          Next: Build North · Toronto · TODO date
        </span>
      </span>
      <span className="text-[10px] font-medium text-white/80">Live</span>
      {!reduceMotion && (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-full bg-white/10"
          animate={{ opacity: [0.2, 0.45, 0.2] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        />
      )}
    </motion.button>
  );
}