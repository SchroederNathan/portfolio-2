"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";

export type RaysOrigin =
  | "top-center"
  | "top-left"
  | "top-right"
  | "right"
  | "left"
  | "bottom-center"
  | "bottom-right"
  | "bottom-left";

interface LightRaysProps {
  raysOrigin?: RaysOrigin;
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  pulsating?: boolean;
  fadeDistance?: number;
  saturation?: number;
  followMouse?: boolean;
  mouseInfluence?: number;
  noiseAmount?: number;
  distortion?: number;
  fadeIn?: boolean;
  deferInit?: boolean;
  className?: string;
}

type Vec2 = [number, number];
type Vec3 = [number, number, number];

const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `precision highp float;

uniform float iTime;
uniform vec2  iResolution;
uniform vec2  rayPos;
uniform vec2  finalRayDir;
uniform vec3  raysColor;
uniform float raysSpeed;
uniform float invLightSpread;
uniform float maxRayDist;
uniform float fadeDistPx;
uniform float pulsating;
uniform float saturation;
uniform float noiseAmount;
uniform float distortion;
uniform float uFade;

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);
  vec2 sourceToCoord = coord - rayPos;
  float dist = length(sourceToCoord);
  vec2 dirNorm = sourceToCoord / max(dist, 0.0001);
  float cosAngle = dot(dirNorm, finalRayDir);

  float distortedAngle = cosAngle + distortion * sin(iTime * 2.0 + dist * 0.01) * 0.2;
  float spreadFactor = pow(max(distortedAngle, 0.0), invLightSpread);
  float lengthFalloff = clamp((maxRayDist - dist) / maxRayDist, 0.0, 1.0);
  float fadeFalloff = clamp((fadeDistPx - dist) / fadeDistPx, 0.5, 1.0);
  float commonAtten = lengthFalloff * fadeFalloff * spreadFactor;

  float speed1 = 1.5 * raysSpeed;
  float speed2 = 1.1 * raysSpeed;
  float pulse1 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * speed1 * 3.0)) : 1.0;
  float pulse2 = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * speed2 * 3.0)) : 1.0;

  float base1 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 36.2214 + iTime * speed1)) +
    (0.3 + 0.2 * cos(-distortedAngle * 21.11349 + iTime * speed1)),
    0.0, 1.0
  );
  float base2 = clamp(
    (0.45 + 0.15 * sin(distortedAngle * 22.3991 + iTime * speed2)) +
    (0.3 + 0.2 * cos(-distortedAngle * 18.0234 + iTime * speed2)),
    0.0, 1.0
  );

  float intensity = (base1 * pulse1 * 0.5 + base2 * pulse2 * 0.4) * commonAtten;
  vec4 fragColor = vec4(intensity);

  if (noiseAmount > 0.0) {
    float n = noise(coord * 0.01 + iTime * 0.1);
    fragColor.rgb *= (1.0 - noiseAmount + noiseAmount * n);
  }

  float brightness = 1.0 - (coord.y / iResolution.y);
  fragColor.x *= 0.1 + brightness * 0.8;
  fragColor.y *= 0.3 + brightness * 0.6;
  fragColor.z *= 0.5 + brightness * 0.5;

  if (saturation != 1.0) {
    float gray = dot(fragColor.rgb, vec3(0.299, 0.587, 0.114));
    fragColor.rgb = mix(vec3(gray), fragColor.rgb, saturation);
  }

  fragColor.rgb *= raysColor;
  fragColor.a *= uFade;
  gl_FragColor = fragColor;
}`;

const getMutedColor = (): string => {
  if (typeof window === "undefined") return "#999999";
  const muted = getComputedStyle(document.documentElement)
    .getPropertyValue("--muted")
    .trim();
  return muted || "#999999";
};

const hexToRgb = (hex: string): Vec3 => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m
    ? [
        parseInt(m[1], 16) / 255,
        parseInt(m[2], 16) / 255,
        parseInt(m[3], 16) / 255,
      ]
    : [1, 1, 1];
};

const getAnchorAndDir = (
  origin: RaysOrigin,
  w: number,
  h: number,
): { anchor: Vec2; dir: Vec2 } => {
  const outside = 0.2;
  switch (origin) {
    case "top-left":
      return { anchor: [0, -outside * h], dir: [0, 1] };
    case "top-right":
      return { anchor: [w, -outside * h], dir: [0, 1] };
    case "left":
      return { anchor: [-outside * w, 0.5 * h], dir: [1, 0] };
    case "right":
      return { anchor: [(1 + outside) * w, 0.5 * h], dir: [-1, 0] };
    case "bottom-left":
      return { anchor: [0, (1 + outside) * h], dir: [0, -1] };
    case "bottom-center":
      return { anchor: [0.5 * w, (1 + outside) * h], dir: [0, -1] };
    case "bottom-right":
      return { anchor: [w, (1 + outside) * h], dir: [0, -1] };
    default:
      return { anchor: [0.5 * w, -outside * h], dir: [0, 1] };
  }
};

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSource: string,
  fragSource: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

interface UniformLocations {
  iTime: WebGLUniformLocation | null;
  iResolution: WebGLUniformLocation | null;
  rayPos: WebGLUniformLocation | null;
  finalRayDir: WebGLUniformLocation | null;
  raysColor: WebGLUniformLocation | null;
  raysSpeed: WebGLUniformLocation | null;
  invLightSpread: WebGLUniformLocation | null;
  maxRayDist: WebGLUniformLocation | null;
  fadeDistPx: WebGLUniformLocation | null;
  pulsating: WebGLUniformLocation | null;
  saturation: WebGLUniformLocation | null;
  noiseAmount: WebGLUniformLocation | null;
  distortion: WebGLUniformLocation | null;
  uFade: WebGLUniformLocation | null;
}

const FADE_IN_DURATION_SEC = 0.9;
const REDUCED_FADE_DURATION_SEC = 0.35;

const LightRays: React.FC<LightRaysProps> = ({
  raysOrigin = "top-center",
  raysColor,
  raysSpeed = 1,
  lightSpread = 1,
  rayLength = 2,
  pulsating = false,
  fadeDistance = 1.0,
  saturation = 1.0,
  followMouse = true,
  mouseInfluence = 0.1,
  noiseAmount = 0.0,
  distortion = 0.0,
  fadeIn = true,
  deferInit = true,
  className = "",
}) => {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const smoothMouseRef = useRef({ x: 0.5, y: 0.5 });
  const rectRef = useRef({ left: 0, top: 0, width: 1, height: 1 });
  const targetColorRef = useRef<Vec3>([0.6, 0.6, 0.6]);
  const currentColorRef = useRef<Vec3>([0.6, 0.6, 0.6]);
  const staticRedrawRef = useRef<(() => void) | null>(null);
  const configRef = useRef({
    raysOrigin,
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    pulsating,
    fadeDistance,
    saturation,
    followMouse,
    mouseInfluence,
    noiseAmount,
    distortion,
  });

  useEffect(() => {
    configRef.current = {
      raysOrigin,
      raysColor,
      raysSpeed,
      lightSpread,
      rayLength,
      pulsating,
      fadeDistance,
      saturation,
      followMouse,
      mouseInfluence,
      noiseAmount,
      distortion,
    };
    if (raysColor) {
      targetColorRef.current = hexToRgb(raysColor);
      staticRedrawRef.current?.();
    }
  }, [
    raysOrigin,
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    pulsating,
    fadeDistance,
    saturation,
    followMouse,
    mouseInfluence,
    noiseAmount,
    distortion,
  ]);

  useEffect(() => {
    const syncColor = () => {
      const effectiveColor = configRef.current.raysColor || getMutedColor();
      targetColorRef.current = hexToRgb(effectiveColor);
      staticRedrawRef.current?.();
    };

    syncColor();

    const observer = new MutationObserver(syncColor);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, [resolvedTheme]);

  useEffect(() => {
    if (!followMouse) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { left, top, width, height } = rectRef.current;
      if (width <= 0 || height <= 0) return;
      mouseRef.current.x = (e.clientX - left) / width;
      mouseRef.current.y = (e.clientY - top) / height;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [followMouse]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let initTimer: number | null = null;
    let idleId: number | null = null;
    let rafId: number | null = null;
    let cleanupGl: (() => void) | null = null;

    const startWebGL = () => {
      if (cancelled || !containerRef.current) return;

      const canvas = document.createElement("canvas");
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";

      const contextAttrs: WebGLContextAttributes = {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: "low-power",
      };

      const gl = (canvas.getContext("webgl2", contextAttrs) ||
        canvas.getContext("webgl", contextAttrs)) as WebGLRenderingContext | null;
      if (!gl) return;

      let program: WebGLProgram | null = null;
      let buffer: WebGLBuffer | null = null;
      let u: UniformLocations | null = null;

      const initGlResources = (): boolean => {
        program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
        if (!program) return false;

        buffer = gl.createBuffer();
        if (!buffer) {
          gl.deleteProgram(program);
          program = null;
          return false;
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 3, -1, -1, 3]),
          gl.STATIC_DRAW,
        );

        const posLoc = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        gl.useProgram(program);

        u = {
          iTime: gl.getUniformLocation(program, "iTime"),
          iResolution: gl.getUniformLocation(program, "iResolution"),
          rayPos: gl.getUniformLocation(program, "rayPos"),
          finalRayDir: gl.getUniformLocation(program, "finalRayDir"),
          raysColor: gl.getUniformLocation(program, "raysColor"),
          raysSpeed: gl.getUniformLocation(program, "raysSpeed"),
          invLightSpread: gl.getUniformLocation(program, "invLightSpread"),
          maxRayDist: gl.getUniformLocation(program, "maxRayDist"),
          fadeDistPx: gl.getUniformLocation(program, "fadeDistPx"),
          pulsating: gl.getUniformLocation(program, "pulsating"),
          saturation: gl.getUniformLocation(program, "saturation"),
          noiseAmount: gl.getUniformLocation(program, "noiseAmount"),
          distortion: gl.getUniformLocation(program, "distortion"),
          uFade: gl.getUniformLocation(program, "uFade"),
        };
        return true;
      };

      if (!initGlResources()) return;

      const initialColor = hexToRgb(
        configRef.current.raysColor || getMutedColor(),
      );
      currentColorRef.current = [...initialColor];
      targetColorRef.current = [...initialColor];

      let width = 0;
      let height = 0;
      let anchor: Vec2 = [0.5, -0.2];
      let baseDir: Vec2 = [0, 1];

      const updatePlacement = (): boolean => {
        const rect = container.getBoundingClientRect();
        rectRef.current = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };

        // Atmospheric rays have no sharp edges, so 1x CSS resolution avoids
        // shading 4x the pixels on Retina screens with no visible loss.
        const dpr = Math.min(window.devicePixelRatio || 1, 1);
        const nextWidth = Math.max(1, Math.round(rect.width * dpr));
        const nextHeight = Math.max(1, Math.round(rect.height * dpr));
        const resized = nextWidth !== width || nextHeight !== height;

        width = nextWidth;
        height = nextHeight;

        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.viewport(0, 0, width, height);
        }

        const placement = getAnchorAndDir(
          configRef.current.raysOrigin,
          width,
          height,
        );
        anchor = placement.anchor;
        baseDir = placement.dir;
        return resized;
      };

      const reducedMotionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      let prefersReducedMotion = reducedMotionQuery.matches;
      let elapsedSec = 0;
      let fadeElapsedSec = fadeIn ? 0 : FADE_IN_DURATION_SEC;
      let lastFrameTs: number | null = null;
      let isContextLost = false;

      const getFadeDuration = () =>
        prefersReducedMotion ? REDUCED_FADE_DURATION_SEC : FADE_IN_DURATION_SEC;

      const drawFrame = (dtSec: number, snapColor = false) => {
        if (isContextLost || !u) return;

        const cfg = configRef.current;
        if (!prefersReducedMotion && cfg.raysSpeed !== 0) {
          elapsedSec += dtSec;
        }

        const fadeDuration = getFadeDuration();
        if (fadeElapsedSec < fadeDuration) {
          fadeElapsedSec = Math.min(fadeElapsedSec + dtSec, fadeDuration);
        }
        const fadeLinear = fadeDuration > 0 ? fadeElapsedSec / fadeDuration : 1;
        const fadeEased = 1 - Math.pow(1 - fadeLinear, 3);

        const colorRate = snapColor
          ? 1
          : dtSec > 0
            ? 1 - Math.exp(-18 * dtSec)
            : 0;
        const target = targetColorRef.current;
        const current = currentColorRef.current;
        if (
          Math.abs(target[0] - current[0]) > 0.001 ||
          Math.abs(target[1] - current[1]) > 0.001 ||
          Math.abs(target[2] - current[2]) > 0.001
        ) {
          current[0] += (target[0] - current[0]) * colorRate;
          current[1] += (target[1] - current[1]) * colorRate;
          current[2] += (target[2] - current[2]) * colorRate;
        } else {
          current[0] = target[0];
          current[1] = target[1];
          current[2] = target[2];
        }

        let dirX = baseDir[0];
        let dirY = baseDir[1];

        if (cfg.followMouse && cfg.mouseInfluence > 0) {
          const mouseRate = 1 - Math.exp(-5 * dtSec);
          smoothMouseRef.current.x +=
            (mouseRef.current.x - smoothMouseRef.current.x) * mouseRate;
          smoothMouseRef.current.y +=
            (mouseRef.current.y - smoothMouseRef.current.y) * mouseRate;

          const mx = smoothMouseRef.current.x * width - anchor[0];
          const my = smoothMouseRef.current.y * height - anchor[1];
          const mLen = Math.hypot(mx, my);
          if (mLen > 0.0001) {
            const mixX =
              baseDir[0] * (1 - cfg.mouseInfluence) +
              (mx / mLen) * cfg.mouseInfluence;
            const mixY =
              baseDir[1] * (1 - cfg.mouseInfluence) +
              (my / mLen) * cfg.mouseInfluence;
            const mixLen = Math.hypot(mixX, mixY) || 1;
            dirX = mixX / mixLen;
            dirY = mixY / mixLen;
          }
        }

        gl.uniform1f(u.iTime, elapsedSec);
        gl.uniform2f(u.iResolution, width, height);
        gl.uniform2f(u.rayPos, anchor[0], anchor[1]);
        gl.uniform2f(u.finalRayDir, dirX, dirY);
        gl.uniform3f(u.raysColor, current[0], current[1], current[2]);
        gl.uniform1f(u.raysSpeed, cfg.raysSpeed);
        gl.uniform1f(u.invLightSpread, 1 / Math.max(cfg.lightSpread, 0.001));
        gl.uniform1f(u.maxRayDist, Math.max(width * cfg.rayLength, 1));
        gl.uniform1f(u.fadeDistPx, Math.max(width * cfg.fadeDistance, 1));
        gl.uniform1f(u.pulsating, cfg.pulsating ? 1 : 0);
        gl.uniform1f(u.saturation, cfg.saturation);
        gl.uniform1f(u.noiseAmount, cfg.noiseAmount);
        gl.uniform1f(u.distortion, cfg.distortion);
        gl.uniform1f(u.uFade, fadeEased);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const shouldKeepLooping = () => {
        const isFading = fadeElapsedSec < getFadeDuration();
        const isAnimating =
          !prefersReducedMotion && configRef.current.raysSpeed !== 0;
        return isFading || isAnimating;
      };

      const stopLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastFrameTs = null;
      };

      const tick = (now: number) => {
        if (cancelled || document.hidden || isContextLost) {
          rafId = null;
          lastFrameTs = null;
          return;
        }

        const dtSec =
          lastFrameTs === null
            ? 0
            : Math.min((now - lastFrameTs) * 0.001, 0.1);
        lastFrameTs = now;

        drawFrame(dtSec);

        if (shouldKeepLooping()) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
          lastFrameTs = null;
        }
      };

      const startLoop = () => {
        if (cancelled || document.hidden || isContextLost) return;
        if (!shouldKeepLooping()) {
          drawFrame(0);
          return;
        }
        if (rafId === null) {
          lastFrameTs = null;
          rafId = requestAnimationFrame(tick);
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
        if (!shouldKeepLooping()) {
          stopLoop();
          drawFrame(0);
        } else {
          startLoop();
        }
      };

      const handleResize = () => {
        if (cancelled || isContextLost) return;
        // Resizing canvas.width/height immediately clears the WebGL drawing
        // buffer, so repaint synchronously in the same turn to avoid any blank
        // frame flash during window drag or scrollbar changes.
        if (updatePlacement()) {
          drawFrame(0);
        }
      };

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        isContextLost = true;
        stopLoop();
      };

      const handleContextRestored = () => {
        isContextLost = false;
        if (initGlResources()) {
          gl.viewport(0, 0, width, height);
          drawFrame(0);
          startLoop();
        }
      };

      staticRedrawRef.current = () => {
        if (!shouldKeepLooping()) {
          drawFrame(0, true);
        }
      };

      updatePlacement();
      // Paint frame 0 (at uFade=0 when fading in) before attaching the canvas
      // to the DOM so it can never flash a bright or uninitialized frame.
      drawFrame(0);
      container.replaceChildren(canvas);

      const ro = new ResizeObserver(handleResize);
      ro.observe(container);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.addEventListener("change", handleReducedMotionChange);
      canvas.addEventListener("webglcontextlost", handleContextLost);
      canvas.addEventListener("webglcontextrestored", handleContextRestored);

      if (shouldKeepLooping()) {
        startLoop();
      }

      cleanupGl = () => {
        staticRedrawRef.current = null;
        stopLoop();
        ro.disconnect();
        document.removeEventListener(
          "visibilitychange",
          handleVisibilityChange,
        );
        reducedMotionQuery.removeEventListener(
          "change",
          handleReducedMotionChange,
        );
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        canvas.removeEventListener("webglcontextrestored", handleContextRestored);

        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        if (canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      };
    };

    if (!deferInit) {
      startWebGL();
    } else {
      // Wait briefly past initial paint and hydration so GPU context creation
      // never contends with cold-launch entrance frames, then fade in.
      initTimer = window.setTimeout(() => {
        if (cancelled) return;
        const win = window as Window & {
          requestIdleCallback?: (
            cb: () => void,
            opts?: { timeout: number },
          ) => number;
        };
        if (typeof win.requestIdleCallback === "function") {
          idleId = win.requestIdleCallback(startWebGL, { timeout: 600 });
        } else {
          startWebGL();
        }
      }, 200);
    }

    return () => {
      cancelled = true;
      if (initTimer !== null) clearTimeout(initTimer);
      if (idleId !== null) {
        const win = window as Window & {
          cancelIdleCallback?: (id: number) => void;
        };
        win.cancelIdleCallback?.(idleId);
      }
      cleanupGl?.();
    };
  }, [fadeIn, deferInit]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full h-full pointer-events-none z-[3] overflow-hidden relative opacity-50 dark:opacity-100 transition-opacity duration-150 ease-out",
        className,
      )}
    />
  );
};

export default LightRays;
