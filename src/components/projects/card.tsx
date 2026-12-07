"use client";

import { Project } from "@/data/projects";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon, LinkIcon } from "../ui/svg-icons";

interface ProjectCardProps {
  project: Project;
  priority?: boolean;
}

const ProjectCard = ({ project, priority = false }: ProjectCardProps) => {
  return (
    <Link
      href={`/projects/${project.slug}`}
      data-card=""
      className="group relative flex flex-col w-[320px] shrink-0 transition-opacity duration-200 ease-out"
    >
      {/* Card background with hover effect - extends beyond content like experience card */}
      <div className="pointer-events-none absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-xl lg:-inset-x-6 lg:block bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] scale-[0.98] opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out" />

      {/* Content container */}
      <div className="relative z-10 flex flex-col">
        {/* Title and description */}
        <div className="mb-4">
          <p className="text-lg text-foreground flex items-center mb-2">
            {project.title}
            <span className="-mb-4 ms-2 text-muted group-hover:text-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-[transform,color] duration-200 ease-out">
              <ArrowUpRightIcon size={14} />
            </span>
          </p>
          <p className="text-muted text-sm mb-3">{project.description}</p>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs text-muted rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Media container - image/video at bottom */}
        <div
          className="relative w-full rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.05),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] p-px"
          style={{ aspectRatio: "1.9047619048" }}
        >
          <div className="relative w-full h-full rounded-lg overflow-hidden">
            {/* Image */}
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="320px"
              priority={priority}
              className={`object-cover transition-opacity duration-200 ease-out ${
                project.video ? "group-hover:opacity-0" : ""
              }`}
            />

            {/* Video - only shown on hover if available */}
            {project.video && (
              <video
                src={project.video}
                loop
                muted
                playsInline
                preload="none"
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-200 ease-out"
              />
            )}
          </div>
        </div>

        {/* URL bar - external link with stopPropagation */}
        {project.url && (
          <div
            role="link"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.open(project.url, "_blank", "noopener,noreferrer");
            }}
            className="flex items-center justify-between gap-2 pt-3 cursor-pointer opacity-0 blur-[4px] -translate-y-2 group-hover:opacity-100 group-hover:blur-[0px] group-hover:translate-y-0 transition-[opacity,transform,filter] duration-200 ease-out"
          >
            <span className="text-xs text-muted truncate flex-1">
              {project.url}
            </span>
            <LinkIcon size={14} className="text-muted shrink-0" />
          </div>
        )}
      </div>
    </Link>
  );
};

export default ProjectCard;
