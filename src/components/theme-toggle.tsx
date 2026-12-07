"use client";

import { MoonIcon, SunIcon } from "@/components/ui/svg-icons";
import { useTheme } from "next-themes";

const ThemeToggle = () => {
  const { setTheme, resolvedTheme } = useTheme();

  return (
    <button
      type="button"
      className="group relative p-2 w-10 h-10 flex items-center justify-center cursor-pointer hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      <span
        aria-hidden="true"
        className="absolute opacity-0 scale-50 -rotate-90 blur-[10px] dark:opacity-100 dark:scale-100 dark:rotate-0 dark:blur-[0px] transition-[opacity,transform,filter] duration-400 ease-in-out motion-reduce:scale-100 motion-reduce:rotate-0 motion-reduce:blur-[0px] motion-reduce:transition-opacity motion-reduce:duration-150"
      >
        <MoonIcon className="text-muted group-hover:text-foreground transition-colors duration-200" />
      </span>
      <span
        aria-hidden="true"
        className="absolute opacity-100 scale-100 rotate-0 blur-[0px] dark:opacity-0 dark:scale-50 dark:rotate-90 dark:blur-[10px] transition-[opacity,transform,filter] duration-400 ease-in-out motion-reduce:scale-100 motion-reduce:rotate-0 motion-reduce:blur-[0px] motion-reduce:transition-opacity motion-reduce:duration-150"
      >
        <SunIcon className="text-muted group-hover:text-foreground transition-colors duration-200" />
      </span>
    </button>
  );
};

export default ThemeToggle;
