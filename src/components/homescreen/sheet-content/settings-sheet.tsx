"use client";

import ThemeToggle from "@/components/theme-toggle";
import { useHomeScreen } from "@/context/homescreen-context";
import Link from "next/link";

export default function SettingsSheet() {
  const { soundsEnabled, setSoundsEnabled, jiggleMode, toggleJiggleMode, tap } = useHomeScreen();

  return (
    <article>
      <h2 id="app-sheet-title" className="mb-4 text-xl font-bold">
        Settings
      </h2>
      <ul className="divide-y divide-foreground/10 rounded-2xl border border-foreground/10">
        <li className="flex items-center justify-between px-4 py-3">
          <span className="text-sm font-medium">Appearance</span>
          <ThemeToggle />
        </li>
        <li className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-medium">UI sounds</p>
            <p className="text-xs text-muted">Off by default · subtle tap ticks</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundsEnabled}
            onClick={() => {
              tap();
              setSoundsEnabled(!soundsEnabled);
            }}
            className={`relative h-7 w-12 rounded-full transition-colors ${soundsEnabled ? "bg-primary" : "bg-foreground/20"}`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${soundsEnabled ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
        </li>
        <li className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-medium">Icon jiggle (easter egg)</p>
          <button
            type="button"
            onClick={toggleJiggleMode}
            className="text-sm text-primary"
          >
            {jiggleMode ? "Off" : "On"}
          </button>
        </li>
        <li className="px-4 py-3">
          <Link href="/plain" className="text-sm font-medium text-primary" onClick={() => tap()}>
            Open plain / resume view →
          </Link>
        </li>
      </ul>
      <p className="mt-4 text-xs text-muted">
        Tip: tap the clock widget five times to toggle jiggle mode.
      </p>
    </article>
  );
}