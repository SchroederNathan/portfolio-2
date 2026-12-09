"use client";

import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from "@/components/ui/svg-icons";
import { useHomeScreen } from "@/context/homescreen-context";

const links = [
  { href: "https://x.com/nater02", label: "X @nater02", icon: XIcon },
  { href: "https://github.com/SchroederNathan", label: "GitHub SchroederNathan", icon: GitHubIcon },
  {
    href: "https://www.linkedin.com/in/nathan-schroeder-a40aa2210/",
    label: "LinkedIn",
    icon: LinkedInIcon,
  },
  {
    href: "https://www.instagram.com/nathanschroederr/",
    label: "Instagram",
    icon: InstagramIcon,
  },
];

export default function SocialsSheet() {
  const { tap } = useHomeScreen();

  return (
    <article>
      <h2 id="app-sheet-title" className="mb-3 text-xl font-bold">
        Connect
      </h2>
      <p className="mb-4 text-sm text-muted">Say hi — DMs open for React Native builders.</p>
      <ul className="space-y-2">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => tap()}
              className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-foreground/5"
            >
              <Icon className="text-muted" />
              <span className="font-medium text-foreground">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}