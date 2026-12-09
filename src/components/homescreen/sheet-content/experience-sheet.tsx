"use client";

import ExperienceCard from "@/components/experience/card";
import { experiences } from "@/data/experience-data";

export default function ExperienceSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-4 text-xl font-bold">
        Experience
      </h2>
      <ol className="list-none">
        {experiences.map((experience) => (
          <ExperienceCard key={experience.company} experience={experience} />
        ))}
      </ol>
    </article>
  );
}