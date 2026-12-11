import { CrystalAtlas, SPRITE_SIZE } from "./crystal-atlas";
import { ContourField, sampleContourAt, TextContourSpan } from "./text-contours";

export interface FallingFlake {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  z: number;
  layer: 0 | 1 | 2;
  radius: number;
  spriteIndex: number;
  spin: number;
  spinSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  flutterPhase: number;
  flutterFreq: number;
  flutterAmp: number;
  baseSpeed: number;
  opacity: number;
  canCatch: boolean;
  catchCooldown: number;
  glintStrength: number;
}

export interface CaughtFlake {
  spanId: number;
  span: TextContourSpan;
  docX: number;
  baseDocY: number;
  startOffsetY: number;
  stackLift: number;
  slope: number;
  slideBudget: number;
  radius: number;
  spriteIndex: number;
  spin: number;
  targetSpin: number;
  age: number;
  settleDuration: number;
  restDuration: number;
  meltDuration: number;
  maxOpacity: number;
  capHalfWidth: number;
  capHeight: number;
  /** Subtle asymmetric drift skew (-0.25..0.25) so every snow cap looks hand-settled. */
  driftSkew: number;
  sparklePhase: number;
  spawnedDroplet: boolean;
  canSpawnDroplet: boolean;
  scrollContainer: HTMLElement | null;
}

export interface MeltDroplet {
  docX: number;
  docY: number;
  startDocX: number;
  startDocY: number;
  driftX: number;
  maxDrop: number;
  radius: number;
  age: number;
  duration: number;
  opacity: number;
  scrollContainer: HTMLElement | null;
}

export interface FrostSpark {
  docX: number;
  docY: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  duration: number;
  opacity: number;
}

export interface PointerState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const MAX_CAUGHT_FLAKES = 38;
const MAX_DROPLETS = 10;
const MAX_SPARKS = 28;
const POINTER_WAKE_RADIUS = 115;

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t: number): number {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickSpriteForLayer(layer: 0 | 1 | 2): { spriteIndex: number; radius: number } {
  const r = Math.random();
  if (layer === 0) {
    if (r < 0.84) {
      return { spriteIndex: Math.floor(Math.random() * 3), radius: rand(0.95, 2.2) };
    }
    return { spriteIndex: 13 + Math.floor(Math.random() * 3), radius: rand(1.4, 2.3) };
  }

  if (layer === 1) {
    if (r < 0.44) {
      return { spriteIndex: 13 + Math.floor(Math.random() * 3), radius: rand(1.8, 3.2) };
    }
    if (r < 0.82) {
      return { spriteIndex: 3 + Math.floor(Math.random() * 4), radius: rand(1.9, 3.3) };
    }
    return { spriteIndex: 7 + Math.floor(Math.random() * 6), radius: rand(2.4, 3.7) };
  }

  if (r < 0.36) {
    return { spriteIndex: 13 + Math.floor(Math.random() * 3), radius: rand(2.1, 3.6) };
  }
  if (r < 0.72) {
    return { spriteIndex: 3 + Math.floor(Math.random() * 4), radius: rand(2.2, 3.9) };
  }
  const isHero = Math.random() < 0.28;
  return {
    spriteIndex: 7 + Math.floor(Math.random() * 6),
    radius: isHero ? rand(4.1, 5.4) : rand(2.9, 4.1),
  };
}

function createFlake(
  layer: 0 | 1 | 2,
  width: number,
  height: number,
  spawnAnywhereY: boolean,
): FallingFlake {
  const z =
    layer === 0
      ? rand(0.08, 0.35)
      : layer === 1
        ? rand(0.36, 0.67)
        : rand(0.68, 1.0);

  const { spriteIndex, radius } = pickSpriteForLayer(layer);
  const x = rand(-24, width + 24);
  const y = spawnAnywhereY ? rand(-24, height + 12) : rand(-44, -6);

  const baseSpeed =
    layer === 0
      ? rand(11, 20)
      : layer === 1
        ? rand(21, 34)
        : rand(28, 44) * (0.85 + (radius / 5.4) * 0.22);

  const opacity =
    layer === 0
      ? rand(0.18, 0.42)
      : layer === 1
        ? rand(0.34, 0.64)
        : rand(0.54, 0.88);

  const canCatch = layer === 2 || (layer === 1 && Math.random() < 0.62);

  return {
    x,
    y,
    prevX: x,
    prevY: y,
    vx: 0,
    vy: baseSpeed,
    z,
    layer,
    radius,
    spriteIndex,
    spin: rand(0, Math.PI * 2),
    spinSpeed: rand(-0.65, 0.65) * (layer === 0 ? 0.35 : 1),
    tiltPhase: rand(0, Math.PI * 2),
    tiltSpeed: rand(0.7, 1.85),
    flutterPhase: rand(0, Math.PI * 2),
    flutterFreq: rand(0.55, 1.35),
    flutterAmp: layer === 0 ? rand(3, 8) : layer === 1 ? rand(7, 15) : rand(10, 21),
    baseSpeed,
    opacity,
    canCatch,
    catchCooldown: 0,
    glintStrength: spriteIndex >= 3 && spriteIndex <= 12 ? rand(0.12, 0.28) : 0,
  };
}

export class SnowSimulation {
  private flakes: FallingFlake[] = [];
  private caught: CaughtFlake[] = [];
  private droplets: MeltDroplet[] = [];
  private sparks: FrostSpark[] = [];
  private contourField: ContourField = {
    spans: [],
    buckets: new Map(),
    bucketSize: 64,
  };
  private width = 1280;
  private height = 800;
  private elapsed = 0;
  private lastScrollY = 0;

  constructor(width: number, height: number) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.lastScrollY = typeof window !== "undefined" ? window.scrollY : 0;
    this.populateFlakes();
  }

  resize(width: number, height: number) {
    const prevW = this.width;
    const prevH = this.height;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);

    if (prevW > 0 && prevH > 0) {
      const sx = this.width / prevW;
      const sy = this.height / prevH;
      for (const f of this.flakes) {
        f.x *= sx;
        f.y *= sy;
        f.prevX = f.x;
        f.prevY = f.y;
      }
    }

    this.rebalanceFlakeCount();
  }

  setContourField(field: ContourField) {
    this.contourField = field;

    // Re-bind surviving caught flakes to matching contours or gently release them.
    const nextCaught: CaughtFlake[] = [];
    for (const c of this.caught) {
      const matched = this.findNearestSpanAt(c.docX, c.baseDocY, 14);
      if (matched) {
        c.span = matched.span;
        c.spanId = matched.span.id;
        c.baseDocY = matched.sample.y;
        c.slope = matched.sample.slope;
        c.scrollContainer = matched.span.scrollContainer;
        nextCaught.push(c);
      } else {
        this.releaseCaughtToFalling(c, 0, -6);
      }
    }
    this.caught = nextCaught;
  }

  releaseForContainer(container: HTMLElement, impulseX = 0) {
    if (this.caught.length === 0 && this.droplets.length === 0) return;

    const remaining: CaughtFlake[] = [];
    for (const c of this.caught) {
      if (c.scrollContainer === container) {
        this.releaseCaughtToFalling(c, impulseX, -8);
      } else {
        remaining.push(c);
      }
    }
    this.caught = remaining;
    this.droplets = this.droplets.filter((d) => d.scrollContainer !== container);
  }

  releaseAllCaught() {
    for (const c of this.caught) {
      this.releaseCaughtToFalling(c, rand(-14, 14), rand(-14, -4));
    }
    this.caught = [];
    this.droplets = [];
  }

  seedReducedMotionScene() {
    this.caught = [];
    this.droplets = [];
    this.sparks = [];

    const scrollY = window.scrollY;
    const prominentSpans = this.contourField.spans.filter(
      (s) => s.isProminent && s.docMaxY >= scrollY && s.docMinY <= scrollY + this.height,
    );

    let seeded = 0;
    for (const span of prominentSpans) {
      if (seeded >= 7) break;
      const width = span.docRight - span.docLeft;
      const candidates = span.fontSize >= 28 ? 4 : 2;
      for (let k = 0; k < candidates && seeded < 7; k++) {
        const probeX = span.docLeft + width * ((k + 0.35 + ((seeded * 17) % 10) * 0.03) / candidates);
        const sample = sampleContourAt(span, probeX);
        if (!sample || Math.abs(sample.slope) > 0.7) continue;

        const radius = span.fontSize >= 28 ? 4.4 : 3.2;
        this.caught.push({
          spanId: span.id,
          span,
          docX: probeX,
          baseDocY: sample.y,
          startOffsetY: 0,
          stackLift: 0,
          slope: sample.slope,
          slideBudget: 0,
          radius,
          spriteIndex: 7 + (seeded % 6),
          spin: Math.atan(sample.slope) * 0.5,
          targetSpin: Math.atan(sample.slope) * 0.5,
          age: 1.4,
          settleDuration: 0.45,
          restDuration: 6.0,
          meltDuration: 4.0,
          maxOpacity: 0.88,
          capHalfWidth: clamp(radius * 1.25, 2.8, 6.2),
          capHeight: clamp(span.fontSize * 0.08, 1.5, 2.9),
          driftSkew: ((seeded % 3) - 1) * 0.14,
          sparklePhase: seeded * 1.7,
          spawnedDroplet: true,
          canSpawnDroplet: false,
          scrollContainer: span.scrollContainer,
        });
        seeded++;
      }
    }
  }

  step(dt: number, pointer: PointerState, scrollX: number, scrollY: number) {
    const safeDt = Math.min(dt, 0.05);
    this.elapsed += safeDt;

    const deltaScrollY = scrollY - this.lastScrollY;
    this.lastScrollY = scrollY;

    const pointerSpeed = Math.hypot(pointer.vx, pointer.vy);
    const gustStrength = this.sampleGlobalGust(this.elapsed);

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      f.prevX = f.x;
      f.prevY = f.y;

      if (f.catchCooldown > 0) {
        f.catchCooldown = Math.max(0, f.catchCooldown - safeDt);
      }

      if (deltaScrollY !== 0) {
        const parallax = f.layer === 0 ? 0.14 : f.layer === 1 ? 0.42 : 0.78;
        f.y -= deltaScrollY * parallax;
        f.prevY = f.y;
      }

      const windX = this.sampleWind(f.x, f.y, this.elapsed, gustStrength) * (0.45 + f.z * 0.75);
      const flutterX =
        Math.sin(this.elapsed * f.flutterFreq + f.flutterPhase) * f.flutterAmp +
        Math.cos(this.elapsed * f.tiltSpeed * 0.7 + f.tiltPhase) * (f.flutterAmp * 0.35);

      const targetVx = windX + flutterX;
      const targetVy = f.baseSpeed * (1 + Math.sin(this.elapsed * 0.6 + f.flutterPhase) * 0.1);

      const response = 1 - Math.exp(-3.2 * safeDt);
      f.vx += (targetVx - f.vx) * response;
      f.vy += (targetVy - f.vy) * response;

      if (pointer.active && pointerSpeed > 25 && f.layer > 0) {
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const distSq = dx * dx + dy * dy;
        const wakeR = POINTER_WAKE_RADIUS * (0.7 + f.z * 0.4);
        if (distSq < wakeR * wakeR && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const falloff = (1 - dist / wakeR) * (1 - dist / wakeR);
          const push = falloff * (f.layer === 2 ? 0.22 : 0.11);
          f.vx += clamp(pointer.vx * push, -140, 140) * safeDt * 14;
          f.vy += clamp(pointer.vy * push * 0.55 - falloff * 18, -80, 90) * safeDt * 14;
        }
      }

      f.x += f.vx * safeDt;
      f.y += f.vy * safeDt;
      f.spin += (f.spinSpeed + f.vx * 0.008) * safeDt;
      f.tiltPhase += f.tiltSpeed * safeDt;

      if (
        f.canCatch &&
        f.catchCooldown <= 0 &&
        f.vy > 4 &&
        this.caught.length < MAX_CAUGHT_FLAKES &&
        this.contourField.spans.length > 0 &&
        f.y > 4 &&
        f.y < this.height - 8
      ) {
        const didCatch = this.tryCatchFlake(f, scrollX, scrollY, gustStrength);
        if (didCatch) {
          this.respawnFlakeAtTop(f);
          continue;
        }
      }

      const margin = 36;
      if (f.x < -margin) {
        f.x = this.width + margin * 0.6;
        f.prevX = f.x;
      } else if (f.x > this.width + margin) {
        f.x = -margin * 0.6;
        f.prevX = f.x;
      }

      if (f.y > this.height + margin) {
        this.respawnFlakeAtTop(f);
      } else if (f.y < -margin * 2.2) {
        f.y = this.height + 12;
        f.prevY = f.y;
      }
    }

    for (let i = this.caught.length - 1; i >= 0; i--) {
      const c = this.caught[i];
      c.age += safeDt;

      const totalLife = c.settleDuration + c.restDuration + c.meltDuration;
      if (c.age >= totalLife) {
        this.caught.splice(i, 1);
        continue;
      }

      if (c.slideBudget > 0 && c.age < c.settleDuration * 1.4 && Math.abs(c.slope) > 0.16) {
        const dir = Math.sign(c.slope);
        const stepX = dir * Math.min(c.slideBudget, Math.abs(c.slope) * 4.5 * safeDt);
        const nextSample = sampleContourAt(c.span, c.docX + stepX);
        if (nextSample && Math.abs(nextSample.y - c.baseDocY) < 3.5) {
          c.docX += stepX;
          c.baseDocY = nextSample.y;
          c.slope = nextSample.slope;
          c.slideBudget -= Math.abs(stepX);
        } else {
          c.slideBudget = 0;
        }
      }

      if (pointer.active && pointerSpeed > 260) {
        const vx = c.docX - scrollX;
        const vy = c.baseDocY - c.stackLift - scrollY;
        const dx = vx - pointer.x;
        const dy = vy - pointer.y;
        const meltStart = c.settleDuration + c.restDuration;
        if (c.age < meltStart + c.meltDuration * 0.35 && dx * dx + dy * dy < 34 * 34) {
          this.releaseCaughtToFalling(
            c,
            clamp(pointer.vx * 0.18, -75, 75),
            clamp(pointer.vy * 0.1 - rand(14, 30), -55, 10),
          );
          this.spawnFrostSparks(c.docX, c.baseDocY - c.stackLift, 2);
          this.caught.splice(i, 1);
          continue;
        }
      }

      const meltStart = c.settleDuration + c.restDuration;
      if (
        !c.spawnedDroplet &&
        c.canSpawnDroplet &&
        this.droplets.length < MAX_DROPLETS &&
        c.age > meltStart + c.meltDuration * 0.36
      ) {
        c.spawnedDroplet = true;
        const edgeShift = (Math.abs(c.slope) > 0.1 ? Math.sign(c.slope) : Math.random() < 0.5 ? -1 : 1) *
          c.capHalfWidth * 0.42;
        const dropX = c.docX + edgeShift;
        const dropY = c.baseDocY + 0.5;
        this.droplets.push({
          docX: dropX,
          docY: dropY,
          startDocX: dropX,
          startDocY: dropY,
          driftX: edgeShift * 0.22,
          maxDrop: rand(4.2, Math.min(9.2, c.span.fontSize * 0.28)),
          radius: rand(1.0, 1.52),
          age: 0,
          duration: rand(2.1, 3.3),
          opacity: rand(0.68, 0.9),
          scrollContainer: c.scrollContainer,
        });
      }
    }

    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.age += safeDt;
      if (d.age >= d.duration) {
        this.droplets.splice(i, 1);
        continue;
      }
      const p = d.age / d.duration;
      const creep = easeInOutCubic(Math.min(1, p * 1.15));
      d.docX = d.startDocX + d.driftX * creep;
      d.docY = d.startDocY + d.maxDrop * creep;
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.age += safeDt;
      if (s.age >= s.duration) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vx *= Math.exp(-3.5 * safeDt);
      s.vy += 18 * safeDt;
      s.docX += s.vx * safeDt;
      s.docY += s.vy * safeDt;
    }
  }

  renderBackground(
    ctx: CanvasRenderingContext2D,
    atlas: CrystalAtlas,
    themeLightBlend: number,
    fadeAlpha: number,
  ) {
    ctx.clearRect(0, 0, this.width, this.height);
    if (fadeAlpha <= 0.002) return;

    this.drawAtmosphericVeil(ctx, themeLightBlend, fadeAlpha);

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      if (f.layer === 2) continue;
      this.drawFallingFlake(ctx, f, atlas, themeLightBlend, fadeAlpha);
    }
  }

  renderForeground(
    ctx: CanvasRenderingContext2D,
    atlas: CrystalAtlas,
    themeLightBlend: number,
    fadeAlpha: number,
    scrollX: number,
    scrollY: number,
  ) {
    ctx.clearRect(0, 0, this.width, this.height);
    if (fadeAlpha <= 0.002) return;

    for (let i = 0; i < this.caught.length; i++) {
      const c = this.caught[i];
      const viewY = c.baseDocY - scrollY;
      if (viewY < -30 || viewY > this.height + 30) continue;
      const viewX = c.docX - scrollX;
      if (viewX < -30 || viewX > this.width + 30) continue;

      this.drawCaughtFlake(ctx, c, atlas, themeLightBlend, fadeAlpha, scrollX, scrollY);
    }

    for (let i = 0; i < this.droplets.length; i++) {
      const d = this.droplets[i];
      const viewY = d.docY - scrollY;
      if (viewY < -16 || viewY > this.height + 16) continue;
      const viewX = d.docX - scrollX;
      if (viewX < -16 || viewX > this.width + 16) continue;

      this.drawMeltDroplet(ctx, d, themeLightBlend, fadeAlpha, scrollX, scrollY);
    }

    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      const viewX = s.docX - scrollX;
      const viewY = s.docY - scrollY;
      if (viewY < -10 || viewY > this.height + 10) continue;

      const t = s.age / s.duration;
      const a = (1 - t) * (1 - t) * s.opacity * fadeAlpha;
      if (a <= 0.004) continue;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle =
        themeLightBlend > 0.5 ? "rgba(120, 146, 178, 0.9)" : "rgba(240, 247, 255, 0.95)";
      ctx.beginPath();
      ctx.arc(viewX, viewY, s.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      if (f.layer !== 2) continue;
      this.drawFallingFlake(ctx, f, atlas, themeLightBlend, fadeAlpha);
    }
  }

  private populateFlakes() {
    this.flakes = [];
    const counts = this.getTargetCounts();
    for (let i = 0; i < counts.far; i++) {
      this.flakes.push(createFlake(0, this.width, this.height, true));
    }
    for (let i = 0; i < counts.mid; i++) {
      this.flakes.push(createFlake(1, this.width, this.height, true));
    }
    for (let i = 0; i < counts.near; i++) {
      this.flakes.push(createFlake(2, this.width, this.height, true));
    }
  }

  private getTargetCounts(): { far: number; mid: number; near: number } {
    const areaFactor = clamp((this.width * this.height) / (1440 * 900), 0.48, 1.45);
    return {
      far: Math.round(58 * areaFactor),
      mid: Math.round(44 * areaFactor),
      near: Math.round(46 * areaFactor),
    };
  }

  private rebalanceFlakeCount() {
    const targets = this.getTargetCounts();
    const layers: Array<0 | 1 | 2> = [0, 1, 2];
    const targetByLayer = [targets.far, targets.mid, targets.near];

    for (const layer of layers) {
      const current = this.flakes.filter((f) => f.layer === layer);
      const diff = targetByLayer[layer] - current.length;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          this.flakes.push(createFlake(layer, this.width, this.height, true));
        }
      } else if (diff < 0) {
        let toRemove = -diff;
        this.flakes = this.flakes.filter((f) => {
          if (f.layer === layer && toRemove > 0) {
            toRemove--;
            return false;
          }
          return true;
        });
      }
    }
  }

  private respawnFlakeAtTop(f: FallingFlake) {
    const fresh = createFlake(f.layer, this.width, this.height, false);
    f.x = fresh.x;
    f.y = fresh.y;
    f.prevX = fresh.x;
    f.prevY = fresh.y;
    f.vx = fresh.vx;
    f.vy = fresh.vy;
    f.z = fresh.z;
    f.radius = fresh.radius;
    f.spriteIndex = fresh.spriteIndex;
    f.spin = fresh.spin;
    f.spinSpeed = fresh.spinSpeed;
    f.tiltPhase = fresh.tiltPhase;
    f.tiltSpeed = fresh.tiltSpeed;
    f.flutterPhase = fresh.flutterPhase;
    f.flutterFreq = fresh.flutterFreq;
    f.flutterAmp = fresh.flutterAmp;
    f.baseSpeed = fresh.baseSpeed;
    f.opacity = fresh.opacity;
    f.canCatch = fresh.canCatch;
    f.catchCooldown = 0;
    f.glintStrength = fresh.glintStrength;
  }

  private sampleGlobalGust(t: number): number {
    const wave = Math.sin(t * 0.28) * 0.5 + Math.sin(t * 0.13 + 1.4) * 0.5;
    const swell = Math.pow(Math.max(0, Math.sin(t * 0.19 + 0.5)), 4);
    return wave * 11 + swell * 18;
  }

  private sampleWind(x: number, y: number, t: number, globalGust: number): number {
    const nx = x * 0.0022;
    const ny = y * 0.0028;
    const eddy =
      Math.sin(nx * 2.1 + t * 0.42 + Math.cos(ny * 1.7 - t * 0.24)) * 9.5 +
      Math.cos(ny * 2.6 - t * 0.31 + nx * 1.3) * 5.5;
    return globalGust + eddy;
  }

  private findNearestSpanAt(
    docX: number,
    docY: number,
    maxVerticalDiff: number,
  ): { span: TextContourSpan; sample: { y: number; slope: number; weight: number } } | null {
    const bucket = Math.floor(docY / this.contourField.bucketSize);
    let best: {
      span: TextContourSpan;
      sample: { y: number; slope: number; weight: number };
      dist: number;
    } | null = null;

    for (let b = bucket - 1; b <= bucket + 1; b++) {
      const list = this.contourField.buckets.get(b);
      if (!list) continue;
      for (const span of list) {
        if (docX < span.docLeft || docX > span.docRight) continue;
        const sample = sampleContourAt(span, docX);
        if (!sample) continue;
        const dist = Math.abs(sample.y - docY);
        if (dist <= maxVerticalDiff && (!best || dist < best.dist)) {
          best = { span, sample, dist };
        }
      }
    }

    return best ? { span: best.span, sample: best.sample } : null;
  }

  private computeLocalStackLift(spanId: number, docX: number, maxCap: number): {
    lift: number;
    neighbors: number;
  } {
    let lift = 0;
    let neighbors = 0;
    for (let i = 0; i < this.caught.length; i++) {
      const c = this.caught[i];
      if (c.spanId !== spanId) continue;
      const dx = Math.abs(c.docX - docX);
      if (dx < 8.5) {
        neighbors++;
        const meltStart = c.settleDuration + c.restDuration;
        const meltFactor =
          c.age > meltStart ? 1 - clamp((c.age - meltStart) / c.meltDuration, 0, 1) : 1;
        const gaussian = Math.exp(-(dx * dx) / 16);
        lift += c.capHeight * 0.58 * gaussian * meltFactor;
      }
    }
    return { lift: Math.min(lift, maxCap), neighbors };
  }

  private tryCatchFlake(
    f: FallingFlake,
    scrollX: number,
    scrollY: number,
    gustStrength: number,
  ): boolean {
    const prevDocY = f.prevY + scrollY;
    const nextDocY = f.y + scrollY;
    const docX = f.x + scrollX;

    const bStart = Math.floor((Math.min(prevDocY, nextDocY) - 6) / this.contourField.bucketSize);
    const bEnd = Math.floor((Math.max(prevDocY, nextDocY) + 6) / this.contourField.bucketSize);

    for (let b = bStart; b <= bEnd; b++) {
      const spans = this.contourField.buckets.get(b);
      if (!spans) continue;

      for (let s = 0; s < spans.length; s++) {
        const span = spans[s];
        if (docX < span.docLeft || docX > span.docRight) continue;
        if (nextDocY < span.docMinY - 6 || prevDocY > span.docMaxY + 4) continue;

        const sample = sampleContourAt(span, docX);
        if (!sample) continue;

        const maxStack = clamp(span.fontSize * 0.085, 1.2, 3.0);
        const { lift, neighbors } = this.computeLocalStackLift(span.id, docX, maxStack);
        const targetY = sample.y - lift;

        if (prevDocY <= targetY + 2.5 && nextDocY >= targetY - 1.2) {
          // Flat and gently curved crests catch snow; steep vertical edges let flakes slip by.
          const slopeFactor = Math.exp(-sample.slope * sample.slope * 1.45);
          const crowdFactor =
            neighbors >= 3 ? 0.06 : neighbors === 2 ? 0.25 : neighbors === 1 ? 0.55 : 1.0;
          const gustPenalty = clamp(1 - Math.abs(gustStrength) * 0.015, 0.55, 1);
          const globalSaturation = clamp(
            1 - (this.caught.length / MAX_CAUGHT_FLAKES) * 0.55,
            0.2,
            1,
          );

          const baseAffinity =
            sample.weight >= 0.85
              ? 0.86
              : sample.weight >= 0.6
                ? 0.56
                : sample.weight >= 0.35
                  ? 0.18
                  : 0.1;

          const catchChance =
            baseAffinity * slopeFactor * crowdFactor * gustPenalty * globalSaturation;

          if (Math.random() < catchChance) {
            const caughtRadius = clamp(
              f.radius * (span.fontSize >= 26 ? 0.98 : 0.76),
              2.1,
              span.fontSize >= 26 ? 4.8 : 3.3,
            );
            const targetAngle = Math.atan(sample.slope) * 0.65;
            const restDur =
              span.fontSize >= 26
                ? rand(6.0, 9.6)
                : span.isProminent
                  ? rand(4.8, 8.2)
                  : rand(3.0, 5.4);
            const meltDur =
              span.fontSize >= 26
                ? rand(4.0, 6.0)
                : span.isProminent
                  ? rand(3.4, 5.2)
                  : rand(2.4, 3.8);

            this.caught.push({
              spanId: span.id,
              span,
              docX,
              baseDocY: sample.y,
              startOffsetY: -Math.min(caughtRadius * 0.55, 2.2),
              stackLift: lift,
              slope: sample.slope,
              slideBudget: Math.abs(sample.slope) > 0.18 ? rand(0.6, 1.8) : 0,
              radius: caughtRadius,
              spriteIndex: f.spriteIndex,
              spin: f.spin,
              targetSpin: targetAngle,
              age: 0,
              settleDuration: rand(0.36, 0.54),
              restDuration: restDur,
              meltDuration: meltDur,
              maxOpacity: clamp(f.opacity * 1.12, 0.72, 0.96),
              capHalfWidth: clamp(
                caughtRadius * (span.fontSize >= 26 ? 1.45 : 1.15),
                2.4,
                span.fontSize >= 26 ? 6.8 : 4.2,
              ),
              capHeight: clamp(
                caughtRadius * (span.fontSize >= 26 ? 0.62 : 0.5),
                1.35,
                span.fontSize >= 26 ? 3.1 : 1.9,
              ),
              driftSkew: rand(-0.22, 0.22),
              sparklePhase: rand(0, Math.PI * 2),
              spawnedDroplet: false,
              canSpawnDroplet:
                span.isProminent && caughtRadius >= 2.5 && Math.random() < 0.52,
              scrollContainer: span.scrollContainer,
            });

            if (caughtRadius >= 3.4 && this.sparks.length < MAX_SPARKS) {
              this.spawnFrostSparks(docX, targetY, caughtRadius >= 4.6 ? 2 : 1);
            }
            return true;
          }

          // Passed this ledge without catching; brief cooldown avoids double-testing same line.
          f.catchCooldown = 0.22;
          return false;
        }
      }
    }

    return false;
  }

  private spawnFrostSparks(docX: number, docY: number, count: number) {
    for (let i = 0; i < count && this.sparks.length < MAX_SPARKS; i++) {
      this.sparks.push({
        docX: docX + rand(-2, 2),
        docY: docY + rand(-1.5, 0.5),
        vx: rand(-18, 18),
        vy: rand(-20, -6),
        radius: rand(0.55, 1.05),
        age: 0,
        duration: rand(0.45, 0.85),
        opacity: rand(0.45, 0.78),
      });
    }
  }

  private releaseCaughtToFalling(c: CaughtFlake, impulseX: number, impulseY: number) {
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const vx = c.docX - scrollX;
    const vy = c.baseDocY - c.stackLift - scrollY;
    if (vy < -20 || vy > this.height + 20) return;

    let candidate: FallingFlake | null = null;
    for (let i = 0; i < this.flakes.length; i++) {
      const f = this.flakes[i];
      if (f.layer !== 2) continue;
      if (f.y < 0) {
        candidate = f;
        break;
      }
      if (!candidate && f.y > this.height - 48) {
        candidate = f;
      }
    }

    if (candidate) {
      candidate.x = vx;
      candidate.y = vy;
      candidate.prevX = vx;
      candidate.prevY = vy;
      candidate.vx = impulseX + rand(-10, 10);
      candidate.vy = impulseY;
      candidate.radius = c.radius;
      candidate.spriteIndex = c.spriteIndex;
      candidate.catchCooldown = 0.9;
    }
  }

  private drawAtmosphericVeil(
    ctx: CanvasRenderingContext2D,
    themeLightBlend: number,
    fadeAlpha: number,
  ) {
    const driftX = Math.sin(this.elapsed * 0.14) * this.width * 0.05;
    const cx = this.width * 0.5 + driftX;
    const cy = -this.height * 0.16;
    const radius = Math.max(this.width * 0.72, this.height * 0.8);

    const darkAlpha = (1 - themeLightBlend) * fadeAlpha;
    if (darkAlpha > 0.005) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      const peak = 0.068 * darkAlpha;
      grad.addColorStop(0, `rgba(182, 206, 238, ${peak})`);
      grad.addColorStop(0.18, `rgba(170, 196, 230, ${peak * 0.74})`);
      grad.addColorStop(0.36, `rgba(154, 180, 216, ${peak * 0.44})`);
      grad.addColorStop(0.56, `rgba(138, 162, 198, ${peak * 0.2})`);
      grad.addColorStop(0.76, `rgba(124, 148, 184, ${peak * 0.065})`);
      grad.addColorStop(0.9, `rgba(116, 140, 176, ${peak * 0.015})`);
      grad.addColorStop(1, "rgba(116, 140, 176, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    const lightAlpha = themeLightBlend * fadeAlpha;
    if (lightAlpha > 0.005) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      const peak = 0.25 * lightAlpha;
      grad.addColorStop(0, `rgba(176, 198, 226, ${peak})`);
      grad.addColorStop(0.2, `rgba(186, 206, 232, ${peak * 0.72})`);
      grad.addColorStop(0.4, `rgba(196, 214, 236, ${peak * 0.42})`);
      grad.addColorStop(0.62, `rgba(206, 222, 240, ${peak * 0.18})`);
      grad.addColorStop(0.82, `rgba(214, 228, 244, ${peak * 0.05})`);
      grad.addColorStop(1, "rgba(214, 228, 244, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  private drawFallingFlake(
    ctx: CanvasRenderingContext2D,
    f: FallingFlake,
    atlas: CrystalAtlas,
    themeLightBlend: number,
    fadeAlpha: number,
  ) {
    const tiltCos = Math.cos(f.tiltPhase);
    const squashY = f.layer === 0 ? 1 : 0.58 + 0.42 * Math.abs(tiltCos);
    const glint =
      f.glintStrength > 0
        ? Math.pow(Math.max(0, 1 - Math.abs(tiltCos - 0.82) * 5.2), 3) * f.glintStrength
        : 0;

    const bottomFade = smoothstep(this.height + 16, this.height - 64, f.y);
    const alpha = clamp((f.opacity + glint) * fadeAlpha * bottomFade, 0, 1);
    if (alpha <= 0.004) return;

    const drawSize = f.radius * (SPRITE_SIZE / 21);
    const half = drawSize * 0.5;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.spin);
    if (squashY < 0.995) {
      ctx.scale(1, squashY);
    }

    if (themeLightBlend < 0.995) {
      ctx.globalAlpha = alpha * (1 - themeLightBlend);
      ctx.drawImage(atlas.dark[f.spriteIndex], -half, -half, drawSize, drawSize);
    }
    if (themeLightBlend > 0.005) {
      ctx.globalAlpha = alpha * themeLightBlend;
      ctx.drawImage(atlas.light[f.spriteIndex], -half, -half, drawSize, drawSize);
    }

    ctx.restore();
  }

  private drawCaughtFlake(
    ctx: CanvasRenderingContext2D,
    c: CaughtFlake,
    atlas: CrystalAtlas,
    themeLightBlend: number,
    fadeAlpha: number,
    scrollX: number,
    scrollY: number,
  ) {
    const settleT = easeOutCubic(c.age / c.settleDuration);
    const restT = clamp((c.age - c.settleDuration) / c.restDuration, 0, 1);
    const meltT = clamp(
      (c.age - c.settleDuration - c.restDuration) / c.meltDuration,
      0,
      1,
    );

    const meltEase = easeInOutCubic(meltT);
    const evaporateTail = 1 - easeInOutCubic(smoothstep(0.08, 1.0, meltT));
    const masterAlpha = c.maxOpacity * fadeAlpha * evaporateTail;
    if (masterAlpha <= 0.004) return;

    const viewX = c.docX - scrollX;
    const settleY = c.startOffsetY * (1 - settleT);
    const currentLift = c.stackLift * (1 - meltEase * 0.85);
    const anchorViewY = c.baseDocY - currentLift + settleY - scrollY;

    const cushionBuild = smoothstep(0.12, 0.95, settleT * 0.55 + restT * 0.55);
    if (cushionBuild > 0.01) {
      this.drawContourCushion(
        ctx,
        c,
        cushionBuild,
        meltT,
        meltEase,
        masterAlpha,
        themeLightBlend,
        scrollX,
        scrollY,
        currentLift,
      );
    }

    const crystalDissolve = 1 - smoothstep(0.0, 0.62, meltT);
    const crystalAlpha = masterAlpha * (1 - restT * 0.24) * crystalDissolve;
    if (crystalAlpha > 0.008) {
      const scaleX = 1 + restT * 0.1 + meltEase * 0.16;
      const scaleY = (0.95 - settleT * 0.24 - restT * 0.16) * (1 - meltEase * 0.62);
      const angle = c.spin + (c.targetSpin - c.spin) * settleT;
      const drawSize = c.radius * (SPRITE_SIZE / 21);
      const half = drawSize * 0.5;
      const crystalCenterY = anchorViewY - c.radius * 0.22 * Math.max(0.2, scaleY);

      ctx.save();
      ctx.translate(viewX, crystalCenterY);
      ctx.rotate(angle);
      ctx.scale(scaleX, Math.max(0.14, scaleY));

      // In light mode, caught snow sits directly against dark text, so blend brighter snow white
      // with a faint cool slate shadow rim so it remains luminous both over ink and against #f8f9fa.
      const spriteLightMix = themeLightBlend * 0.45;
      if (spriteLightMix < 0.995) {
        ctx.globalAlpha = crystalAlpha * (1 - spriteLightMix);
        ctx.drawImage(atlas.dark[c.spriteIndex], -half, -half, drawSize, drawSize);
      }
      if (spriteLightMix > 0.005) {
        ctx.globalAlpha = crystalAlpha * spriteLightMix;
        ctx.drawImage(atlas.light[c.spriteIndex], -half, -half, drawSize, drawSize);
      }
      ctx.restore();
    }
  }

  private drawContourCushion(
    ctx: CanvasRenderingContext2D,
    c: CaughtFlake,
    cushionBuild: number,
    meltT: number,
    meltEase: number,
    masterAlpha: number,
    themeLightBlend: number,
    scrollX: number,
    scrollY: number,
    currentLift: number,
  ) {
    // Melt spreads the puddle slightly early in thaw, then draws inward as it evaporates.
    const spreadFactor = 1 + Math.sin(meltT * Math.PI) * 0.16 - meltT * meltT * 0.48;
    const halfW = Math.max(1.6, c.capHalfWidth * spreadFactor);
    const heightPx = Math.max(
      0.35,
      c.capHeight * cushionBuild * (1 - meltEase * 0.84),
    );

    // Clamp cushion laterally to the actual contiguous ink of this glyph so snow never floats in mid-air.
    const step = 1.0;
    const basePoints: Array<{ x: number; y: number }> = [];
    const maxStepJump = Math.max(3.2, c.span.fontSize * 0.14);

    const centerSample = sampleContourAt(c.span, c.docX);
    const centerY = centerSample ? centerSample.y : c.baseDocY;

    const leftPts: Array<{ x: number; y: number }> = [];
    let prevY = centerY;
    for (let dx = -step; dx >= -halfW; dx -= step) {
      const s = sampleContourAt(c.span, c.docX + dx);
      if (!s || Math.abs(s.y - prevY) > maxStepJump) break;
      leftPts.push({ x: c.docX + dx, y: s.y });
      prevY = s.y;
    }
    for (let i = leftPts.length - 1; i >= 0; i--) {
      basePoints.push(leftPts[i]);
    }
    basePoints.push({ x: c.docX, y: centerY });

    prevY = centerY;
    for (let dx = step; dx <= halfW; dx += step) {
      const s = sampleContourAt(c.span, c.docX + dx);
      if (!s || Math.abs(s.y - prevY) > maxStepJump) break;
      basePoints.push({ x: c.docX + dx, y: s.y });
      prevY = s.y;
    }

    if (basePoints.length < 2) return;

    const minX = basePoints[0].x;
    const maxX = basePoints[basePoints.length - 1].x;
    const spanW = Math.max(1.5, maxX - minX);
    const midX = (minX + maxX) * 0.5;

    ctx.save();

    // Whisper-soft contact seam in dark mode so white snow reads as sitting ON #ededed ink
    const darkMix = 1 - themeLightBlend;
    if (darkMix > 0.1) {
      ctx.beginPath();
      for (let i = 0; i < basePoints.length; i++) {
        const pt = basePoints[i];
        const vx = pt.x - scrollX;
        const vy = pt.y - currentLift + 1.2 - scrollY;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = `rgba(6, 12, 22, ${0.52 * darkMix * masterAlpha * cushionBuild * (1 - meltEase * 0.45)})`;
      ctx.lineWidth = 1.45;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Organic snow-drift dome profile with subtle natural asymmetry
    const computeArch = (u: number): number => {
      const clampedU = clamp(u, -1, 1);
      const skewed = clamp(clampedU - c.driftSkew * (1 - clampedU * clampedU), -1, 1);
      const baseArch = Math.pow(Math.max(0, Math.cos(skewed * Math.PI * 0.5)), 1.22);
      const ripple = 1 + Math.sin(clampedU * Math.PI * 2 + c.sparklePhase) * 0.08;
      return baseArch * ripple;
    };

    // Nestle deeper onto dark ink in light mode so bright white frost contrasts directly on #0A0A0A
    const nestleDepth = 0.85 + themeLightBlend * 0.85 * (1 - meltEase * 0.4);

    ctx.beginPath();

    for (let i = 0; i < basePoints.length; i++) {
      const pt = basePoints[i];
      const u = (pt.x - midX) / (spanW * 0.5);
      const arch = computeArch(u);
      const vx = pt.x - scrollX;
      const vy = pt.y - currentLift - arch * heightPx - scrollY;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }

    for (let i = basePoints.length - 1; i >= 0; i--) {
      const pt = basePoints[i];
      const u = (pt.x - midX) / (spanW * 0.5);
      const edgeTaper = Math.pow(Math.max(0, Math.cos(clamp(u, -1, 1) * Math.PI * 0.5)), 0.55);
      const vx = pt.x - scrollX;
      const vy = pt.y - currentLift + nestleDepth * edgeTaper - scrollY;
      ctx.lineTo(vx, vy);
    }
    ctx.closePath();

    const peakViewX = midX - scrollX;
    const peakViewY = centerY - currentLift - heightPx - scrollY;
    const baseViewY = centerY - currentLift + nestleDepth - scrollY;
    const grad = ctx.createLinearGradient(peakViewX, peakViewY, peakViewX, baseViewY);

    const glassy = smoothstep(0.1, 0.85, meltT);
    const fillAlpha = masterAlpha * cushionBuild * (0.92 - glassy * 0.32);

    if (themeLightBlend < 0.5) {
      grad.addColorStop(
        0,
        `rgba(${Math.round(252 - glassy * 22)}, ${Math.round(254 - glassy * 10)}, 255, ${fillAlpha})`,
      );
      grad.addColorStop(
        0.68,
        `rgba(${Math.round(218 - glassy * 22)}, ${Math.round(234 - glassy * 10)}, 252, ${fillAlpha * 0.9})`,
      );
      grad.addColorStop(
        1,
        `rgba(${Math.round(170 - glassy * 20)}, ${Math.round(198 - glassy * 10)}, 236, ${fillAlpha * 0.76})`,
      );
    } else {
      grad.addColorStop(
        0,
        `rgba(255, 255, 255, ${clamp(fillAlpha * 1.1, 0, 0.98)})`,
      );
      grad.addColorStop(
        0.58,
        `rgba(242, 248, 255, ${clamp(fillAlpha * 1.02, 0, 0.95)})`,
      );
      grad.addColorStop(
        1,
        `rgba(${Math.round(192 - glassy * 30)}, ${Math.round(212 - glassy * 20)}, ${Math.round(236 - glassy * 8)}, ${fillAlpha * 0.92})`,
      );
    }

    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp glacial-slate contour rim along the upper snow dome only in light mode
    if (themeLightBlend > 0.15) {
      ctx.beginPath();
      for (let i = 0; i < basePoints.length; i++) {
        const pt = basePoints[i];
        const u = (pt.x - midX) / (spanW * 0.5);
        const arch = computeArch(u);
        const vx = pt.x - scrollX;
        const vy = pt.y - currentLift - arch * heightPx - scrollY;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle = `rgba(98, 126, 162, ${0.58 * themeLightBlend * masterAlpha * cushionBuild})`;
      ctx.lineWidth = 0.8;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    // Subtle fleeting ice-crystal sparkle while fresh snow rests
    if (meltT < 0.25 && c.span.isProminent) {
      const shimmer = Math.pow(
        Math.max(0, Math.sin(this.elapsed * 2.1 + c.sparklePhase)),
        6,
      );
      if (shimmer > 0.18) {
        const sparkIdx = Math.floor(basePoints.length * (0.45 + c.driftSkew * 0.4));
        const sp = basePoints[clamp(sparkIdx, 0, basePoints.length - 1)];
        const u = (sp.x - midX) / (spanW * 0.5);
        const sx = sp.x - scrollX;
        const sy = sp.y - currentLift - computeArch(u) * heightPx * 0.82 - scrollY;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * shimmer * masterAlpha * (1 - meltT * 4)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wet specular glint along the melting snow crest
    const glintWave = Math.sin(meltT * Math.PI) * smoothstep(0.06, 0.32, meltT);
    if (glintWave > 0.05 && basePoints.length >= 3) {
      ctx.beginPath();
      const startIdx = Math.max(0, Math.floor(basePoints.length * 0.16));
      const endIdx = Math.min(basePoints.length - 1, Math.ceil(basePoints.length * 0.84));
      for (let i = startIdx; i <= endIdx; i++) {
        const pt = basePoints[i];
        const u = (pt.x - midX) / (spanW * 0.5);
        const arch = computeArch(u);
        const vx = pt.x - scrollX;
        const vy = pt.y - currentLift - arch * heightPx * 0.72 - scrollY;
        if (i === startIdx) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.strokeStyle =
        themeLightBlend > 0.5
          ? `rgba(255, 255, 255, ${0.9 * glintWave * masterAlpha})`
          : `rgba(240, 250, 255, ${0.78 * glintWave * masterAlpha})`;
      ctx.lineWidth = 0.95;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawMeltDroplet(
    ctx: CanvasRenderingContext2D,
    d: MeltDroplet,
    themeLightBlend: number,
    fadeAlpha: number,
    scrollX: number,
    scrollY: number,
  ) {
    const p = d.age / d.duration;
    const alpha =
      smoothstep(0, 0.18, p) * (1 - smoothstep(0.62, 1.0, p)) * d.opacity * fadeAlpha;
    if (alpha <= 0.005) return;

    const vx = d.docX - scrollX;
    const vy = d.docY - scrollY;
    const startVx = d.startDocX - scrollX;
    const startVy = d.startDocY - scrollY;

    ctx.save();

    if (Math.hypot(vx - startVx, vy - startVy) > 0.8) {
      const trailGrad = ctx.createLinearGradient(startVx, startVy, vx, vy);
      if (themeLightBlend > 0.5) {
        trailGrad.addColorStop(0, "rgba(130, 156, 188, 0)");
        trailGrad.addColorStop(1, `rgba(130, 156, 188, ${alpha * 0.28})`);
      } else {
        trailGrad.addColorStop(0, "rgba(204, 228, 255, 0)");
        trailGrad.addColorStop(1, `rgba(204, 228, 255, ${alpha * 0.26})`);
      }
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = d.radius * 0.75;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(startVx, startVy);
      ctx.lineTo(vx, vy);
      ctx.stroke();
    }

    const r = d.radius * (1 - p * 0.28);
    ctx.beginPath();
    ctx.moveTo(vx, vy - r * 1.45);
    ctx.bezierCurveTo(
      vx + r * 0.95,
      vy - r * 0.25,
      vx + r * 0.95,
      vy + r * 0.9,
      vx,
      vy + r * 1.05,
    );
    ctx.bezierCurveTo(
      vx - r * 0.95,
      vy + r * 0.9,
      vx - r * 0.95,
      vy - r * 0.25,
      vx,
      vy - r * 1.45,
    );
    ctx.closePath();

    ctx.fillStyle =
      themeLightBlend > 0.5
        ? `rgba(148, 178, 212, ${alpha * 0.72})`
        : `rgba(216, 236, 255, ${alpha * 0.78})`;
    ctx.fill();

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
    ctx.beginPath();
    ctx.arc(vx - r * 0.28, vy - r * 0.05, Math.max(0.35, r * 0.32), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
