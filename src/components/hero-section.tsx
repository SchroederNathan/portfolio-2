import ThemeToggle from "@/components/theme-toggle";
import Reveal from "@/components/ui/reveal";
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/ui/svg-icons";

export default function HeroSection() {
  return (
    <div>
      <Reveal delay={0}>
        <div className="flex flex-row justify-between gap-3 mb-3">
          <h1
            className="text-4xl font-black"
            style={{ fontFamily: "Exposure-50" }}
          >
            hey, I<span className="font-sans">&apos;</span>m Nate
          </h1>
          <ThemeToggle />
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="text-lg font-sans text-muted mb-3">
          developer, UI/UX designer
        </p>
      </Reveal>
      <Reveal delay={0.2}>
        <div className="flex flex-row gap-3 mb-8">
          <a
            href="https://x.com/nater02"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            <XIcon className="text-muted hover:text-foreground transition-colors duration-200" />
          </a>
          <a
            href="https://www.instagram.com/nathanschroederr/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            <InstagramIcon className="text-muted hover:text-foreground transition-colors duration-200" />
          </a>
          <a
            href="https://www.linkedin.com/in/nathan-schroeder-a40aa2210/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            <LinkedInIcon className="text-muted hover:text-foreground transition-colors duration-200" />
          </a>
          <a
            href="https://github.com/SchroederNathan"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:scale-105 active:scale-[0.96] transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
          >
            <GitHubIcon className="text-muted hover:text-foreground transition-colors duration-200" />
          </a>
        </div>
      </Reveal>
      <Reveal delay={0.3}>
        <div className="space-y-4 text-lg text-muted mb-8">
          <p>
            Mobile apps should feel{" "}
            <span
              className="italic font-exposure text-foreground"
              style={{ fontFamily: "Exposure-30" }}
            >
              unique
            </span>
            . Too many blend together, especially in the age of AI. That&apos;s
            why I love making custom interactions and{" "}
            <span
              className="italic font-exposure text-foreground"
              style={{ fontFamily: "Exposure-30" }}
            >
              experiences
            </span>{" "}
            that give an app its own personality.
          </p>
          <p>
            At Expo, that means building scalable apps for massive companies and
            showing developers how to do the same with our tooling.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
