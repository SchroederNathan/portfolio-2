export interface Project {
  title: string;
  slug: string;
  description: string;
  longDescription?: string;
  image: string;
  tags: string[];
  video?: string;
  url?: string;
}

export const projects: Project[] = [
  {
    title: "Expo Services",
    slug: "expo-services",
    description: "Mobile client for EAS builds, updates, and workflows",
    longDescription:
      "The official mobile companion app for Expo Application Services on iOS and Android. Monitor EAS Observe metrics, inspect build and workflow logs, review updates and submissions, and track project health right from your phone or Home Screen widgets.",
    image: "/images/expo-services.png",
    tags: ["Exact", "Expo", "iOS & Android"],
    video: undefined,
    url: "https://expo-services.expo.app",
  },
  {
    title: "Clarity",
    slug: "clarity",
    description: "Speech companion app with live word tracking",
    longDescription:
      "An open-source speech practice app for iOS and Android built with Expo and Convex. Read guided passages, run one-minute drills, or speak freestyle with a real-time word-aligning teleprompter, five-skill scoring, streaming AI coaching, and offline-first sync.",
    image: "/images/clarity.png",
    tags: ["Expo", "React Native", "Convex"],
    video: undefined,
    url: "https://clarityspeech.app",
  },
  {
    title: "React Native Motion",
    slug: "rnmotion",
    description: "Beautiful animation library for React Native",
    longDescription:
      "A comprehensive animation library and documentation site for React Native and Expo developers. Features production-ready animation patterns like gallery stack carousels and radial menus, with detailed implementation guides, live video previews, and copy-paste ready code.",
    image: "/images/rnmotion.png",
    tags: ["React Native", "Next.js", "MDX"],
    video: undefined,
    url: "https://rnmotion.dev",
  },
  {
    title: "Expo UI Examples",
    slug: "expo-ui-examples",
    description: "Native SwiftUI and Compose demos with @expo/ui",
    longDescription:
      "An open-source showcase app of self-contained @expo/ui demos built entirely with real SwiftUI on iOS and Jetpack Compose on Android. Covers Liquid Glass, Swift Charts, native tab bar mini players, Apple Zoom transitions, Material You dynamic color, and foldable hinge layouts.",
    image: "/images/expo-ui-examples.png",
    tags: ["Expo", "SwiftUI", "Jetpack Compose"],
    video: undefined,
    url: "https://github.com/SchroederNathan/expo-ui-examples",
  },
  {
    title: "Amber",
    slug: "amber",
    description: "AI-organized save-it-for-later app with Expo",
    longDescription:
      "An open-source save-it-for-later app built with Expo, Convex, and the Vercel AI SDK. Drop in links, photos, or notes from the Share Sheet, Siri, or Shortcuts and Amber automatically summarizes, tags, and files them into smart spaces in an offline-first masonry feed.",
    image: "/images/amber.png",
    tags: ["Expo", "Convex", "AI SDK"],
    video: undefined,
    url: "https://github.com/SchroederNathan/amber",
  },
  {
    title: "FocusGrid",
    slug: "focusgrid",
    description: "Productivity app for focused work",
    longDescription:
      "A minimalist productivity application designed to help users stay focused and accomplish their goals. Features include customizable focus sessions, task management, and progress tracking to boost daily productivity.",
    image: "/images/focusgrid.png",
    tags: ["React Native", "Expo"],
    video: undefined,
    url: "https://focusgridapp.com",
  },
  {
    title: "ThemeGen",
    slug: "themegen",
    description: "Theme generator with WCAG contrast auditing",
    longDescription:
      "A visual theme generator for creating accessible, shareable color palettes. Pick colors, check contrast ratios against WCAG standards, and export production-ready theme code. Features smart shuffle, color locking, light/dark mode, URL sharing, and export to CSS, Tailwind, and SCSS.",
    image: "/images/themegen.png",
    tags: ["Next.js", "Tailwind CSS", "WCAG"],
    video: undefined,
    url: "https://themegen.dev",
  },
];
