/** iOS-style squircle artwork: gradient + glyph id for `AppIconGlyph`. */

export type AppGlyphId =
  | "expo-services"
  | "react-native-motion"
  | "clarity"
  | "expo-ui-examples"
  | "amber"
  | "focusgrid"
  | "themegen"
  | "showcase"
  | "playground"
  | "about"
  | "experience"
  | "watch"
  | "build-north"
  | "writing"
  | "socials"
  | "medley"
  | "settings"
  | "safari"
  | "music";

export const appIconTokens: Record<
  string,
  { glyph: AppGlyphId; gradient: string; label?: string }
> = {
  "expo-services": {
    glyph: "expo-services",
    gradient: "linear-gradient(145deg, #1c1917 0%, #0c0a09 55%, #292524 100%)",
  },
  "react-native-motion": {
    glyph: "react-native-motion",
    gradient: "linear-gradient(145deg, #7c3aed 0%, #4f46e5 50%, #2563eb 100%)",
  },
  clarity: {
    glyph: "clarity",
    gradient: "linear-gradient(145deg, #fdba74 0%, #f97316 45%, #ea580c 100%)",
  },
  "expo-ui-examples": {
    glyph: "expo-ui-examples",
    gradient: "linear-gradient(145deg, #2dd4bf 0%, #0d9488 50%, #115e59 100%)",
  },
  amber: {
    glyph: "amber",
    gradient: "linear-gradient(145deg, #fbbf24 0%, #d97706 55%, #b45309 100%)",
  },
  focusgrid: {
    glyph: "focusgrid",
    gradient: "linear-gradient(145deg, #4ade80 0%, #16a34a 55%, #15803d 100%)",
  },
  themegen: {
    glyph: "themegen",
    gradient: "linear-gradient(145deg, #f472b6 0%, #a855f7 40%, #38bdf8 100%)",
  },
  showcase: {
    glyph: "showcase",
    gradient: "linear-gradient(145deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)",
  },
  playground: {
    glyph: "playground",
    gradient: "linear-gradient(145deg, #1e1b4b 0%, #312e81 50%, #6d28d9 100%)",
  },
  about: {
    glyph: "about",
    gradient: "linear-gradient(145deg, #f97316 0%, #fb923c 100%)",
  },
  experience: {
    glyph: "experience",
    gradient: "linear-gradient(145deg, #0ea5e9 0%, #2563eb 100%)",
  },
  watch: {
    glyph: "watch",
    gradient: "linear-gradient(145deg, #ef4444 0%, #b91c1c 100%)",
  },
  "build-north": {
    glyph: "build-north",
    gradient: "linear-gradient(145deg, #059669 0%, #047857 100%)",
  },
  writing: {
    glyph: "writing",
    gradient: "linear-gradient(145deg, #78716c 0%, #44403c 100%)",
  },
  socials: {
    glyph: "socials",
    gradient: "linear-gradient(145deg, #22c55e 0%, #16a34a 100%)",
  },
  medley: {
    glyph: "medley",
    gradient: "linear-gradient(145deg, #e879f9 0%, #9333ea 55%, #6b21a8 100%)",
  },
  settings: {
    glyph: "settings",
    gradient: "linear-gradient(145deg, #6b7280 0%, #374151 100%)",
  },
  "writing-dock": {
    glyph: "safari",
    gradient: "linear-gradient(145deg, #38bdf8 0%, #2563eb 100%)",
    label: "Safari",
  },
  "music-dock": {
    glyph: "music",
    gradient: "linear-gradient(145deg, #f43f5e 0%, #e11d48 100%)",
    label: "Music",
  },
};

export function getIconToken(appId: string) {
  return appIconTokens[appId] ?? appIconTokens.settings;
}