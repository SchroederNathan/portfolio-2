import { projects } from "@/data/projects";
import Link from "next/link";

/** Compact semantic index for screen readers and crawlers (visually hidden on home). */
export default function AccessibleIndex() {
  return (
    <nav
      id="accessible-skip"
      aria-label="Site contents"
      className="sr-only"
    >
      <h1>Nathan Schroeder — Developer Success Engineer at Expo</h1>
      <p>
        Portfolio as an iOS home screen.{" "}
        <Link href="/plain">Plain resume-friendly version</Link>.
      </p>
      <ul>
        {projects.map((p) => (
          <li key={p.title}>
            <a href={p.url ?? `/plain#projects`}>{p.title}</a>
          </li>
        ))}
        <li>
          <Link href="/plain#EXPERIENCE">Experience</Link>
        </li>
        <li>
          <Link href="/playground/particle-effects">Playground</Link>
        </li>
        <li>
          <a href="https://blog.nathanschroeder.dev">Writing</a>
        </li>
      </ul>
    </nav>
  );
}