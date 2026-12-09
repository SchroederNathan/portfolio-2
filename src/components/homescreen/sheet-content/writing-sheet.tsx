"use client";

import { ArrowUpRightIcon } from "@/components/ui/svg-icons";

export default function WritingSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold">
        Writing
      </h2>
      <p className="mb-4 text-muted">Longer thoughts on dev tools, React Native, and product craft.</p>
      <a
        href="https://blog.nathanschroeder.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background"
      >
        blog.nathanschroeder.dev
        <ArrowUpRightIcon size={16} />
      </a>
    </article>
  );
}