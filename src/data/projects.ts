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
    description: "Mobile app for EAS builds, updates, and logs",
    longDescription:
      "The iOS and Android app for Expo Application Services. Check active users and startup times, read build and workflow logs, review updates and submissions, and pin project metrics to your Home Screen.",
    image: "/images/expo-services.png",
    tags: ["Exact", "Expo", "iOS & Android"],
    video: undefined,
    url: "https://expo-services.expo.app",
  },
  {
    title: "React Native Motion",
    slug: "rnmotion",
    description: "Animation guides and code for React Native",
    longDescription:
      "An open-source site of React Native animations with video demos, full source code, and step-by-step breakdowns. Each guide includes a prompt you can paste straight into a coding agent.",
    image: "/images/rnmotion.png",
    tags: ["React Native", "Next.js", "MDX"],
    video: undefined,
    url: "https://rnmotion.dev",
  },
  {
    title: "Clarity",
    slug: "clarity",
    description: "Speech practice app with live word tracking",
    longDescription:
      "An open-source speech practice app for iOS and Android built with Expo and Convex. Read a passage or speak off the cuff while a live teleprompter follows every word, scores your delivery, and gives you specific notes for the next run.",
    image: "/images/clarity.png",
    tags: ["Expo", "React Native", "Convex"],
    video: undefined,
    url: "https://clarityspeech.app",
  },
  {
    title: "Expo UI Examples",
    slug: "expo-ui-examples",
    description: "SwiftUI and Compose demos built with @expo/ui",
    longDescription:
      "Small, self-contained demos built with @expo/ui using real SwiftUI on iOS and Jetpack Compose on Android. Covers Liquid Glass, Swift Charts, a tab bar mini player, Apple Zoom, Material You, and foldable hinge layouts.",
    image: "/images/expo-ui-examples.png",
    tags: ["Expo", "SwiftUI", "Jetpack Compose"],
    video: undefined,
    url: "https://github.com/SchroederNathan/expo-ui-examples",
  },
  {
    title: "Amber",
    slug: "amber",
    description: "Save-it-for-later app with automatic sorting",
    longDescription:
      "An open-source save-it-for-later app built with Expo and Convex. Save a link, photo, or note from anywhere on your phone, and Amber writes a title and summary, tags it, and files it into the right space.",
    image: "/images/amber.png",
    tags: ["Expo", "Convex", "AI SDK"],
    video: undefined,
    url: "https://github.com/SchroederNathan/amber",
  },
  {
    title: "FocusGrid",
    slug: "focusgrid",
    description: "Grid-based habit tracker for iOS and Android",
    longDescription:
      "A habit tracker built around a simple daily grid, used by over 1,000 people. Tap a cell to log a habit, keep your streak going, and share grids with friends if you want accountability.",
    image: "/images/focusgrid.png",
    tags: ["React Native", "Expo"],
    video: undefined,
    url: "https://focusgridapp.com",
  },
  {
    title: "ThemeGen",
    slug: "themegen",
    description: "Color palette builder with live WCAG checks",
    longDescription:
      "Pick colors, preview them on a real page layout, and check every WCAG contrast ratio as you go. Share any palette through its URL or export straight to CSS, Tailwind, and SCSS.",
    image: "/images/themegen.png",
    tags: ["Next.js", "Tailwind CSS", "WCAG"],
    video: undefined,
    url: "https://themegen.dev",
  },
];
