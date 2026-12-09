"use client";

import AppIconGlyph from "@/components/homescreen/app-icon-glyph";
import { getIconToken } from "@/data/app-icon-tokens";
import type { HomeScreenApp } from "@/data/homescreen-apps";
import { useHomeScreen } from "@/context/homescreen-context";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

interface AppIconProps {
  app: HomeScreenApp;
  size?: "grid" | "dock";
  className?: string;
}

export default function AppIcon({ app, size = "grid", className }: AppIconProps) {
  const { launchApp, jiggleMode } = useHomeScreen();
  const dim = size === "dock" ? 58 : 54;
  const token = getIconToken(app.id);
  const displayName = token.label ?? app.name;

  return (
    <motion.button
      type="button"
      className={cn(
        "flex flex-col items-center gap-1.5 text-center touch-manipulation select-none",
        size === "grid" ? "w-[70px]" : "w-[70px]",
        className,
      )}
      onClick={() => launchApp(app.id)}
      whileTap={{ scale: 0.88 }}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      aria-label={`Open ${displayName}`}
      animate={
        jiggleMode
          ? {
              rotate: [0, -2, 2, -2, 0],
              transition: { repeat: Infinity, duration: 0.28, repeatDelay: 0.05 },
            }
          : { rotate: 0 }
      }
    >
      <span
        className="ios-icon-squircle relative flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.22)]"
        style={{
          width: dim,
          height: dim,
          borderRadius: size === "dock" ? 14 : 13.5,
          background: token.gradient,
        }}
      >
        <AppIconGlyph glyph={token.glyph} className="h-[58%] w-[58%]" />
      </span>
      <span
        className={cn(
          "text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] line-clamp-1",
          size === "dock" && "text-[10px]",
        )}
      >
        {displayName}
      </span>
    </motion.button>
  );
}