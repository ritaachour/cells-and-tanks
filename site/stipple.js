/* Procedural darkfield stippled colonies inspired by quorumintelligence.ai.
   Draws organic dithered cell rings and scattered micro-particles around the
   outer right margin of the hero plate and a quiet specimen strip in the footer. */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PALETTE = {
  green: "#58B870",
  coral: "#E06043",
  ochre: "#DFB74E",
  cobalt: "#5B87D6",
  bone: "#D8CAB6",
  slate: "#596370"
};

function drawRingCell(ctx, cx, cy, r, ringColor, fillColor, rand) {
  // Concentric stippled cell wall
  const steps = Math.max(18, Math.floor(r * 4.2));
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2 + (rand() - 0.5) * 0.14;
    const jitterR = r + (rand() - 0.5) * 1.4;
    const x = Math.round(cx + Math.cos(angle) * jitterR);
    const y = Math.round(cy + Math.sin(angle) * jitterR);
    ctx.fillStyle = rand() < 0.78 ? ringColor : fillColor;
    ctx.fillRect(x, y, 2, 2);
  }
  // Sparse interior stipple
  const innerDots = Math.floor(r * r * 0.14);
  for (let i = 0; i < innerDots; i++) {
    const rr = Math.sqrt(rand()) * (r - 2);
    const ang = rand() * Math.PI * 2;
    const x = Math.round(cx + Math.cos(ang) * rr);
    const y = Math.round(cy + Math.sin(ang) * rr);
    ctx.fillStyle = rand() < 0.65 ? fillColor : PALETTE.slate;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

function drawAmoebaCluster(ctx, cx, cy, radiusX, radiusY, primary, secondary, rand) {
  const nCells = Math.floor(10 + rand() * 14);
  for (let i = 0; i < nCells; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 0.65);
    const x = cx + Math.cos(a) * radiusX * d;
    const y = cy + Math.sin(a) * radiusY * d;
    const r = 7 + rand() * 11;
    drawRingCell(ctx, x, y, r, primary, secondary, rand);
  }
  // Surrounding fine dither mist
  const mist = Math.floor(radiusX * radiusY * 0.045);
  for (let i = 0; i < mist; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 0.72) * 1.28;
    const x = Math.round(cx + Math.cos(a) * radiusX * d);
    const y = Math.round(cy + Math.sin(a) * radiusY * d);
    const pick = rand();
    ctx.fillStyle =
      pick < 0.45 ? primary :
      pick < 0.72 ? secondary :
      pick < 0.88 ? PALETTE.slate :
      PALETTE.bone;
    ctx.globalAlpha = 0.35 + rand() * 0.55;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
}

export function renderHeroPlate(canvas, seed = 20261204) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(220, Math.floor(rect.height));

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(seed);

  // Place main biological clusters in the right field so left prose remains clear
  const rightCenter = w > 820 ? w * 0.84 : w * 0.88;
  drawAmoebaCluster(ctx, rightCenter, h * 0.28, Math.min(180, w * 0.2), h * 0.42, PALETTE.green, PALETTE.coral, rand);
  drawAmoebaCluster(ctx, rightCenter + 45, h * 0.82, Math.min(130, w * 0.15), h * 0.28, PALETTE.ochre, PALETTE.cobalt, rand);

  // Small peripheral colony on far top-left edge (subtle)
  if (w > 980) {
    drawAmoebaCluster(ctx, w * 0.58, -14, 72, 48, PALETTE.cobalt, PALETTE.coral, rand);
  }

  // Scattered 1.5px darkfield spore speckles across the right two-thirds
  const speckles = Math.floor(w * 0.22);
  const colors = [PALETTE.green, PALETTE.ochre, PALETTE.coral, PALETTE.cobalt, PALETTE.bone];
  for (let i = 0; i < speckles; i++) {
    const x = Math.round((0.42 + rand() * 0.58) * w);
    const y = Math.round(rand() * h);
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.25 + rand() * 0.65;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Soft void gradient mask protecting left text column legibility
  const isNarrow = w < 720;
  const grad = ctx.createLinearGradient(0, 0, isNarrow ? w : w * 0.72, 0);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.97)");
  grad.addColorStop(isNarrow ? 0.82 : 0.68, isNarrow ? "rgba(0, 0, 0, 0.86)" : "rgba(0, 0, 0, 0.88)");
  grad.addColorStop(1, isNarrow ? "rgba(0, 0, 0, 0.35)" : "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

export function renderFooterStrip(canvas, seed = 20261204) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(24, Math.floor(rect.height));

  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(seed + 91);
  const colors = [PALETTE.green, PALETTE.ochre, PALETTE.cobalt, PALETTE.coral, PALETTE.bone];
  const n = Math.floor(w * 0.48);
  for (let i = 0; i < n; i++) {
    const x = Math.round(rand() * w);
    const y = Math.round(rand() * h);
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.2 + rand() * 0.65;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.globalAlpha = 1;
}
