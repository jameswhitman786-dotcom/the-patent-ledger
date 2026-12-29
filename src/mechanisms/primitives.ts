/**
 * The Patent Ledger — Reusable Code-Animated Mechanical Primitives
 * Built strictly in HTML5 Canvas 2D for lightweight, exact rendering on CPU/i5-6300U.
 */
import {
  FONTS,
  PALETTE,
  VIDEO,
  clamp,
  drawHatchRect,
  lerp,
  seededRand,
} from '../theme/engravingTheme';

export interface ForceArrowOpts {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  headSize?: number;
  progress?: number;
  dashed?: boolean;
  label?: string;
  labelOffsetY?: number;
}

export function drawForceVectorArrow(ctx: CanvasRenderingContext2D, opts: ForceArrowOpts): void {
  const {
    x1,
    y1,
    x2,
    y2,
    color = PALETTE.accent,
    width = 4,
    headSize = 15,
    progress = 1,
    dashed = false,
    label,
    labelOffsetY = -14,
  } = opts;
  const p = clamp(progress);
  if (p <= 0.01) return;

  const ex = lerp(x1, x2, p);
  const ey = lerp(y1, y2, p);
  const ang = Math.atan2(y2 - y1, x2 - x1);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([9, 7]);

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - headSize * Math.cos(ang - 0.42), ey - headSize * Math.sin(ang - 0.42));
  ctx.lineTo(ex - headSize * Math.cos(ang + 0.42), ey - headSize * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();

  if (label && p > 0.65) {
    ctx.globalAlpha = clamp((p - 0.65) / 0.35);
    ctx.font = `700 21px ${FONTS.serif}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(label, (x1 + x2) / 2, (y1 + y2) / 2 + labelOffsetY);
  }
  ctx.restore();
}

export interface CalloutOpts {
  ax: number; // anchor point on mechanism
  ay: number;
  lx: number; // label box origin
  ly: number;
  title: string;
  subtitle?: string;
  align?: 'left' | 'right';
  progress?: number;
  accent?: boolean;
}

export function drawDimensionCallout(ctx: CanvasRenderingContext2D, opts: CalloutOpts): void {
  const {
    ax,
    ay,
    lx,
    ly,
    title,
    subtitle,
    align = 'left',
    progress = 1,
    accent = false,
  } = opts;
  const p = clamp(progress);
  if (p <= 0.02) return;

  const midX = lerp(ax, lx, clamp(p * 1.4));
  const midY = lerp(ay, ly, clamp(p * 1.4));
  const stroke = accent ? PALETTE.accent : PALETTE.ink;

  ctx.save();
  ctx.globalAlpha = clamp(p * 1.8);

  // Anchor dot
  ctx.fillStyle = accent ? PALETTE.accent : PALETTE.ink;
  ctx.beginPath();
  ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(midX, midY);
  if (p > 0.55) {
    const ext = align === 'left' ? 18 : -18;
    ctx.lineTo(lx + ext, ly);
  }
  ctx.stroke();

  if (p > 0.55) {
    const textAlpha = clamp((p - 0.55) / 0.45);
    ctx.globalAlpha = textAlpha;
    const tx = align === 'left' ? lx + 26 : lx - 26;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.font = `700 22px ${FONTS.serif}`;
    ctx.fillStyle = accent ? PALETTE.accent : PALETTE.ink;
    ctx.fillText(title, tx, subtitle ? ly - 9 : ly);

    if (subtitle) {
      ctx.font = `italic 19px ${FONTS.serif}`;
      ctx.fillStyle = PALETTE.inkSoft;
      ctx.fillText(subtitle, tx, ly + 15);
    }
  }
  ctx.restore();
}

export interface CrossSectionBarOpts {
  cx: number;
  baseY: number; // bottom resting on anvil
  baseW: number;
  baseH: number;
  compression: number; // 0 = undeformed, 1 = fully flattened hot forging
  heat: number; // 0..1 burnt-orange thermal intensity
  showFibers?: boolean;
}

/**
 * Volume-conserving hot metal cross-section bar that compresses vertically,
 * bulges slightly sideways (barreling), and displays flattening internal grain fibers.
 */
export function drawCrossSectionBar(ctx: CanvasRenderingContext2D, opts: CrossSectionBarOpts): void {
  const { cx, baseY, baseW, baseH, compression, heat, showFibers = true } = opts;
  const c = clamp(compression);
  const h = baseH * lerp(1.0, 0.48, c);
  // Conserve area approximately with convex barreling
  const wAvg = (baseW * baseH) / h;
  const bulge = wAvg * 0.08 * c;
  const halfW = wAvg / 2;
  const topY = baseY - h;

  ctx.save();
  // Build barreled workpiece path
  ctx.beginPath();
  ctx.moveTo(cx - halfW, topY);
  ctx.lineTo(cx + halfW, topY);
  ctx.quadraticCurveTo(cx + halfW + bulge, topY + h * 0.5, cx + halfW, baseY);
  ctx.lineTo(cx - halfW, baseY);
  ctx.quadraticCurveTo(cx - halfW - bulge, topY + h * 0.5, cx - halfW, topY);
  ctx.closePath();

  // Base fill blends warm grey iron -> burnt-orange incandescent core
  const g = ctx.createRadialGradient(cx, topY + h * 0.5, 12, cx, topY + h * 0.5, wAvg * 0.65);
  if (heat > 0.05) {
    g.addColorStop(0, `rgba(217, 90, 43, ${0.42 + 0.52 * heat})`);
    g.addColorStop(0.65, `rgba(196, 86, 48, ${0.28 + 0.34 * heat})`);
    g.addColorStop(1, '#585049');
  } else {
    g.addColorStop(0, PALETTE.steelMid);
    g.addColorStop(1, PALETTE.steelDark);
  }
  ctx.fillStyle = g;
  ctx.fill();

  // Internal grain fibers (visual simplification of wrought-iron flow)
  if (showFibers) {
    ctx.save();
    ctx.clip();
    const rows = 7;
    ctx.strokeStyle = heat > 0.3 ? 'rgba(255, 244, 224, 0.55)' : 'rgba(32, 29, 25, 0.36)';
    ctx.lineWidth = 1.6;
    for (let i = 1; i < rows; i++) {
      const f = i / rows;
      const yRow = topY + f * h;
      const waveAmp = (1 - c) * 9.5;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const u = s / 24;
        const x = lerp(cx - halfW - bulge, cx + halfW + bulge, u);
        const bow = Math.sin(u * Math.PI) * (f - 0.5) * 18 * c;
        const jitter = Math.sin(u * Math.PI * 5 + i * 2.1) * waveAmp;
        const y = yRow + bow + jitter;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export function drawRotatingGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  accent = false,
): void {
  const outer = radius + Math.max(7, radius * 0.14);
  const root = radius - Math.max(5, radius * 0.08);
  const step = (Math.PI * 2) / teeth;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.44;
    const a3 = a0 + step * 0.62;
    ctx.lineTo(Math.cos(a0) * root, Math.sin(a0) * root);
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    ctx.lineTo(Math.cos(a3) * root, Math.sin(a3) * root);
  }
  ctx.closePath();
  ctx.fillStyle = accent ? PALETTE.accentSoft : PALETTE.steelLight;
  ctx.fill();
  ctx.strokeStyle = accent ? PALETTE.accent : PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner rim + spokes
  ctx.beginPath();
  ctx.arc(0, 0, root * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * root * 0.22, Math.sin(a) * root * 0.22);
    ctx.lineTo(Math.cos(a) * root * 0.72, Math.sin(a) * root * 0.72);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, root * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ink;
  ctx.fill();
  ctx.restore();
}

/**
 * Reusable parametric skewed rollers (available for future seamless pipe episodes).
 */
export function drawSkewedRollers(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  skewDeg: number,
  phase: number,
): void {
  const rad = (skewDeg * Math.PI) / 180;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx, cy + side * 95);
    ctx.rotate(side * rad);
    drawHatchRect(ctx, -120, -40, 240, 80, 10, 0, 'rgba(32,29,25,0.18)');
    ctx.fillStyle = 'rgba(216,209,198,0.45)';
    ctx.fillRect(-120, -40, 240, 80);
    // Rolling bands
    for (let i = 0; i < 5; i++) {
      const y = -36 + ((i * 18 + (phase * 40 * side) % 90 + 90) % 90);
      if (y > -38 && y < 38) {
        ctx.strokeStyle = 'rgba(32,29,25,0.45)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-118, y);
        ctx.lineTo(118, y);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-120, -40, 240, 80);
    ctx.restore();
  }
}

export interface SmokeEmitter {
  x: number;
  y: number;
  driftX: number;
  riseSpeed: number;
  scale: number;
  dark?: boolean;
  seed?: number;
}

/**
 * Living rising chimney smoke / steam puffs for Layer C archival engravings.
 */
export function drawLivingSmoke(
  ctx: CanvasRenderingContext2D,
  emitters: SmokeEmitter[],
  t: number,
): void {
  ctx.save();
  for (const em of emitters) {
    const count = 14;
    const rng = seededRand(em.seed ?? 991);
    for (let i = 0; i < count; i++) {
      const phaseOffset = i / count;
      const life = (t * 0.28 + phaseOffset) % 1;
      const px = em.x + life * em.driftX + Math.sin(t * 1.1 + i * 1.7) * 14 * life;
      const py = em.y - life * em.riseSpeed;
      const rad = (14 + life * 58) * em.scale * (0.85 + rng() * 0.3);
      const alpha = Math.sin(life * Math.PI) * (em.dark ? 0.22 : 0.34);

      const g = ctx.createRadialGradient(px, py, rad * 0.1, px, py, rad);
      if (em.dark) {
        g.addColorStop(0, `rgba(74, 65, 56, ${alpha})`);
        g.addColorStop(1, 'rgba(74, 65, 56, 0)');
      } else {
        g.addColorStop(0, `rgba(250, 245, 236, ${alpha})`);
        g.addColorStop(1, 'rgba(243, 236, 224, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawDriftingClouds(ctx: CanvasRenderingContext2D, t: number, yTop = 65, yBot = 280): void {
  ctx.save();
  const clouds = [
    { x0: 180, y: yTop + 40, w: 280, h: 46, speed: 14 },
    { x0: 820, y: yTop + 18, w: 360, h: 58, speed: 10 },
    { x0: 1480, y: lerp(yTop, yBot, 0.55), w: 250, h: 40, speed: 18 },
  ];
  for (const cl of clouds) {
    const x = ((cl.x0 + t * cl.speed) % (VIDEO.width + cl.w * 1.4)) - cl.w * 0.7;
    const g = ctx.createRadialGradient(x, cl.y, 10, x, cl.y, cl.w * 0.55);
    g.addColorStop(0, 'rgba(255, 250, 240, 0.36)');
    g.addColorStop(1, 'rgba(243, 236, 224, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, cl.y, cl.w * 0.55, cl.h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Subtle animated horizontal water ripples (for canal / harbor archival plates).
 */
export function drawWaterRipples(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.32)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) {
    const ry = y + (i / 16) * h;
    const shift = Math.sin(t * 1.8 + i * 0.9) * 18;
    const segW = 45 + (i % 4) * 28;
    const rx = x + ((i * 137 + t * 24 + shift) % (w + segW)) - segW;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + segW, ry);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Ballistic incandescent sparks radiating from impact origin.
 */
export function drawSparks(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  elapsed: number,
  seed = 77,
  count = 46,
): void {
  if (elapsed < 0 || elapsed > 1.7) return;
  const rng = seededRand(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const dir = rng() > 0.5 ? 1 : -1;
    const angle = dir === 1 ? -0.1 - rng() * 0.95 : Math.PI + 0.1 + rng() * 0.95;
    const speed = 220 + rng() * 580;
    const life = 0.45 + rng() * 0.95;
    if (elapsed > life) continue;

    const px = ox + (rng() - 0.5) * 90 + Math.cos(angle) * speed * elapsed;
    const py = oy + Math.sin(angle) * speed * elapsed + 420 * elapsed * elapsed;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed + 840 * elapsed;
    const alpha = clamp(1 - elapsed / life);

    ctx.strokeStyle = i % 3 === 0 ? `rgba(255, 224, 178, ${alpha})` : `rgba(217, 90, 43, ${alpha})`;
    ctx.lineWidth = i % 4 === 0 ? 3.2 : 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - vx * 0.032, py - vy * 0.032);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Subtle ambient embers rising on dark Layer A macro plates.
 */
export function drawFloatingEmbers(ctx: CanvasRenderingContext2D, t: number, count = 26): void {
  const rng = seededRand(505);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const xBase = 260 + rng() * 1400;
    const yBase = 480 + rng() * 480;
    const speed = 28 + rng() * 52;
    const life = (t * 0.25 + rng()) % 1;
    const x = xBase + Math.sin(t * 1.4 + i) * 32;
    const y = yBase - life * speed * 5.2;
    const r = 1.4 + rng() * 3.0;
    const alpha = Math.sin(life * Math.PI) * 0.72;
    ctx.fillStyle = `rgba(217, 90, 43, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Ken Burns pan/zoom frame for Layer A macro photos & Layer C archival engravings.
 */
export function drawPlateImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  progress: number,
  opts: {
    zoomStart?: number;
    zoomEnd?: number;
    panXStart?: number;
    panXEnd?: number;
    panYStart?: number;
    panYEnd?: number;
  } = {},
): void {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const {
    zoomStart = 1.0,
    zoomEnd = 1.07,
    panXStart = 0,
    panXEnd = 0,
    panYStart = 0,
    panYEnd = 0,
  } = opts;
  const scale = lerp(zoomStart, zoomEnd, progress);
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = VIDEO.width / VIDEO.height;

  let drawW = VIDEO.width;
  let drawH = VIDEO.height;
  if (imgAspect > canvasAspect) {
    drawW = VIDEO.height * imgAspect;
  } else {
    drawH = VIDEO.width / imgAspect;
  }
  drawW *= scale;
  drawH *= scale;

  const ox = (VIDEO.width - drawW) / 2 + lerp(panXStart, panXEnd, progress);
  const oy = (VIDEO.height - drawH) / 2 + lerp(panYStart, panYEnd, progress);
  ctx.drawImage(img, ox, oy, drawW, drawH);
}
