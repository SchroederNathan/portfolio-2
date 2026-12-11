export const SPRITE_SIZE = 64;

export type CrystalFamily = "bokeh" | "plate" | "dendrite" | "puff";

export interface CrystalSpriteMeta {
  index: number;
  family: CrystalFamily;
}

export interface CrystalAtlas {
  dark: HTMLCanvasElement[];
  light: HTMLCanvasElement[];
  meta: CrystalSpriteMeta[];
}

interface DendriteRecipe {
  armLength: number;
  coreRadius: number;
  hollowCore: boolean;
  branches: Array<{
    pos: number;
    length: number;
    angleDeg: number;
    subBranch?: number;
  }>;
  spineWidth: number;
}

const DENDRITE_RECIPES: DendriteRecipe[] = [
  {
    armLength: 23.5,
    coreRadius: 3.1,
    hollowCore: true,
    spineWidth: 0.95,
    branches: [
      { pos: 0.4, length: 8.6, angleDeg: 58, subBranch: 2.5 },
      { pos: 0.68, length: 5.8, angleDeg: 56 },
      { pos: 0.87, length: 2.8, angleDeg: 54 },
    ],
  },
  {
    armLength: 22.5,
    coreRadius: 3.8,
    hollowCore: false,
    spineWidth: 1.0,
    branches: [
      { pos: 0.48, length: 7.4, angleDeg: 60 },
      { pos: 0.76, length: 4.5, angleDeg: 58 },
    ],
  },
  {
    armLength: 24,
    coreRadius: 2.6,
    hollowCore: true,
    spineWidth: 0.85,
    branches: [
      { pos: 0.34, length: 6.4, angleDeg: 60 },
      { pos: 0.58, length: 8.0, angleDeg: 59, subBranch: 2.3 },
      { pos: 0.8, length: 4.6, angleDeg: 56 },
    ],
  },
  {
    armLength: 21.5,
    coreRadius: 4.2,
    hollowCore: true,
    spineWidth: 0.95,
    branches: [
      { pos: 0.54, length: 6.6, angleDeg: 60 },
      { pos: 0.8, length: 3.6, angleDeg: 56 },
    ],
  },
  {
    armLength: 23,
    coreRadius: 3.2,
    hollowCore: false,
    spineWidth: 0.9,
    branches: [
      { pos: 0.38, length: 7.2, angleDeg: 56 },
      { pos: 0.64, length: 7.0, angleDeg: 60, subBranch: 2.2 },
      { pos: 0.85, length: 3.4, angleDeg: 57 },
    ],
  },
  {
    armLength: 21,
    coreRadius: 3.4,
    hollowCore: true,
    spineWidth: 0.9,
    branches: [
      { pos: 0.44, length: 5.8, angleDeg: 61 },
      { pos: 0.72, length: 4.8, angleDeg: 58 },
    ],
  },
];

interface ThemePalette {
  isLight: boolean;
  haloInner: string;
  haloMid: string;
  haloOuter: string;
  outline: string;
  outlineWidthAdd: number;
  body: string;
  highlight: string;
  plateFill: string;
  plateEdge: string;
}

const DARK_PALETTE: ThemePalette = {
  isLight: false,
  haloInner: "rgba(210, 230, 255, 0.24)",
  haloMid: "rgba(182, 210, 245, 0.08)",
  haloOuter: "rgba(170, 200, 240, 0)",
  outline: "rgba(186, 214, 248, 0.24)",
  outlineWidthAdd: 1.5,
  body: "rgba(242, 248, 255, 0.9)",
  highlight: "rgba(255, 255, 255, 0.96)",
  plateFill: "rgba(222, 236, 255, 0.26)",
  plateEdge: "rgba(244, 249, 255, 0.82)",
};

const LIGHT_PALETTE: ThemePalette = {
  isLight: true,
  haloInner: "rgba(118, 148, 186, 0.24)",
  haloMid: "rgba(136, 164, 198, 0.1)",
  haloOuter: "rgba(150, 176, 206, 0)",
  outline: "rgba(96, 126, 164, 0.66)",
  outlineWidthAdd: 1.55,
  body: "rgba(255, 255, 255, 0.96)",
  highlight: "rgba(255, 255, 255, 1)",
  plateFill: "rgba(196, 216, 240, 0.44)",
  plateEdge: "rgba(98, 128, 166, 0.72)",
};

function createCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not acquire 2D canvas context for crystal atlas");
  }
  return [canvas, ctx];
}

function drawBokehSprite(variant: number, palette: ThemePalette): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas();
  const c = SPRITE_SIZE / 2;

  const outerRadius = variant === 0 ? 23 : variant === 1 ? 20 : 18;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, outerRadius);
  if (!palette.isLight) {
    grad.addColorStop(0, "rgba(252, 254, 255, 0.95)");
    grad.addColorStop(0.28, "rgba(232, 242, 255, 0.65)");
    grad.addColorStop(0.62, "rgba(196, 218, 246, 0.18)");
    grad.addColorStop(1, "rgba(180, 206, 240, 0)");
  } else {
    grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    grad.addColorStop(0.32, "rgba(220, 234, 250, 0.8)");
    grad.addColorStop(0.66, "rgba(116, 146, 184, 0.48)");
    grad.addColorStop(1, "rgba(116, 146, 184, 0)");
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, outerRadius, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function drawHexPath(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawPlateSprite(variant: number, palette: ThemePalette): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas();
  const c = SPRITE_SIZE / 2;

  const halo = ctx.createRadialGradient(c, c, 1, c, c, 21);
  halo.addColorStop(0, palette.haloInner);
  halo.addColorStop(0.55, palette.haloMid);
  halo.addColorStop(1, palette.haloOuter);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(c, c);

  if (variant === 0) {
    drawHexPath(ctx, 13.5);
    ctx.fillStyle = palette.plateFill;
    ctx.fill();
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = palette.plateEdge;
    ctx.stroke();

    ctx.lineWidth = 0.85;
    ctx.strokeStyle = palette.body;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, -2.2);
      ctx.lineTo(0, -13);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = palette.highlight;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 1) {
    ctx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      const isOutline = pass === 0;
      ctx.strokeStyle = isOutline ? palette.outline : palette.body;
      ctx.lineWidth = isOutline ? 2.4 : 1.05;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -1.8);
        ctx.lineTo(0, -16.5);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawHexPath(ctx, 5.2);
    ctx.fillStyle = palette.plateFill;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = palette.plateEdge;
    ctx.stroke();
  } else if (variant === 2) {
    ctx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      const isOutline = pass === 0;
      ctx.strokeStyle = isOutline ? palette.outline : palette.body;
      ctx.lineWidth = isOutline ? 2.2 : 1.0;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(0, -15.5);
        ctx.moveTo(0, -9.5);
        ctx.lineTo(3.2, -12.6);
        ctx.moveTo(0, -9.5);
        ctx.lineTo(-3.2, -12.6);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.fillStyle = palette.highlight;
    ctx.beginPath();
    ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 12.5);
    if (!palette.isLight) {
      grad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      grad.addColorStop(0.45, "rgba(232, 244, 255, 0.72)");
      grad.addColorStop(1, "rgba(186, 214, 248, 0)");
    } else {
      grad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      grad.addColorStop(0.42, "rgba(234, 244, 255, 0.75)");
      grad.addColorStop(0.75, "rgba(130, 156, 188, 0.34)");
      grad.addColorStop(1, "rgba(130, 156, 188, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return canvas;
}

function traceDendriteArm(
  ctx: CanvasRenderingContext2D,
  recipe: DendriteRecipe,
  widthAdd: number,
) {
  const len = recipe.armLength;

  ctx.lineWidth = recipe.spineWidth + widthAdd;
  ctx.beginPath();
  ctx.moveTo(0, -recipe.coreRadius * 0.75);
  ctx.lineTo(0, -len);
  ctx.stroke();

  for (const b of recipe.branches) {
    const originY = -len * b.pos;
    const rad = (b.angleDeg * Math.PI) / 180;
    const dx = Math.sin(rad) * b.length;
    const dy = -Math.cos(rad) * b.length;

    ctx.lineWidth = Math.max(0.65, recipe.spineWidth * 0.78) + widthAdd * 0.8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, originY);
      ctx.lineTo(side * dx, originY + dy);
      ctx.stroke();

      if (b.subBranch) {
        const midX = side * dx * 0.56;
        const midY = originY + dy * 0.56;
        const subLen = b.subBranch;
        ctx.lineWidth = Math.max(0.55, recipe.spineWidth * 0.56) + widthAdd * 0.65;

        const subAngleOuter = rad - 0.52;
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        ctx.lineTo(
          midX + side * Math.sin(subAngleOuter) * subLen,
          midY - Math.cos(subAngleOuter) * subLen,
        );
        ctx.stroke();
      }
    }
  }
}

function drawDendriteSprite(
  recipe: DendriteRecipe,
  palette: ThemePalette,
): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas();
  const c = SPRITE_SIZE / 2;

  const halo = ctx.createRadialGradient(c, c, 0.5, c, c, 24);
  halo.addColorStop(0, palette.haloInner);
  halo.addColorStop(0.45, palette.haloMid);
  halo.addColorStop(1, palette.haloOuter);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(c, c);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let pass = 0; pass < 2; pass++) {
    const isOutline = pass === 0;
    ctx.strokeStyle = isOutline ? palette.outline : palette.body;
    const widthAdd = isOutline ? palette.outlineWidthAdd : 0;

    for (let arm = 0; arm < 6; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 3);
      traceDendriteArm(ctx, recipe, widthAdd);
      ctx.restore();
    }
  }

  drawHexPath(ctx, recipe.coreRadius);
  if (recipe.hollowCore) {
    ctx.fillStyle = palette.plateFill;
    ctx.fill();
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = palette.highlight;
    ctx.stroke();
  } else {
    ctx.fillStyle = palette.highlight;
    ctx.fill();
  }

  ctx.fillStyle = palette.highlight;
  ctx.beginPath();
  ctx.arc(0, 0, 1.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return canvas;
}

const PUFF_CLUSTERS: Array<Array<{ x: number; y: number; r: number; a: number }>> = [
  [
    { x: -2.6, y: 1.2, r: 8.6, a: 0.85 },
    { x: 3.1, y: -1.6, r: 7.4, a: 0.78 },
    { x: 1.0, y: 3.2, r: 6.4, a: 0.7 },
  ],
  [
    { x: 0, y: 0, r: 9.2, a: 0.88 },
    { x: -4.2, y: -2.2, r: 6.2, a: 0.64 },
    { x: 3.8, y: 2.0, r: 6.6, a: 0.68 },
  ],
  [
    { x: -1.8, y: -2.0, r: 8.0, a: 0.82 },
    { x: 2.8, y: 1.2, r: 8.2, a: 0.84 },
    { x: -3.0, y: 3.0, r: 5.5, a: 0.62 },
  ],
];

function drawPuffSprite(variant: number, palette: ThemePalette): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas();
  const c = SPRITE_SIZE / 2;
  const lobes = PUFF_CLUSTERS[variant % PUFF_CLUSTERS.length];

  if (palette.isLight) {
    for (const lobe of lobes) {
      const gx = c + lobe.x;
      const gy = c + lobe.y;
      const rim = ctx.createRadialGradient(gx, gy, lobe.r * 0.3, gx, gy, lobe.r * 1.38);
      rim.addColorStop(0, "rgba(110, 140, 178, 0.36)");
      rim.addColorStop(0.68, "rgba(124, 154, 190, 0.22)");
      rim.addColorStop(1, "rgba(124, 154, 190, 0)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(gx, gy, lobe.r * 1.38, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  for (const lobe of lobes) {
    const gx = c + lobe.x;
    const gy = c + lobe.y;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, lobe.r * 1.18);
    if (!palette.isLight) {
      grad.addColorStop(0, `rgba(255, 255, 255, ${lobe.a})`);
      grad.addColorStop(0.45, `rgba(232, 242, 255, ${lobe.a * 0.65})`);
      grad.addColorStop(0.82, `rgba(196, 218, 246, ${lobe.a * 0.16})`);
      grad.addColorStop(1, "rgba(190, 214, 245, 0)");
    } else {
      grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, lobe.a + 0.14)})`);
      grad.addColorStop(0.55, `rgba(246, 250, 255, ${lobe.a * 0.85})`);
      grad.addColorStop(1, "rgba(230, 240, 252, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, lobe.r * 1.18, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

export function createCrystalAtlas(): CrystalAtlas {
  const dark: HTMLCanvasElement[] = [];
  const light: HTMLCanvasElement[] = [];
  const meta: CrystalSpriteMeta[] = [];

  const pushPair = (
    family: CrystalFamily,
    drawFn: (palette: ThemePalette) => HTMLCanvasElement,
  ) => {
    meta.push({ index: dark.length, family });
    dark.push(drawFn(DARK_PALETTE));
    light.push(drawFn(LIGHT_PALETTE));
  };

  for (let i = 0; i < 3; i++) {
    pushPair("bokeh", (p) => drawBokehSprite(i, p));
  }
  for (let i = 0; i < 4; i++) {
    pushPair("plate", (p) => drawPlateSprite(i, p));
  }
  for (const recipe of DENDRITE_RECIPES) {
    pushPair("dendrite", (p) => drawDendriteSprite(recipe, p));
  }
  for (let i = 0; i < 3; i++) {
    pushPair("puff", (p) => drawPuffSprite(i, p));
  }

  return { dark, light, meta };
}
