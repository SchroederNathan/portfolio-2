"use client";

import { getAppById, type HomeScreenApp } from "@/data/homescreen-apps";
import { playTapSound } from "@/lib/haptic-sound";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const SOUND_KEY = "nate-portfolio-sounds";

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
  const [soundsEnabled, setSoundsEnabledState] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(SOUND_KEY) === "1";
    } catch {
      return false;
    }
  });

  const setSoundsEnabled = useCallback((v: boolean) => {
    setSoundsEnabledState(v);
    try {
      localStorage.setItem(SOUND_KEY, v ? "1" : "0");
    } catch {
      /* ignore */
    }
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