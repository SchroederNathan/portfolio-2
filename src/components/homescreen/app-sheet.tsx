"use client";

import { useHomeScreen } from "@/context/homescreen-context";
import AppSheetContent from "@/components/homescreen/sheet-content";
import { cn } from "@/lib/utils";
import {
  AnimatePresence,
  motion,
  type PanInfo,
  useReducedMotion,
} from "motion/react";
import { useCallback, useEffect } from "react";

export default function AppSheet() {
  const { openAppId, closeApp, tap } = useHomeScreen();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!openAppId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeApp();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openAppId, closeApp]);

  const onDragEnd = useCallback(
    (_: unknown, info: PanInfo) => {
      if (info.offset.y > 120 || info.velocity.y > 600) {
        closeApp();
      }
    },
    [closeApp],
  );

  return (
    <AnimatePresence>
      {openAppId && (
        <>
          <motion.button
            type="button"
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close app"
            onClick={() => {
              tap();
              closeApp();
            }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-sheet-title"
            className={cn(
              "fixed z-50 flex max-h-[min(88vh,820px)] flex-col overflow-hidden bg-[var(--ios-sheet-bg)] shadow-2xl",
              "inset-x-0 bottom-0 rounded-t-[28px] md:inset-x-auto md:left-1/2 md:w-[min(100%,390px)] md:-translate-x-1/2",
            )}
            initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            drag={reduceMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.35 }}
            onDragEnd={onDragEnd}
          >
            <div className="flex shrink-0 justify-center pt-3 pb-1" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-foreground/20" />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-8 pt-2">
              <AppSheetContent appId={openAppId} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}