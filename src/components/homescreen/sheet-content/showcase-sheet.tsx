"use client";

import { showcaseItems } from "@/data/showcase";
import { ArrowUpRightIcon } from "@/components/ui/svg-icons";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

function ShowcaseDemo({ slug }: { slug: string }) {
  const item = showcaseItems.find((i) => i.slug === slug);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !active) return;
    video.play().catch(() => {});
    return () => {
      video.pause();
    };
  }, [active]);

  if (!item) return null;

  return (
    <article className="rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-3">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-foreground">{item.title}</h3>
          <p className="text-xs text-muted">{item.description}</p>
        </div>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-muted hover:text-foreground"
            aria-label={`Open ${item.title} on rnmotion.dev`}
          >
            <ArrowUpRightIcon size={16} />
          </a>
        )}
      </div>
      <button
        type="button"
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-black/5"
        onClick={() => setActive((a) => !a)}
        aria-pressed={active}
        aria-label={active ? `Pause ${item.title} demo` : `Play ${item.title} demo`}
      >
        <Image src={item.poster} alt="" fill className="object-contain" sizes="320px" />
        <video
          ref={videoRef}
          src={item.video}
          muted
          loop
          playsInline
          preload={active ? "auto" : "none"}
          onLoadedData={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-contain ${active && ready ? "opacity-100" : "opacity-0"}`}
        />
        {!active && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/20 text-sm font-medium text-white">
            Tap to play
          </span>
        )}
      </button>
      <p className="mt-2 text-[10px] text-muted">{item.tags.join(" · ")}</p>
    </article>
  );
}

export default function ShowcaseSheet() {
  return (
    <div>
      <h2 id="app-sheet-title" className="mb-1 text-xl font-bold text-foreground">
        Showcase
      </h2>
      <p className="mb-4 text-sm text-muted">
        React Native motion demos — tap a card to preview the interaction loop.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {showcaseItems.map((item) => (
          <ShowcaseDemo key={item.slug} slug={item.slug} />
        ))}
      </div>
    </div>
  );
}