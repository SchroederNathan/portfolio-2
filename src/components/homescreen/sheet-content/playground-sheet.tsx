"use client";

import { playgroundItems } from "@/data/playground";
import Image from "next/image";
import Link from "next/link";

export default function PlaygroundSheet() {
  return (
    <article>
      <h2 id="app-sheet-title" className="mb-1 text-xl font-bold">
        Playground
      </h2>
      <p className="mb-4 text-sm text-muted">Interactive experiments on this site.</p>
      <ul className="space-y-4">
        {playgroundItems.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/playground/${item.slug}`}
              className="flex gap-3 rounded-2xl border border-foreground/10 p-3 transition-colors hover:bg-foreground/5"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{item.title}</p>
                <p className="text-sm text-muted">{item.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}