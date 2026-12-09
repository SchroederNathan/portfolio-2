"use client";

import { projects } from "@/data/projects";
import { ArrowUpRightIcon } from "@/components/ui/svg-icons";
import Image from "next/image";

export default function ProjectSheet({ projectIndex }: { projectIndex: number }) {
  const project = projects[projectIndex];
  if (!project) return null;

  return (
    <article>
      <header className="mb-4 flex gap-4">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl shadow-md">
          <Image src={project.image} alt="" fill sizes="64px" className="object-cover" />
        </div>
        <div>
          <h2 id="app-sheet-title" className="text-xl font-bold text-foreground">
            {project.title}
          </h2>
          <p className="text-sm text-muted">{project.description}</p>
        </div>
      </header>
      {project.longDescription && (
        <p className="mb-4 text-base leading-relaxed text-muted">{project.longDescription}</p>
      )}
      <div className="mb-4 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-lg bg-foreground/5 px-2 py-1 text-xs text-muted"
          >
            {tag}
          </span>
        ))}
      </div>
      {project.url && (
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.97]"
        >
          Open app
          <ArrowUpRightIcon size={16} />
        </a>
      )}
    </article>
  );
}