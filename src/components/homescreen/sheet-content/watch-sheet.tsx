"use client";

import { ArrowUpRightIcon } from "@/components/ui/svg-icons";

export default function WatchSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold">
        Watch
      </h2>
      <p className="mb-4 text-muted">
        DevRel videos on React Native, Expo, and the craft of mobile UI — YouTube and conference
        talks.
      </p>
      <p className="mb-4 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm">
        {/* TODO: Nathan — YouTube channel URL and featured playlist or latest video embed */}
        <strong className="text-foreground">TODO:</strong> Add your YouTube channel link, a featured
        video, or embed. Example:{" "}
        <code className="text-xs">https://www.youtube.com/@YourChannel</code>
      </p>
      <a
        href="https://expo.dev/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary"
      >
        Expo on YouTube (placeholder)
        <ArrowUpRightIcon size={14} />
      </a>
    </article>
  );
}