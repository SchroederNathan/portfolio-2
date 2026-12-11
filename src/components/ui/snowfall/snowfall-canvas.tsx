"use client";

import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { createCrystalAtlas, CrystalAtlas } from "./crystal-atlas";
import { PointerState, SnowSimulation } from "./simulation";
import { GlyphProfileCache, scanDocumentContours } from "./text-contours";

const FADE_IN_DURATION_SEC = 1.05;
const REDUCED_FADE_DURATION_SEC = 0.35;

function isLightModeActive(): boolean {
  if (typeof window === "undefined") return false;
  const root = document.documentElement;
  if (root.classList.contains("dark")) return false;
  if (root.classList.contains("light")) return true;
  return !window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export default function SnowfallCanvas() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const isDisabledRoute = pathname === "/og";

  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);
  const targetLightRef = useRef<number>(0);
  const rescanRef = useRef<((clearCache?: boolean) => void) | null>(null);
  const routeResetRef = useRef<(() => void) | null>(null);
  const staticRedrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isDisabledRoute) return;

    const syncTheme = () => {
      targetLightRef.current = isLightModeActive() ? 1 : 0;
      staticRedrawRef.current?.();
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const colorSchemeMedia = window.matchMedia("(prefers-color-scheme: dark)");
    colorSchemeMedia.addEventListener("change", syncTheme);

    return () => {
      observer.disconnect();
      colorSchemeMedia.removeEventListener("change", syncTheme);
    };
  }, [resolvedTheme, isDisabledRoute]);

  useEffect(() => {
    if (isDisabledRoute) return;
    routeResetRef.current?.();
  }, [pathname, isDisabledRoute]);

  useEffect(() => {
    if (isDisabledRoute) return;

    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fgCtx = fgCanvas.getContext("2d");
    if (!bgCtx || !fgCtx) return;

    let cancelled = false;
    let initTimer: number | null = null;
    let rafId: number | null = null;
    let rescanTimer: number | null = null;
    let revealPollTimer: number | null = null;
    let cleanupRuntime: (() => void) | null = null;

    const startSnow = () => {
      if (cancelled) return;

      const atlas: CrystalAtlas = createCrystalAtlas();
      const glyphCache = new GlyphProfileCache();

      let width = Math.max(1, window.innerWidth);
      let height = Math.max(1, window.innerHeight);
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const sim = new SnowSimulation(width, height);

      const syncCanvasSize = (): boolean => {
        const nextW = Math.max(1, window.innerWidth);
        const nextH = Math.max(1, window.innerHeight);
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
        const changed = nextW !== width || nextH !== height || nextDpr !== dpr;

        width = nextW;
        height = nextH;
        dpr = nextDpr;

        const pxW = Math.round(width * dpr);
        const pxH = Math.round(height * dpr);

        if (bgCanvas.width !== pxW || bgCanvas.height !== pxH) {
          bgCanvas.width = pxW;
          bgCanvas.height = pxH;
          bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        if (fgCanvas.width !== pxW || fgCanvas.height !== pxH) {
          fgCanvas.width = pxW;
          fgCanvas.height = pxH;
          fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        if (changed) {
          sim.resize(width, height);
        }
        return changed;
      };

      const reducedMotionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      let prefersReducedMotion = reducedMotionQuery.matches;
      let fadeElapsed = 0;
      let lastTs: number | null = null;
      let themeLightBlend = isLightModeActive() ? 1 : 0;
      targetLightRef.current = themeLightBlend;

      const pointer: PointerState = {
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
      };
      let lastPointerTs = 0;
      const scrollerPositions = new WeakMap<HTMLElement, number>();

      const getFadeDuration = () =>
        prefersReducedMotion ? REDUCED_FADE_DURATION_SEC : FADE_IN_DURATION_SEC;

      const renderFrame = (dtSec: number, snapTheme = false) => {
        const fadeDur = getFadeDuration();
        if (fadeElapsed < fadeDur) {
          fadeElapsed = Math.min(fadeElapsed + dtSec, fadeDur);
        }
        const fadeLinear = fadeDur > 0 ? fadeElapsed / fadeDur : 1;
        const fadeEased = 1 - Math.pow(1 - fadeLinear, 3);

        const targetTheme = targetLightRef.current;
        if (snapTheme || Math.abs(targetTheme - themeLightBlend) < 0.002) {
          themeLightBlend = targetTheme;
        } else if (dtSec > 0) {
          const rate = 1 - Math.exp(-14 * dtSec);
          themeLightBlend += (targetTheme - themeLightBlend) * rate;
        }

        const scrollX = window.scrollX;
        const scrollY = window.scrollY;

        if (!prefersReducedMotion && dtSec > 0) {
          sim.step(dtSec, pointer, scrollX, scrollY);
          const pointerDecay = Math.exp(-12 * dtSec);
          pointer.vx *= pointerDecay;
          pointer.vy *= pointerDecay;
        }

        sim.renderBackground(bgCtx, atlas, themeLightBlend, fadeEased);
        sim.renderForeground(fgCtx, atlas, themeLightBlend, fadeEased, scrollX, scrollY);
      };

      const shouldKeepLooping = () => {
        const isFading = fadeElapsed < getFadeDuration();
        const isThemeTransitioning =
          Math.abs(targetLightRef.current - themeLightBlend) >= 0.002;
        return !prefersReducedMotion || isFading || isThemeTransitioning;
      };

      const stopLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastTs = null;
      };

      const tick = (now: number) => {
        if (cancelled || document.hidden) {
          rafId = null;
          lastTs = null;
          return;
        }

        const dtSec =
          lastTs === null ? 0 : Math.min((now - lastTs) * 0.001, 0.05);
        lastTs = now;

        renderFrame(dtSec);

        if (shouldKeepLooping()) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
          lastTs = null;
        }
      };

      const startLoop = () => {
        if (cancelled || document.hidden) return;
        if (!shouldKeepLooping()) {
          renderFrame(0);
          return;
        }
        if (rafId === null) {
          lastTs = null;
          rafId = requestAnimationFrame(tick);
        }
      };

      let revealPollsRemaining = 0;

      const runContourScan = (clearCache = false) => {
        if (cancelled) return;
        if (clearCache) {
          glyphCache.clear();
        }
        const { field, hasMidReveal } = scanDocumentContours(glyphCache);
        sim.setContourField(field);

        if (prefersReducedMotion) {
          sim.seedReducedMotionScene();
          renderFrame(0, true);
        }

        if (hasMidReveal && revealPollsRemaining > 0) {
          revealPollsRemaining--;
          if (revealPollTimer !== null) clearTimeout(revealPollTimer);
          revealPollTimer = window.setTimeout(() => runContourScan(false), 260);
        }
      };

      const scheduleRescan = (delayMs = 180, clearCache = false, pollReveal = false) => {
        if (rescanTimer !== null) clearTimeout(rescanTimer);
        if (pollReveal) {
          revealPollsRemaining = 8;
        }
        rescanTimer = window.setTimeout(() => {
          rescanTimer = null;
          runContourScan(clearCache);
        }, delayMs);
      };

      rescanRef.current = (clearCache = false) => scheduleRescan(120, clearCache, false);
      routeResetRef.current = () => {
        sim.releaseAllCaught();
        scheduleRescan(240, false, true);
      };
      staticRedrawRef.current = () => {
        if (!shouldKeepLooping()) {
          renderFrame(0, true);
        } else {
          startLoop();
        }
      };

      const handlePointerMove = (e: PointerEvent) => {
        const now = performance.now();
        const dt = Math.max(0.008, (now - lastPointerTs) * 0.001);
        if (pointer.active && lastPointerTs > 0 && dt < 0.2) {
          const instVx = (e.clientX - pointer.x) / dt;
          const instVy = (e.clientY - pointer.y) / dt;
          pointer.vx = pointer.vx * 0.45 + instVx * 0.55;
          pointer.vy = pointer.vy * 0.45 + instVy * 0.55;
        }
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        lastPointerTs = now;
      };

      const handlePointerLeave = () => {
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
      };

      const handleResize = () => {
        if (cancelled) return;
        if (syncCanvasSize()) {
          renderFrame(0);
          scheduleRescan(220, false, false);
        }
      };

      const handleCaptureScroll = (e: Event) => {
        const target = e.target;
        if (
          target instanceof HTMLElement &&
          target !== document.documentElement &&
          target !== document.body
        ) {
          const prevLeft = scrollerPositions.get(target) ?? target.scrollLeft;
          const deltaLeft = target.scrollLeft - prevLeft;
          scrollerPositions.set(target, target.scrollLeft);
          if (Math.abs(deltaLeft) > 0.5) {
            sim.releaseForContainer(target, -deltaLeft * 3.5);
            scheduleRescan(260, false, false);
          }
          return;
        }

        if (prefersReducedMotion) {
          renderFrame(0);
        }
      };

      const handleVisibilityChange = () => {
        if (document.hidden) {
          stopLoop();
        } else {
          startLoop();
        }
      };

      const handleReducedMotionChange = (e: MediaQueryListEvent) => {
        prefersReducedMotion = e.matches;
        if (prefersReducedMotion) {
          stopLoop();
          sim.seedReducedMotionScene();
          renderFrame(0, true);
        } else {
          startLoop();
        }
      };

      const handleFontsLoaded = () => {
        scheduleRescan(80, true, true);
      };

      const mutationObserver = new MutationObserver((mutations) => {
        let relevant = false;
        for (const m of mutations) {
          if (
            m.target === bgCanvas ||
            m.target === fgCanvas ||
            m.target === document.documentElement
          ) {
            continue;
          }
          if (m.type === "childList" || m.type === "characterData") {
            relevant = true;
            break;
          }
        }
        if (relevant) {
          scheduleRescan(220, false, false);
        }
      });

      syncCanvasSize();
      renderFrame(0);

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      window.addEventListener("scroll", handleCaptureScroll, {
        capture: true,
        passive: true,
      });
      document.addEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.addEventListener("change", handleReducedMotionChange);
      document.fonts?.addEventListener?.("loadingdone", handleFontsLoaded);

      mutationObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });

      const bodyRo = new ResizeObserver(() => {
        scheduleRescan(260, false, false);
      });
      bodyRo.observe(document.body);

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!cancelled) {
            scheduleRescan(80, true, true);
          }
        });
      } else {
        scheduleRescan(160, false, true);
      }

      startLoop();

      cleanupRuntime = () => {
        rescanRef.current = null;
        routeResetRef.current = null;
        staticRedrawRef.current = null;
        stopLoop();
        if (rescanTimer !== null) clearTimeout(rescanTimer);
        if (revealPollTimer !== null) clearTimeout(revealPollTimer);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("scroll", handleCaptureScroll, {
          capture: true,
        });
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
        document.fonts?.removeEventListener?.("loadingdone", handleFontsLoaded);
        mutationObserver.disconnect();
        bodyRo.disconnect();
      };
    };

    // Let hydration and first paint settle before allocating canvases and sprites.
    initTimer = window.setTimeout(startSnow, 120);

    return () => {
      cancelled = true;
      if (initTimer !== null) clearTimeout(initTimer);
      if (rescanTimer !== null) clearTimeout(rescanTimer);
      if (revealPollTimer !== null) clearTimeout(revealPollTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      cleanupRuntime?.();
    };
  }, [isDisabledRoute]);

  if (isDisabledRoute) return null;

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 h-full w-full pointer-events-none z-0"
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 h-full w-full pointer-events-none z-20"
      />
    </>
  );
}
