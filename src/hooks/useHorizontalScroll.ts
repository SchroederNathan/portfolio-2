"use client";

import { useEffect, useRef } from "react";

const FADE_DISTANCE = 150;
const MAX_FADE_PX = 80;

export function useHorizontalScroll() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;

    let frameId = 0;
    let lastLeftSize = -1;
    let lastRightSize = -1;

    const applyMask = () => {
      frameId = 0;
      const { scrollLeft, scrollWidth, clientWidth } = scrollEl;
      const maxScroll = scrollWidth - clientWidth;

      const leftFade = Math.min(scrollLeft / FADE_DISTANCE, 1);
      const rightFade =
        maxScroll > 0
          ? Math.min((maxScroll - scrollLeft) / FADE_DISTANCE, 1)
          : 0;

      const leftSize = Math.round(leftFade * MAX_FADE_PX);
      const rightSize = Math.round(rightFade * MAX_FADE_PX);

      if (leftSize === lastLeftSize && rightSize === lastRightSize) {
        return;
      }

      lastLeftSize = leftSize;
      lastRightSize = rightSize;

      if (leftSize === 0 && rightSize === 0) {
        scrollEl.style.maskImage = "";
        scrollEl.style.webkitMaskImage = "";
        return;
      }

      const gradient = `linear-gradient(to right, transparent, black ${leftSize}px, black calc(100% - ${rightSize}px), transparent)`;
      scrollEl.style.maskImage = gradient;
      scrollEl.style.webkitMaskImage = gradient;
    };

    const scheduleUpdate = () => {
      if (frameId !== 0) return;
      frameId = requestAnimationFrame(applyMask);
    };

    applyMask();
    scrollEl.addEventListener("scroll", scheduleUpdate, { passive: true });

    const ro = new ResizeObserver(scheduleUpdate);
    ro.observe(scrollEl);

    return () => {
      if (frameId !== 0) cancelAnimationFrame(frameId);
      scrollEl.removeEventListener("scroll", scheduleUpdate);
      ro.disconnect();
    };
  }, []);

  return { scrollRef };
}
