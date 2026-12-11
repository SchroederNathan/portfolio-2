export interface TextContourSpan {
  id: number;
  docLeft: number;
  docRight: number;
  docMinY: number;
  docMaxY: number;
  /** Top ink Y in document coordinates per 1px column; NaN marks air gaps. */
  contourY: Float32Array;
  /** Smoothed local dy/dx slope at each column. */
  contourSlope: Float32Array;
  /** Catch affinity weight (0..1) per column. */
  contourWeight: Float32Array;
  /** Representative font size in CSS px for scaling settled snow thickness. */
  fontSize: number;
  /** True for display headings and emphasized Exposure typography. */
  isProminent: boolean;
  /** Enclosing horizontal scroller if inside an overflow-x carousel. */
  scrollContainer: HTMLElement | null;
}

export interface ContourField {
  spans: TextContourSpan[];
  buckets: Map<number, TextContourSpan[]>;
  bucketSize: number;
}

interface GlyphProfile {
  /** Pixel columns relative to glyph advance origin (in CSS px, 1px steps). */
  offsetX: number;
  /** Top ink Y offset relative to alphabetic baseline (negative = above baseline); NaN = no ink. */
  topFromBaseline: Float32Array;
  fontAscent: number;
  fontDescent: number;
}

const BUCKET_SIZE = 64;
const OVERSAMPLE = 2;
const ALPHA_THRESHOLD = 72;
const MAX_SCANNED_CHARS = 4000;

const IGNORED_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "SVG",
  "CANVAS",
  "AUDIO",
  "VIDEO",
  "IFRAME",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
  "CODE",
  "PRE",
]);

export class GlyphProfileCache {
  private cache = new Map<string, GlyphProfile | null>();
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = 128;
    this.canvas.height = 128;
    const ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Could not acquire scratch 2D context for glyph contour measurement");
    }
    this.ctx = ctx;
  }

  get(font: string, char: string, fontSize: number): GlyphProfile | null {
    const key = `${font}|${char}`;
    const cached = this.cache.get(key);
    if (cached !== undefined) return cached;

    const profile = this.measure(font, char, fontSize);
    this.cache.set(key, profile);
    return profile;
  }

  clear() {
    this.cache.clear();
  }

  private measure(font: string, char: string, fontSize: number): GlyphProfile | null {
    const ctx = this.ctx;
    ctx.font = font;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";

    const m = ctx.measureText(char);
    const fontAscent =
      typeof m.fontBoundingBoxAscent === "number" && m.fontBoundingBoxAscent > 0
        ? m.fontBoundingBoxAscent
        : fontSize * 0.82;
    const fontDescent =
      typeof m.fontBoundingBoxDescent === "number" && m.fontBoundingBoxDescent > 0
        ? m.fontBoundingBoxDescent
        : fontSize * 0.22;

    const leftPad = Math.ceil(fontSize * 0.55);
    const rightPad = Math.ceil(fontSize * 0.65);
    const topPad = Math.ceil(fontSize * 0.4);
    const bottomPad = Math.ceil(fontSize * 0.35);

    const advance = Math.max(Math.ceil(m.width), Math.ceil(fontSize * 0.5));
    const cssWidth = leftPad + advance + rightPad;
    const cssHeight = Math.ceil(topPad + fontAscent + fontDescent + bottomPad);

    const pxWidth = Math.max(1, cssWidth * OVERSAMPLE);
    const pxHeight = Math.max(1, cssHeight * OVERSAMPLE);

    if (this.canvas.width < pxWidth) this.canvas.width = pxWidth;
    if (this.canvas.height < pxHeight) this.canvas.height = pxHeight;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pxWidth, pxHeight);
    ctx.scale(OVERSAMPLE, OVERSAMPLE);
    ctx.font = font;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";

    const baselineY = topPad + fontAscent;
    ctx.fillText(char, leftPad, baselineY);

    const img = ctx.getImageData(0, 0, pxWidth, pxHeight).data;

    let firstInkCol = cssWidth;
    let lastInkCol = -1;
    const rawTops = new Float32Array(cssWidth);
    rawTops.fill(Number.NaN);

    for (let cx = 0; cx < cssWidth; cx++) {
      let bestPy = -1;
      for (let sub = 0; sub < OVERSAMPLE; sub++) {
        const px = cx * OVERSAMPLE + sub;
        for (let py = 0; py < pxHeight; py++) {
          const alpha = img[(py * pxWidth + px) * 4 + 3];
          if (alpha >= ALPHA_THRESHOLD) {
            if (bestPy === -1 || py < bestPy) {
              bestPy = py;
            }
            break;
          }
        }
      }

      if (bestPy !== -1) {
        rawTops[cx] = bestPy / OVERSAMPLE - baselineY;
        if (cx < firstInkCol) firstInkCol = cx;
        if (cx > lastInkCol) lastInkCol = cx;
      }
    }

    if (lastInkCol < firstInkCol) return null;

    const trimmedWidth = lastInkCol - firstInkCol + 1;
    const topFromBaseline = new Float32Array(trimmedWidth);
    for (let i = 0; i < trimmedWidth; i++) {
      topFromBaseline[i] = rawTops[firstInkCol + i];
    }

    return {
      offsetX: firstInkCol - leftPad,
      topFromBaseline,
      fontAscent,
      fontDescent,
    };
  }
}

interface AncestorState {
  hidden: boolean;
  midReveal: boolean;
  scrollContainer: HTMLElement | null;
  clipLeft: number;
  clipRight: number;
  blockKey: HTMLElement;
}

function inspectAncestors(el: HTMLElement): AncestorState {
  let curr: HTMLElement | null = el;
  let scrollContainer: HTMLElement | null = null;
  let clipLeft = -Infinity;
  let clipRight = Infinity;
  let blockKey: HTMLElement = el;
  let foundBlock = false;

  while (curr && curr !== document.body && curr !== document.documentElement) {
    if (
      IGNORED_TAGS.has(curr.tagName) ||
      curr.getAttribute("aria-hidden") === "true" ||
      curr.hasAttribute("data-snow-ignore")
    ) {
      return {
        hidden: true,
        midReveal: false,
        scrollContainer: null,
        clipLeft,
        clipRight,
        blockKey,
      };
    }

    const style = window.getComputedStyle(curr);
    if (style.display === "none" || style.visibility === "hidden") {
      return {
        hidden: true,
        midReveal: false,
        scrollContainer: null,
        clipLeft,
        clipRight,
        blockKey,
      };
    }

    const opacity = parseFloat(style.opacity);
    if (
      (curr.classList.contains("reveal") ||
        curr.classList.contains("reveal-composited")) &&
      (style.transform !== "none" || opacity < 0.98)
    ) {
      return {
        hidden: false,
        midReveal: true,
        scrollContainer: null,
        clipLeft,
        clipRight,
        blockKey,
      };
    }

    if (opacity < 0.55) {
      return {
        hidden: true,
        midReveal: false,
        scrollContainer: null,
        clipLeft,
        clipRight,
        blockKey,
      };
    }

    if (!foundBlock && style.display !== "inline") {
      blockKey = curr;
      foundBlock = true;
    }

    const ox = style.overflowX;
    if (
      (ox === "auto" || ox === "scroll" || ox === "hidden") &&
      curr.scrollWidth > curr.clientWidth + 2
    ) {
      const r = curr.getBoundingClientRect();
      clipLeft = Math.max(clipLeft, r.left);
      clipRight = Math.min(clipRight, r.right);
      if (!scrollContainer && (ox === "auto" || ox === "scroll")) {
        scrollContainer = curr;
      }
    }

    curr = curr.parentElement;
  }

  return {
    hidden: false,
    midReveal: false,
    scrollContainer,
    clipLeft,
    clipRight,
    blockKey,
  };
}

function classifyTextWeight(el: HTMLElement, style: CSSStyleDeclaration): {
  weight: number;
  isProminent: boolean;
} {
  const fontSize = parseFloat(style.fontSize) || 16;
  const fontWeight = parseInt(style.fontWeight, 10) || 400;
  const family = style.fontFamily || "";
  const isExposure = family.includes("Exposure");

  let tag = el.tagName;
  let curr: HTMLElement | null = el;
  while (curr && curr !== document.body) {
    if (curr.tagName === "H1" || curr.tagName === "H2" || curr.tagName === "H3") {
      tag = curr.tagName;
      break;
    }
    curr = curr.parentElement;
  }

  if (tag === "H1" || fontSize >= 30) {
    return { weight: 1.0, isProminent: true };
  }
  if (tag === "H2" || tag === "H3" || (fontSize >= 19 && fontWeight >= 600)) {
    return { weight: 0.84, isProminent: true };
  }
  if (isExposure) {
    return { weight: 0.82, isProminent: true };
  }
  if (fontSize >= 17 && fontWeight >= 500) {
    return { weight: 0.62, isProminent: true };
  }
  if (fontSize >= 17) {
    return { weight: 0.38, isProminent: false };
  }
  return { weight: 0.24, isProminent: false };
}

function applyTextTransform(char: string, transform: string): string {
  if (transform === "uppercase") return char.toUpperCase();
  if (transform === "lowercase") return char.toLowerCase();
  return char;
}

interface GlyphSample {
  docLeft: number;
  docRight: number;
  baselineDocY: number;
  profile: GlyphProfile;
  weight: number;
  fontSize: number;
  isProminent: boolean;
}

interface LineDraft {
  blockKey: HTMLElement;
  scrollContainer: HTMLElement | null;
  baselineDocY: number;
  glyphs: GlyphSample[];
}

export function scanDocumentContours(
  glyphCache: GlyphProfileCache,
): { field: ContourField; hasMidReveal: boolean } {
  const scrollX = window.scrollX;
  const scrollY = window.scrollY;
  const range = document.createRange();
  const ancestorCache = new WeakMap<HTMLElement, AncestorState>();
  const styleCache = new WeakMap<HTMLElement, CSSStyleDeclaration>();

  const getAncestorState = (el: HTMLElement): AncestorState => {
    const existing = ancestorCache.get(el);
    if (existing) return existing;
    const computed = inspectAncestors(el);
    ancestorCache.set(el, computed);
    return computed;
  };

  const getStyle = (el: HTMLElement): CSSStyleDeclaration => {
    const existing = styleCache.get(el);
    if (existing) return existing;
    const computed = window.getComputedStyle(el);
    styleCache.set(el, computed);
    return computed;
  };

  const drafts: LineDraft[] = [];
  let hasMidReveal = false;
  let scannedChars = 0;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null;

  while ((node = walker.nextNode()) && scannedChars < MAX_SCANNED_CHARS) {
    const text = node.nodeValue;
    if (!text || !/\S/.test(text)) continue;

    const parent = node.parentElement;
    if (!parent) continue;

    const ancestor = getAncestorState(parent);
    if (ancestor.midReveal) {
      hasMidReveal = true;
      continue;
    }
    if (ancestor.hidden) continue;

    const style = getStyle(parent);
    const fontSize = parseFloat(style.fontSize) || 0;
    if (fontSize < 13) continue;

    const fontStr = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const textTransform = style.textTransform;
    const { weight, isProminent } = classifyTextWeight(parent, style);

    for (let i = 0; i < text.length && scannedChars < MAX_SCANNED_CHARS; i++) {
      const rawChar = text[i];
      if (rawChar.trim() === "") continue;

      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      if (rect.width < 0.8 || rect.height < 4) continue;
      if (rect.right <= ancestor.clipLeft || rect.left >= ancestor.clipRight) {
        continue;
      }

      const renderedChar = applyTextTransform(rawChar, textTransform);
      const profile = glyphCache.get(fontStr, renderedChar, fontSize);
      if (!profile) continue;

      scannedChars++;

      const boxSpan = profile.fontAscent + profile.fontDescent;
      const baselineOffset = (rect.height - boxSpan) * 0.5 + profile.fontAscent;
      const baselineDocY = rect.top + scrollY + baselineOffset;

      const glyphDocLeft = rect.left + scrollX + profile.offsetX;
      const glyphDocRight = glyphDocLeft + profile.topFromBaseline.length;

      const sample: GlyphSample = {
        docLeft: glyphDocLeft,
        docRight: glyphDocRight,
        baselineDocY,
        profile,
        weight,
        fontSize,
        isProminent,
      };

      let targetDraft: LineDraft | null = null;
      for (let d = drafts.length - 1; d >= 0; d--) {
        const candidate = drafts[d];
        if (
          candidate.blockKey === ancestor.blockKey &&
          candidate.scrollContainer === ancestor.scrollContainer &&
          Math.abs(candidate.baselineDocY - baselineDocY) < Math.max(6, fontSize * 0.35)
        ) {
          targetDraft = candidate;
          break;
        }
      }

      if (!targetDraft) {
        targetDraft = {
          blockKey: ancestor.blockKey,
          scrollContainer: ancestor.scrollContainer,
          baselineDocY,
          glyphs: [],
        };
        drafts.push(targetDraft);
      }
      targetDraft.glyphs.push(sample);
    }
  }

  const spans: TextContourSpan[] = [];
  const buckets = new Map<number, TextContourSpan[]>();

  let nextId = 1;
  for (const draft of drafts) {
    if (draft.glyphs.length === 0) continue;

    let minX = Infinity;
    let maxX = -Infinity;
    let maxFontSize = 14;
    let anyProminent = false;

    for (const g of draft.glyphs) {
      if (g.docLeft < minX) minX = g.docLeft;
      if (g.docRight > maxX) maxX = g.docRight;
      if (g.fontSize > maxFontSize) maxFontSize = g.fontSize;
      if (g.isProminent) anyProminent = true;
    }

    const docLeft = Math.floor(minX);
    const docRight = Math.ceil(maxX);
    const width = Math.max(1, docRight - docLeft);

    const contourY = new Float32Array(width);
    const contourSlope = new Float32Array(width);
    const contourWeight = new Float32Array(width);
    contourY.fill(Number.NaN);

    let docMinY = Infinity;
    let docMaxY = -Infinity;

    for (const g of draft.glyphs) {
      const tops = g.profile.topFromBaseline;
      const startCol = Math.round(g.docLeft) - docLeft;
      for (let k = 0; k < tops.length; k++) {
        const relY = tops[k];
        if (Number.isNaN(relY)) continue;
        const col = startCol + k;
        if (col < 0 || col >= width) continue;

        const absY = g.baselineDocY + relY;
        const prevY = contourY[col];
        if (Number.isNaN(prevY) || absY < prevY) {
          contourY[col] = absY;
        }
        if (g.weight > contourWeight[col]) {
          contourWeight[col] = g.weight;
        }
        if (absY < docMinY) docMinY = absY;
        if (absY > docMaxY) docMaxY = absY;
      }
    }

    if (!Number.isFinite(docMinY)) continue;

    for (let i = 0; i < width; i++) {
      const y = contourY[i];
      if (Number.isNaN(y)) {
        contourSlope[i] = 0;
        continue;
      }

      let leftY = y;
      let leftDist = 0;
      for (let step = 1; step <= 2 && i - step >= 0; step++) {
        const candidate = contourY[i - step];
        if (!Number.isNaN(candidate) && Math.abs(candidate - y) < maxFontSize * 0.28) {
          leftY = candidate;
          leftDist = step;
        }
      }

      let rightY = y;
      let rightDist = 0;
      for (let step = 1; step <= 2 && i + step < width; step++) {
        const candidate = contourY[i + step];
        if (!Number.isNaN(candidate) && Math.abs(candidate - y) < maxFontSize * 0.28) {
          rightY = candidate;
          rightDist = step;
        }
      }

      const spanX = leftDist + rightDist;
      contourSlope[i] = spanX > 0 ? (rightY - leftY) / spanX : 0;
    }

    const span: TextContourSpan = {
      id: nextId++,
      docLeft,
      docRight,
      docMinY,
      docMaxY,
      contourY,
      contourSlope,
      contourWeight,
      fontSize: maxFontSize,
      isProminent: anyProminent,
      scrollContainer: draft.scrollContainer,
    };

    spans.push(span);

    const startBucket = Math.floor((docMinY - 12) / BUCKET_SIZE);
    const endBucket = Math.floor((docMaxY + 12) / BUCKET_SIZE);
    for (let b = startBucket; b <= endBucket; b++) {
      let list = buckets.get(b);
      if (!list) {
        list = [];
        buckets.set(b, list);
      }
      list.push(span);
    }
  }

  return {
    field: {
      spans,
      buckets,
      bucketSize: BUCKET_SIZE,
    },
    hasMidReveal,
  };
}

export function sampleContourAt(
  span: TextContourSpan,
  docX: number,
): { y: number; slope: number; weight: number } | null {
  const local = docX - span.docLeft;
  if (local < 0 || local >= span.contourY.length - 0.001) return null;

  const idx0 = Math.floor(local);
  const frac = local - idx0;
  const idx1 = Math.min(idx0 + 1, span.contourY.length - 1);

  const y0 = span.contourY[idx0];
  const y1 = span.contourY[idx1];

  if (Number.isNaN(y0) && Number.isNaN(y1)) return null;
  if (Number.isNaN(y0)) {
    return {
      y: y1,
      slope: span.contourSlope[idx1],
      weight: span.contourWeight[idx1],
    };
  }
  if (Number.isNaN(y1)) {
    return {
      y: y0,
      slope: span.contourSlope[idx0],
      weight: span.contourWeight[idx0],
    };
  }

  // Avoid interpolating across vertical glyph steps (e.g. ascender 'h' to x-height 'e').
  if (Math.abs(y1 - y0) > span.fontSize * 0.25) {
    const pick = frac < 0.5 ? idx0 : idx1;
    return {
      y: span.contourY[pick],
      slope: span.contourSlope[pick],
      weight: span.contourWeight[pick],
    };
  }

  return {
    y: y0 + (y1 - y0) * frac,
    slope: span.contourSlope[idx0] + (span.contourSlope[idx1] - span.contourSlope[idx0]) * frac,
    weight: Math.max(span.contourWeight[idx0], span.contourWeight[idx1]),
  };
}
