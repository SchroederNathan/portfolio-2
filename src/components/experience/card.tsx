import { ArrowUpRightIcon } from "../ui/svg-icons";
import { ReactNode } from "react";

export interface Experience {
  role: string;
  company: string;
  startDate: Date;
  endDate?: Date;
  description: ReactNode;
  url?: string;
}

interface ExperienceCardProps {
  experience: Experience;
}

const formatDateRange = (startDate: Date, endDate?: Date): string => {
  const startYear = startDate.getFullYear();
  const endYear = endDate ? endDate.getFullYear() : null;

  if (endYear) {
    return `${startYear} - ${endYear}`;
  }
  return `${startYear} - present`;
};

const ExperienceCard = ({ experience }: ExperienceCardProps) => {
  const dateRange = formatDateRange(experience.startDate, experience.endDate);

  const content = (
    <div className="group flex flex-row flex-basis relative pb-1 md:grid-cols-8 md:gap-8 lg:gap-4">
      {/* Hover background effect */}
      <div className="pointer-events-none absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-md lg:-inset-x-6 lg:block bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] scale-[0.98] opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out" />

      {/* Date header - hidden on small screens */}
      <header className="basis-1/4 max-md:hidden text-muted z-10">
        {dateRange}
      </header>

      {/* Main content */}
      <div className="md:basis-3/4 z-10">
        {/* Date - shown on small screens */}
        <p className="md:hidden block text-muted z-10 mb-3">{dateRange}</p>

        {/* Role/Title and Company */}
        <p className="text-lg text-foreground flex flex-col md:flex-row md:items-center mb-3">
          {experience.role}
          <span className="text-foreground ms-2 max-md:hidden">·</span>
          <span className="text-foreground md:ms-2 inline-flex items-center">
            {experience.company}
            <span className="-mb-4 ms-2 text-muted group-hover:text-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-[transform,color] duration-200 ease-out">
              <ArrowUpRightIcon size={14} />
            </span>
          </span>
        </p>

        {/* Description */}
        {experience.description && (
          <p className="text-muted">{experience.description}</p>
        )}
      </div>
    </div>
  );

  if (experience.url) {
    return (
      <li className="mb-12 transition-opacity duration-200 ease-out">
        <a href={experience.url} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      </li>
    );
  }

  return (
    <li className="mb-12 transition-opacity duration-200 ease-out">
      {content}
    </li>
  );
};

export default ExperienceCard;
