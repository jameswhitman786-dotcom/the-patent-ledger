/**
 * The Patent Ledger — Locked Visual & Art Direction Theme
 * Warm-cream (#F3ECE0), charcoal ink (#201D19), muted grey hatching,
 * and SINGLE burnt-orange (#D95A2B) active highlight.
 * Zero chapter/section prefix cards.
 */

export const PALETTE = {
  parchment: '#F3ECE0',
  parchmentDark: '#E6DBC6',
  parchmentShadow: '#D7C8AE',
  ink: '#201D19',
  inkSoft: '#4A433B',
  mutedGrey: '#8D857B',
  steelLight: '#D8D1C6',
  steelMid: '#ABA296',
  steelDark: '#6C655D',
  accent: '#D95A2B', // Single burnt-orange active highlight
  accentSoft: 'rgba(217, 90, 43, 0.22)',
  accentGlow: 'rgba(217, 90, 43, 0.45)',
  captionBg: 'rgba(22, 20, 18, 0.90)',
  whiteWarm: '#FBF7EF',
} as const;

export const FONTS = {
  serif: '"EB Garamond", "Liberation Serif", Georgia, serif',
  serifBold: '"EB Garamond", "Liberation Serif", Georgia, serif',
} as const;

export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 24,
  durationSec: 60,
} as const;

// ---- Math & Easing Helpers ----
export function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function range(t: number, start: number, end: number): number {
  return clamp((t - start) / Math.max(0.0001, end - start), 0, 1);
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInCubic(t: number): number {
  const x = clamp(t);
  return x * x * x;
}

export function easeOutQuart(t: number): number {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 4);
}

export function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---- Cached Paper Texture & Vignette ----
let cachedPaper: HTMLCanvasElement | null = null;

export function getPaperCanvas(width = VIDEO.width, height = VIDEO.height): HTMLCanvasElement {
  if (cachedPaper && cachedPaper.width === width && cachedPaper.height === height) {
    return cachedPaper;
  }
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;

  // Base warm cream gradient
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    width * 0.12,
    width * 0.5,
    height * 0.5,
    width * 0.72,
  );
  grad.addColorStop(0, '#F7F1E6');
  grad.addColorStop(0.68, PALETTE.parchment);
  grad.addColorStop(1, '#E4D8C2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle laid-paper fibers & foxing specks
  const rng = seededRand(183942);
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 6) {
    ctx.strokeStyle = `rgba(120, 102, 78, ${0.018 + rng() * 0.014})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  for (let i = 0; i < 6500; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const r = 0.5 + rng() * 1.8;
    const alpha = 0.018 + rng() * 0.036;
    ctx.fillStyle = rng() > 0.35 ? `rgba(82, 66, 48, ${alpha})` : `rgba(255, 250, 240, ${alpha})`;
    ctx.fillRect(x, y, r, r);
  }
  for (let i = 0; i < 42; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const r = 4 + rng() * 18;
    ctx.fillStyle = `rgba(140, 118, 88, ${0.012 + rng() * 0.018})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  cachedPaper = c;
  return c;
}

export function drawParchmentBase(ctx: CanvasRenderingContext2D, w = VIDEO.width, h = VIDEO.height): void {
  ctx.drawImage(getPaperCanvas(w, h), 0, 0);
}

export function drawPlateBorder(
  ctx: CanvasRenderingContext2D,
  w = VIDEO.width,
  h = VIDEO.height,
  darkMode = false,
): void {
  const m = 34;
  ctx.save();
  ctx.strokeStyle = darkMode ? 'rgba(243, 236, 224, 0.24)' : 'rgba(32, 29, 25, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(m, m, w - m * 2, h - m * 2);

  ctx.strokeStyle = darkMode ? 'rgba(243, 236, 224, 0.12)' : 'rgba(32, 29, 25, 0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(m + 8, m + 8, w - (m + 8) * 2, h - (m + 8) * 2);
  ctx.restore();
}

export function drawPlateTag(
  ctx: CanvasRenderingContext2D,
  figLabel: string,
  subtitle: string,
  alpha = 1,
  darkMode = false,
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const x = 66;
  const y = 78;
  ctx.font = `700 22px ${FONTS.serif}`;
  ctx.fillStyle = PALETTE.accent;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillText(figLabel, x, y);

  const figW = ctx.measureText(figLabel).width;
  ctx.fillStyle = darkMode ? 'rgba(243, 236, 224, 0.85)' : PALETTE.ink;
  ctx.font = `italic 23px ${FONTS.serif}`;
  ctx.fillText(`— ${subtitle}`, x + figW + 12, y);

  // Subtle rule underneath
  ctx.strokeStyle = darkMode ? 'rgba(243, 236, 224, 0.25)' : 'rgba(32, 29, 25, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 12);
  ctx.lineTo(x + Math.min(540, figW + 12 + ctx.measureText(`— ${subtitle}`).width + 18), y + 12);
  ctx.stroke();
  ctx.restore();
}

export function drawFloatingYearCounter(
  ctx: CanvasRenderingContext2D,
  label: string,
  sublabel: string,
  x: number,
  y: number,
  alpha = 1,
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);

  ctx.font = `700 74px ${FONTS.serif}`;
  const mainW = ctx.measureText(label).width;
  ctx.font = `italic 24px ${FONTS.serif}`;
  const subW = sublabel ? ctx.measureText(sublabel).width : 0;
  const boxW = Math.max(mainW, subW) + 52;
  const boxH = sublabel ? 124 : 96;

  // Soft archival backing card so number stays readable over engravings
  ctx.fillStyle = 'rgba(243, 236, 224, 0.90)';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(x, y, boxW, boxH);
  ctx.fill();
  ctx.stroke();

  // Accent top bar
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(x, y, boxW, 4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `700 68px ${FONTS.serif}`;
  ctx.fillText(label, x + 24, y + 12);

  if (sublabel) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `italic 23px ${FONTS.serif}`;
    ctx.fillText(sublabel, x + 26, y + 86);
  }
  ctx.restore();
}

export function drawVignette(ctx: CanvasRenderingContext2D, strength = 0.28, w = VIDEO.width, h = VIDEO.height): void {
  ctx.save();
  const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.68);
  g.addColorStop(0, 'rgba(32,29,25,0)');
  g.addColorStop(1, `rgba(24,20,16,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function drawHatchRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing = 8,
  angleDeg = -45,
  color = 'rgba(32, 29, 25, 0.24)',
  lineWidth = 1.1,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const rad = (angleDeg * Math.PI) / 180;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const diag = Math.hypot(w, h) + 20;

  ctx.translate(cx, cy);
  ctx.rotate(rad);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  for (let p = -diag; p <= diag; p += spacing) {
    ctx.moveTo(p, -diag);
    ctx.lineTo(p, diag);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Clean dark-slate rounded French caption pill with subtle burnt-orange border.
 */
export function drawCaptionPill(ctx: CanvasRenderingContext2D, text: string, alpha = 1): void {
  if (!text || alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.font = `400 32px ${FONTS.serif}`;

  const maxW = 1360;
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineH = 42;
  const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(1480, textW + 64);
  const pillH = lines.length * lineH + 26;
  const px = (VIDEO.width - pillW) / 2;
  const py = VIDEO.height - pillH - 54;
  const r = Math.min(20, pillH / 2);

  // Subtle shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.roundRect(px, py + 4, pillW, pillH, r);
  ctx.fill();

  // Dark pill body + burnt-orange border
  ctx.fillStyle = PALETTE.captionBg;
  ctx.strokeStyle = 'rgba(217, 90, 43, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(px, py, pillW, pillH, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.whiteWarm;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, idx) => {
    const ly = py + 13 + lineH * (idx + 0.5);
    ctx.fillText(line, VIDEO.width / 2, ly);
  });
  ctx.restore();
}

/**
 * Physical archival paper-slide wipe transition overlay between shots.
 */
export function drawPaperSlideWipe(ctx: CanvasRenderingContext2D, progress: number): void {
  if (progress <= 0 || progress >= 1) return;
  const e = easeInOutCubic(progress);
  const leadX = lerp(VIDEO.width + 60, -140, e);

  ctx.save();
  // Leading drop shadow
  const sh = ctx.createLinearGradient(leadX - 90, 0, leadX + 20, 0);
  sh.addColorStop(0, 'rgba(20, 17, 14, 0)');
  sh.addColorStop(0.85, 'rgba(20, 17, 14, 0.30)');
  sh.addColorStop(1, 'rgba(20, 17, 14, 0)');
  ctx.fillStyle = sh;
  ctx.fillRect(leadX - 90, 0, 110, VIDEO.height);

  // Crisp parchment sheet edge
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.fillRect(leadX, 0, 26, VIDEO.height);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leadX, 0);
  ctx.lineTo(leadX, VIDEO.height);
  ctx.stroke();
  ctx.restore();
}
