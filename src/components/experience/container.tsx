import ExperienceCard from "@/components/experience/card";
import { experiences } from "@/data/experience-data";

const ExperienceContainer = () => {
  return (
    <section
      id="EXPERIENCE"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24"
    >
      <p className="text-foreground mb-8 font-bold text-xl">Experience</p>
      <ol className="[@media(hover:hover)]:has-[>li:hover]:[&>li:not(:hover)]:opacity-50">
        {experiences.map((experience) => (
          <ExperienceCard key={experience.company} experience={experience} />
        ))}
      </ol>
    </section>
  );
};

export default ExperienceContainer;
