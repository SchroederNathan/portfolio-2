"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

const COLORS = ["#e94560", "#0f3460", "#533483", "#16213e", "#e94560"];
const CONNECTION_DIST = 80;
const CONNECTION_DIST_SQ = CONNECTION_DIST * CONNECTION_DIST;
const ATTRACT_DIST = 150;
const ATTRACT_DIST_SQ = ATTRACT_DIST * ATTRACT_DIST;

const ParticleEffects = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const sizeRef = useRef({ width: 0, height: 0, left: 0, top: 0 });
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const spawnParticles = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        const maxLife = Math.random() * 60 + 40;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 3 + 1,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          life: 0,
          maxLife,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
      };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const spawnAmbient = () => {
      const { width, height } = sizeRef.current;
      const x = Math.random() * width;
      const y = Math.random() * height;
      const maxLife = Math.random() * 120 + 80;
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 1,
        life: 0,
        maxLife,
      });
    };

    for (let i = 0; i < 40; i++) spawnAmbient();

    let ambientTimer = 0;

    const loop = () => {
      if (document.hidden) {
        animFrameRef.current = 0;
        return;
      }

      const { width: w, height: h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      ambientTimer++;
      if (ambientTimer % 4 === 0 && particlesRef.current.length < 300) {
        spawnAmbient();
      }

      const m = mouseRef.current;
      if (m.active) {
        spawnParticles(m.x, m.y, 3);
      }

      const particles = particlesRef.current;

      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        const pi = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const pj = particles[j];
          const dx = pi.x - pj.x;
          const dy = pi.y - pj.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < CONNECTION_DIST_SQ) {
            const dist = Math.sqrt(distSq);
            const lineAlpha =
              (1 - dist / CONNECTION_DIST) *
              Math.min(pi.alpha, pj.alpha) *
              0.15;
            ctx.strokeStyle = `rgba(233, 69, 96, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(pi.x, pi.y);
            ctx.lineTo(pj.x, pj.y);
            ctx.stroke();
          }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.alpha = 1 - p.life / p.maxLife;

        if (m.active) {
          const dx = m.x - p.x;
          const dy = m.y - p.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < ATTRACT_DIST_SQ && distSq > 1) {
            const dist = Math.sqrt(distSq);
            p.vx += (dx / dist) * 0.15;
            p.vy += (dy / dist) * 0.15;
          }
        }

        p.vx *= 0.98;
        p.vy *= 0.98;
        p.x += p.vx;
        p.y += p.vy;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animFrameRef.current = requestAnimationFrame(loop);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = 0;
        }
      } else if (!animFrameRef.current) {
        animFrameRef.current = requestAnimationFrame(loop);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="w-full rounded-xl bg-foreground/5 shadow-[inset_0_1px_0.25px_0.25px_rgba(255,255,255,0.1),0_10px_8px_rgba(0,0,0,0.04),0_4px_3px_rgba(0,0,0,0.1)] overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair"
          style={{ height: 450 }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        />
      </div>
      <p className="text-muted text-xs text-center">
        Move your cursor over the canvas to attract and spawn particles
      </p>
    </div>
  );
};

export default ParticleEffects;
