/* Quorum-authentic crisp pixel-grid microbial colonies on pure #000000 void.
   Lives exclusively in the outer margins around the central reading column,
   echoing quorumintelligence.ai's four colony archetypes:
   1. Concentric emerald wave rings with warm yellow core
   2. Cobalt-outlined amoeba biofilms filled with multi-color pixel dither
   3. Clusters of small dark-centred spore rings (green/coral or yellow)
   4. Sparse stray pixel spores drifting in the dark void */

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

const C = {
  green: "#45C968",
  greenDim: "#267A40",
  yellow: "#E8C547",
  coral: "#E85B3C",
  cobalt: "#4B8FE8",
  cobaltBright: "#66A6F5",
  slate: "#3B4A5E",
  bone: "#D8CAB6"
};

// Cell size in CSS pixels for crisp unblurred pixel-grid rendering
const CELL = 3;

function putCell(ctx, gx, gy, color) {
  ctx.fillStyle = color;
  ctx.fillRect(gx * CELL, gy * CELL, CELL - 0.5, CELL - 0.5);
}

// 1. Concentric wave-ring colony (top-right archetype on quorumintelligence.ai)
function drawWaveColony(ctx, cx, cy, maxR, rand, phase) {
  const r2 = maxR * maxR;
  for (let dy = -maxR; dy <= maxR; dy++) {
    for (let dx = -maxR; dx <= maxR; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const d = Math.sqrt(d2);
      const norm = d / maxR;
      const angle = Math.atan2(dy, dx);
      const wobble = Math.sin(angle * 3 + 1.1) * 2.2 + Math.cos(angle * 5 - 0.7) * 1.4;
      const dist = d + wobble;

      if (d < maxR * 0.17) {
        // Dense yellow-gold core
        if (rand() < 0.72) {
          putCell(ctx, cx + dx, cy + dy, rand() < 0.78 ? C.yellow : C.green);
        }
      } else {
        // Concentric wave bands
        const wave = Math.sin((dist * 0.52) - phase * 0.15);
        const density = (1 - norm * 0.65) * (wave > -0.15 ? 0.58 : 0.08);
        if (rand() < density) {
          const pick = rand();
          const col =
            pick < 0.62 ? C.green :
            pick < 0.80 ? C.greenDim :
            pick < 0.92 ? C.yellow :
            C.cobalt;
          putCell(ctx, cx + dx, cy + dy, col);
        }
      }
    }
  }
}

// 2. Amoeba biofilm with 1-cell cobalt outline & dense multi-color dither (bottom-left archetype)
function drawAmoebaBiofilm(ctx, cx, cy, rx, ry, rand) {
  const pad = 6;
  const x0 = Math.floor(-rx - pad);
  const x1 = Math.ceil(rx + pad);
  const y0 = Math.floor(-ry - pad);
  const y1 = Math.ceil(ry + pad);

  function shapeDist(dx, dy) {
    const a = Math.atan2(dy, dx);
    const nx = dx / rx;
    const ny = dy / ry;
    const lobe =
      1 +
      0.16 * Math.sin(a * 2 + 0.5) +
      0.11 * Math.cos(a * 3 - 1.2) +
      0.07 * Math.sin(a * 5 + 2.1);
    return Math.sqrt(nx * nx + ny * ny) / lobe;
  }

  for (let dy = y0; dy <= y1; dy++) {
    for (let dx = x0; dx <= x1; dx++) {
      const sd = shapeDist(dx, dy);
      if (sd > 1.04) continue;
      if (sd >= 0.93) {
        // Crisp cobalt-cyan 1-cell membrane outline
        if (rand() < 0.88) {
          putCell(ctx, cx + dx, cy + dy, rand() < 0.7 ? C.cobaltBright : C.cobalt);
        }
      } else {
        // Multi-color interior pixel dither
        const density = 0.42 + (1 - sd) * 0.22;
        if (rand() < density) {
          const pick = rand();
          const col =
            pick < 0.34 ? C.cobalt :
            pick < 0.62 ? C.coral :
            pick < 0.78 ? C.green :
            pick < 0.89 ? C.yellow :
            C.slate;
          putCell(ctx, cx + dx, cy + dy, col);
        }
      }
    }
  }
}

// 3. Packed circular cell cluster with dark interiors and bright ring walls
function drawSporeCluster(ctx, cx, cy, count, spreadX, spreadY, ringA, ringB, rand) {
  const cells = [];
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.pow(rand(), 0.65);
    const x = Math.round(cx + Math.cos(a) * spreadX * r);
    const y = Math.round(cy + Math.sin(a) * spreadY * r);
    const rad = Math.round(3 + rand() * 3.5);
    cells.push({ x, y, rad });
  }

  // Subtle background haze under cluster
  for (let i = 0; i < count * 18; i++) {
    const a = rand() * Math.PI * 2;
    const r = Math.pow(rand(), 0.7) * 1.1;
    const x = Math.round(cx + Math.cos(a) * spreadX * r);
    const y = Math.round(cy + Math.sin(a) * spreadY * r);
    putCell(ctx, x, y, rand() < 0.5 ? C.slate : ringA);
  }

  // Individual dark-interior ring cells
  for (const cell of cells) {
    for (let dy = -cell.rad; dy <= cell.rad; dy++) {
      for (let dx = -cell.rad; dx <= cell.rad; dx++) {
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d <= cell.rad - 1.1) {
          if (rand() < 0.85) putCell(ctx, cell.x + dx, cell.y + dy, "#000000");
        } else if (d <= cell.rad + 0.45) {
          if (rand() < 0.85) {
            putCell(ctx, cell.x + dx, cell.y + dy, dy < 0 ? ringB : ringA);
          }
        }
      }
    }
  }
}

export function initQuorumColonies(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const baseSeed = Math.floor(Date.now() % 100000000) || 20261204;
  let tick = 0;
  let timer = null;

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    // On narrow mobile viewports, keep only minimal top/bottom spore accents so text is 100% clear
    const gw = Math.ceil(w / CELL);
    const gh = Math.ceil(h / CELL);
    const rand = mulberry32(baseSeed + (tick % 3) * 17);

    // Draw living Quorum perimeter colonies across all desktop & split-pane widths
    if (w >= 820) {
      const marginPx = Math.max(60, (w - 720) / 2);
      const marginG = Math.floor(marginPx / CELL);

      // Top-right concentric emerald/gold wave colony
      drawWaveColony(ctx, gw - Math.floor(marginG * 0.35), 24, Math.min(54, Math.max(30, Math.floor(marginG * 0.72))), rand, tick);

      // Mid-right packed green/coral spore cluster
      drawSporeCluster(ctx, gw - Math.floor(marginG * 0.28), Math.floor(gh * 0.56), 22, Math.max(18, Math.floor(marginG * 0.45)), 34, C.green, C.coral, rand);

      // Bottom-left cobalt-outlined amoeba biofilm
      drawAmoebaBiofilm(ctx, Math.floor(marginG * 0.35), gh - 22, Math.min(50, Math.max(28, Math.floor(marginG * 0.68))), 36, rand);

      // Top-left yellow/coral spore cluster
      drawSporeCluster(ctx, Math.floor(marginG * 0.25), Math.floor(gh * 0.2), 16, Math.max(14, Math.floor(marginG * 0.38)), 24, C.yellow, C.coral, rand);

      // Bottom-right satellite amoeba
      drawAmoebaBiofilm(ctx, gw - Math.floor(marginG * 0.42), gh - 16, 18, 14, rand);
    } else {
      // Narrow screens: subtle top-right and bottom-left perimeter hint
      drawWaveColony(ctx, gw - 4, 8, 24, rand, tick);
      drawAmoebaBiofilm(ctx, 4, gh - 8, 22, 18, rand);
    }

    // Sparse stray 1-cell spores in the outer margins only
    const strayCount = w >= 820 ? 58 : 18;
    const cols = [C.green, C.coral, C.yellow, C.cobaltBright];
    for (let i = 0; i < strayCount; i++) {
      const side = rand() < 0.5 ? 0 : 1;
      const marginW = w >= 820 ? Math.max(16, Math.floor((w - 730) / 2 / CELL)) : 14;
      const gx = side === 0 ? Math.floor(rand() * marginW) : gw - 1 - Math.floor(rand() * marginW);
      const gy = Math.floor(rand() * gh);
      putCell(ctx, gx, gy, cols[Math.floor(rand() * cols.length)]);
    }

    // Carve pure #000000 void strictly over the 740px reading column so prose stays crisp
    const colWidth = Math.min(w, 740);
    const leftEdge = Math.floor((w - colWidth) / 2);
    const feather = w >= 820 ? 34 : 16;

    if (w >= 820) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(leftEdge, 0, colWidth, h);

      const leftGrad = ctx.createLinearGradient(leftEdge - feather, 0, leftEdge, 0);
      leftGrad.addColorStop(0, "rgba(0,0,0,0)");
      leftGrad.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = leftGrad;
      ctx.fillRect(leftEdge - feather, 0, feather, h);

      const rightGrad = ctx.createLinearGradient(leftEdge + colWidth, 0, leftEdge + colWidth + feather, 0);
      rightGrad.addColorStop(0, "rgba(0,0,0,1)");
      rightGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rightGrad;
      ctx.fillRect(leftEdge + colWidth, 0, feather, h);
    } else {
      ctx.fillStyle = "rgba(0,0,0,0.86)";
      ctx.fillRect(0, 0, w, h);
    }
  }

  render();

  // Gentle pixel shimmer matching quorumintelligence.ai's quiet alive texture
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    timer = setInterval(() => {
      tick += 1;
      render();
    }, 900);
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 120);
  });

  return () => {
    if (timer) clearInterval(timer);
  };
}
