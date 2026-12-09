"use client";

import AppIcon from "@/components/homescreen/app-icon";
import type { HomeScreenApp } from "@/data/homescreen-apps";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";

const ICONS_PER_PAGE = 16;

function chunkApps(apps: HomeScreenApp[]): HomeScreenApp[][] {
  const pages: HomeScreenApp[][] = [];
  for (let i = 0; i < apps.length; i += ICONS_PER_PAGE) {
    pages.push(apps.slice(i, i + ICONS_PER_PAGE));
  }
  return pages.length > 0 ? pages : [[]];
}

export default function IconPages({ apps }: { apps: HomeScreenApp[] }) {
  const pages = chunkApps(apps);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pageIndex, setPageIndex] = useState(0);

  const syncPageFromScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const width = el.clientWidth || 1;
    const index = Math.round(el.scrollLeft / width);
    setPageIndex(Math.max(0, Math.min(index, pages.length - 1)));
  }, [pages.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    syncPageFromScroll();
    el.addEventListener("scroll", syncPageFromScroll, { passive: true });
    return () => el.removeEventListener("scroll", syncPageFromScroll);
  }, [syncPageFromScroll]);

  const goToPage = (index: number) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setPageIndex(index);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        className="scrollbar-hide flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden scroll-smooth"
        aria-label="App pages"
      >
        {pages.map((pageApps, pageIdx) => (
          <div
            key={pageIdx}
            className="min-w-full max-w-full shrink-0 grow-0 basis-full snap-start snap-always self-start"
            role="list"
            aria-label={`App page ${pageIdx + 1} of ${pages.length}`}
          >
            <div className="grid grid-cols-4 gap-x-0.5 gap-y-2.5">
              {Array.from({ length: ICONS_PER_PAGE }).map((_, slot) => {
                const app = pageApps[slot];
                return (
                  <div key={slot} role="listitem" className="flex items-start justify-center">
                    {app ? <AppIcon app={app} /> : <span className="h-[70px] w-[70px]" aria-hidden />}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {pages.length > 1 && (
        <div
          className="mt-1 flex shrink-0 justify-center gap-1.5 py-1"
          role="tablist"
          aria-label="Home screen pages"
        >
          {pages.map((_, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={pageIndex === index}
              aria-label={`Page ${index + 1}`}
              onClick={() => goToPage(index)}
              className={cn(
                "h-1.5 rounded-full transition-all",
                pageIndex === index ? "w-4 bg-white" : "w-1.5 bg-white/45",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}