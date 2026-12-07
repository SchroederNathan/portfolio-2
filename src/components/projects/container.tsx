"use client";

import ProjectCard from "@/components/projects/card";
import { ArrowUpRightIcon } from "@/components/ui/svg-icons";
import { projects } from "@/data/projects";
import { useHorizontalScroll } from "@/hooks/useHorizontalScroll";
import Link from "next/link";

const ProjectsContainer = () => {
  const { scrollRef } = useHorizontalScroll();

  return (
    <section id="PROJECTS" className="mb-3">
      <Link
        href="/projects"
        className="group flex items-center justify-between mb-4"
      >
        <p className="text-foreground font-bold text-xl">Projects</p>
        <div className="flex items-center gap-1.5 text-muted group-hover:text-foreground transition-colors duration-200">
          <span className="text-sm">View All</span>
          <ArrowUpRightIcon size={12} />
        </div>
      </Link>

      {/* Horizontal scrolling container - extra padding to accommodate hover background overflow */}
      <div className="relative -mx-4 sm:-mx-6 lg:-mx-8">
        <div
          ref={scrollRef}
          className="flex gap-12 overflow-x-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10 scrollbar-hide [@media(hover:hover)]:has-[>[data-card]:hover]:[&>[data-card]:not(:hover)]:opacity-50"
        >
          {projects.map((project, index) => (
            <ProjectCard
              key={project.title}
              project={project}
              priority={index < 2}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsContainer;
