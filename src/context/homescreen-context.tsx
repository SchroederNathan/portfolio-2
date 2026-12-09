"use client";

import { getAppById, type HomeScreenApp } from "@/data/homescreen-apps";
import { playTapSound } from "@/lib/haptic-sound";
import {
  getSoundsEnabledServerSnapshot,
  getSoundsEnabledSnapshot,
  setSoundsEnabledPersisted,
  subscribeSoundsEnabled,
} from "@/lib/sounds-preference";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

interface HomeScreenContextValue {
  openAppId: string | null;
  openApp: HomeScreenApp | null;
  islandExpanded: boolean;
  jiggleMode: boolean;
  soundsEnabled: boolean;
  setIslandExpanded: (v: boolean) => void;
  launchApp: (id: string) => void;
  closeApp: () => void;
  toggleJiggleMode: () => void;
  setSoundsEnabled: (v: boolean) => void;
  tap: () => void;
}

const HomeScreenContext = createContext<HomeScreenContextValue | null>(null);

export function HomeScreenProvider({ children }: { children: ReactNode }) {
  const [openAppId, setOpenAppId] = useState<string | null>(null);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [jiggleMode, setJiggleMode] = useState(false);
  const soundsEnabled = useSyncExternalStore(
    subscribeSoundsEnabled,
    getSoundsEnabledSnapshot,
    getSoundsEnabledServerSnapshot,
  );

  const setSoundsEnabled = useCallback((v: boolean) => {
    setSoundsEnabledPersisted(v);
  }, []);

  const tap = useCallback(() => {
    playTapSound(soundsEnabled);
  }, [soundsEnabled]);

  const launchApp = useCallback(
    (id: string) => {
      const app = getAppById(id);
      if (app?.externalUrl && id.includes("dock") && id !== "music-dock") {
        window.open(app.externalUrl, "_blank", "noopener,noreferrer");
        tap();
        return;
      }
      if (id === "writing-dock") {
        window.open("https://blog.nathanschroeder.dev", "_blank", "noopener,noreferrer");
        tap();
        return;
      }
      setOpenAppId(id === "music-dock" ? "music" : id);
      setIslandExpanded(false);
      tap();
    },
    [tap],
  );

  const closeApp = useCallback(() => {
    setOpenAppId(null);
    tap();
  }, [tap]);

  const toggleJiggleMode = useCallback(() => {
    setJiggleMode((j) => !j);
    tap();
  }, [tap]);

  const openApp = openAppId ? getAppById(openAppId) ?? null : null;

  const value = useMemo(
    () => ({
      openAppId,
      openApp,
      islandExpanded,
      jiggleMode,
      soundsEnabled,
      setIslandExpanded,
      launchApp,
      closeApp,
      toggleJiggleMode,
      setSoundsEnabled,
      tap,
    }),
    [
      openAppId,
      openApp,
      islandExpanded,
      jiggleMode,
      soundsEnabled,
      launchApp,
      closeApp,
      toggleJiggleMode,
      setSoundsEnabled,
      tap,
    ],
  );

  return (
    <HomeScreenContext.Provider value={value}>{children}</HomeScreenContext.Provider>
  );
}

export function useHomeScreen(): HomeScreenContextValue {
  const ctx = useContext(HomeScreenContext);
  if (!ctx) {
    throw new Error("useHomeScreen must be used within HomeScreenProvider");
  }
  return ctx;
}