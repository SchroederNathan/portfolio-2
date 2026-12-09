import ExperienceContainer from "@/components/experience/container";
import HeroSection from "@/components/hero-section";
import MusicCard from "@/components/music-card";
import ProjectsContainer from "@/components/projects/container";
import ShowcaseContainer from "@/components/showcase/container";
import Reveal from "@/components/ui/reveal";
import Link from "next/link";
import { projects } from "@/data/projects";
import { showcaseItems as showcase } from "@/data/showcase";

/** Crawlable, keyboard-friendly layout (also used at /plain). */
export default function PlainSiteContent({ showBackLink = false }: { showBackLink?: boolean }) {
  return (
    <main
      id="accessible-skip"
      className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-3xl sm:py-16 py-10 lg:pb-32">
        {showBackLink && (
          <p className="mb-6">
            <Link href="/" className="text-sm font-medium text-primary hover:underline">
              ← Interactive home screen
            </Link>
          </p>
        )}
        <HeroSection />
        <Reveal delay={0.35} blurStrength={0}>
          <ProjectsContainer />
        </Reveal>
        <Reveal delay={0.375} blurStrength={0}>
          <ShowcaseContainer />
        </Reveal>
        <Reveal delay={0.4} blurStrength={0}>
          <ExperienceContainer />
        </Reveal>
        <Reveal delay={0.45} blurStrength={0}>
          <MusicCard spotifyTopTrack />
        </Reveal>

        <section aria-label="Site index for search engines" className="mt-16 border-t border-foreground/10 pt-8">
          <h2 className="mb-4 text-lg font-bold">Index</h2>
          <h3 className="font-semibold">Projects</h3>
          <ul className="mb-6 list-disc pl-5 text-muted">
            {projects.map((p) => (
              <li key={p.title}>
                <a href={p.url ?? "#"} className="text-foreground underline-offset-2 hover:underline">
                  {p.title}
                </a>
                — {p.description}
              </li>
            ))}
          </ul>
          <h3 className="font-semibold">Showcase</h3>
          <ul className="mb-6 list-disc pl-5 text-muted">
            {showcase.map((s) => (
              <li key={s.slug}>{s.title}</li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            <Link href="/playground/particle-effects" className="text-primary hover:underline">
              Playground: Particle Effects
            </Link>
            {" · "}
            <a href="https://blog.nathanschroeder.dev" className="text-primary hover:underline">
              Writing
            </a>
          </p>
        </section>
      </div>
    </main>
  );
}