"use client";

import { ArrowUpRightIcon, LinkIcon } from "@/components/ui/svg-icons";
import { ShowcaseItem } from "@/data/showcase";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

interface ShowcaseCardProps {
  item: ShowcaseItem;
  shouldPlay: boolean;
  shouldLoad: boolean;
  isTouchDevice: boolean;
  onHoverChange: (hovered: boolean) => void;
}

const ShowcaseCard = ({
  item,
  shouldPlay,
  shouldLoad,
  isTouchDevice,
  onHoverChange,
}: ShowcaseCardProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !shouldLoad) {
      return;
    }

    if (shouldPlay) {
      if (video.readyState >= 1) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      playPromise?.catch(() => {});
      return;
    }

    video.pause();
    if (video.readyState >= 1) {
      video.currentTime = 0;
    }
  }, [shouldPlay, shouldLoad]);

  return (
    <div
      data-card=""
      className={`group relative flex w-[320px] shrink-0 flex-col transition-opacity duration-200 ease-out ${item.url ? "cursor-pointer" : "cursor-default"}`}
      onClick={() => {
        if (item.url) {
          window.open(item.url, "_blank", "noopener,noreferrer");
        }
      }}
      data-showcase-slug={item.slug}
      onMouseEnter={() => {
        if (!isTouchDevice) {
          onHoverChange(true);
        }
      }}
      onMouseLeave={() => {
        if (!isTouchDevice) {
          onHoverChange(false);
        }
      }}
    >
      <div className="pointer-events-none absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-xl lg:-inset-x-6 lg:block bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] scale-[0.98] opacity-0 group-hover:scale-100 group-hover:opacity-100 transition-[transform,opacity] duration-200 ease-out" />

      <div className="relative z-10 flex flex-col pb-2 lg:pb-3">
        <div className="mb-4">
          <p className="text-lg text-foreground flex items-center mb-2">
            {item.title}
            {item.url && (
              <span className="-mb-4 ms-2 text-muted group-hover:text-foreground group-hover:translate-x-1 group-hover:-translate-y-1 transition-[transform,color] duration-200 ease-out">
                <ArrowUpRightIcon size={14} />
              </span>
            )}
          </p>
          <p className="text-muted text-sm mb-3">{item.description}</p>

          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 text-xs text-muted rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div
          className="relative w-full rounded-lg bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.05),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] p-px"
          style={{ aspectRatio: "1 / 1" }}
        >
          <div className="relative w-full h-full rounded-lg overflow-hidden bg-white">
            <Image
              src={item.poster}
              alt={item.title}
              fill
              sizes="320px"
              className="object-contain"
            />
            {shouldLoad && (
              <video
                ref={videoRef}
                src={item.video}
                muted
                loop
                playsInline
                preload="auto"
                onLoadedData={() => setIsVideoReady(true)}
                className={`absolute inset-0 block h-full w-full object-contain ${
                  isVideoReady ? "opacity-100" : "opacity-0"
                }`}
              />
            )}

            <div
              className={`pointer-events-none absolute inset-0 bg-black/10 transition-opacity duration-200 ease-out ${
                shouldPlay ? "opacity-0" : "opacity-100"
              }`}
            />
          </div>
        </div>

        {/* URL bar */}
        {item.url && (
          <div className="flex items-center justify-between gap-2 pt-3 opacity-0 blur-[4px] -translate-y-2 group-hover:opacity-100 group-hover:blur-[0px] group-hover:translate-y-0 transition-[opacity,transform,filter] duration-200 ease-out">
            <span className="text-xs text-muted truncate flex-1">
              {item.url}
            </span>
            <LinkIcon size={14} className="text-muted shrink-0" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ShowcaseCard;
