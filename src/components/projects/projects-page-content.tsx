import { ArrowUpRightIcon, LinkIcon } from "@/components/ui/svg-icons";
import { projects } from "@/data/projects";
import Image from "next/image";
import Link from "next/link";

export default function ProjectsPageContent() {
  return (
    <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl py-16 sm:py-32">
        <Link href="/" className="group flex items-center gap-3 mb-8">
          <div className="text-muted group-hover:text-foreground transition-colors duration-200 -ms-1">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="text-foreground font-bold text-xl">All Projects</h1>
        </Link>

        <div className="flex flex-col gap-8 [@media(hover:hover)]:has-[>[data-card]:hover]:[&>[data-card]:not(:hover)]:opacity-50">
          {projects.map((project) => {
            const cardClassName =
              "group relative block transition-opacity duration-200 ease-out";

            const cardInner = (
              <>
                {/* Card background with hover effect */}
                <div className="pointer-events-none absolute -inset-4 z-0 hidden rounded-xl lg:block bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] scale-[0.98] opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out" />

                {/* Content */}
                <div className="relative z-10 flex flex-col sm:flex-row gap-4 sm:gap-6">
                  {/* Left: Image */}
                  <div className="relative sm:w-40 shrink-0 self-start">
                    <div className="relative w-full rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.05),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] p-px overflow-hidden aspect-video">
                      <div className="relative w-full h-full rounded-lg overflow-hidden">
                        <Image
                          src={project.image}
                          alt={`Screenshot of ${project.title} — ${project.description}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 160px"
                          className="object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Middle: Title, Description, Tags */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-lg text-foreground font-medium">
                        {project.title}
                      </h2>
                      {project.url && (
                        <span className="-mb-4 text-muted group-hover:text-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-[transform,color] duration-200 ease-out">
                          <ArrowUpRightIcon size={14} />
                        </span>
                      )}
                    </div>

                    <p className="text-muted text-sm mb-3">
                      {project.longDescription || project.description}
                    </p>

                    {/* Tags */}
                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3 sm:mb-0">
                        {project.tags.map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className="px-2 py-1 text-xs text-muted rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: External URL label */}
                  {project.url && (
                    <div className="flex items-center sm:items-start shrink-0">
                      <div className="flex items-center gap-2 text-muted group-hover:text-foreground transition-colors duration-200">
                        <span className="text-xs truncate max-w-[120px] sm:max-w-[150px]">
                          {project.url.replace(/^https?:\/\//, "")}
                        </span>
                        <LinkIcon size={14} className="shrink-0" />
                      </div>
                    </div>
                  )}
                </div>
              </>
            );

            if (project.url) {
              return (
                <a
                  key={project.title}
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-card=""
                  className={cardClassName}
                >
                  {cardInner}
                </a>
              );
            }

            return (
              <div key={project.title} data-card="" className={cardClassName}>
                {cardInner}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
