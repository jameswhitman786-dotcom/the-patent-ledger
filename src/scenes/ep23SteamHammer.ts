/**
 * EP 23 — 60-Second French Pilot (fr-FR):
 * "Le marteau-pilon à vapeur de James Nasmyth & François Bourdon (1839–1842)"
 * 12 UNIQUE 5.0-second shots (zero repeats, zero chapter cards).
 * Exact audio sync points:
 *   - Main hammer impact boom: t = 32.10s (shot07 local = 2.10s)
 *   - Secondary forge tap:     t = 34.05s (shot07 local = 4.05s)
 *   - Delicate egg-crack tick: t = 42.65s (shot09 local = 2.65s)
 */
import {
  FONTS,
  PALETTE,
  VIDEO,
  clamp,
  drawCaptionPill,
  drawFloatingYearCounter,
  drawHatchRect,
  drawPaperSlideWipe,
  drawParchmentBase,
  drawPlateBorder,
  drawPlateTag,
  drawVignette,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  range,
} from '../theme/engravingTheme';
import {
  drawCrossSectionBar,
  drawDimensionCallout,
  drawDriftingClouds,
  drawFloatingEmbers,
  drawForceVectorArrow,
  drawLivingSmoke,
  drawPlateImage,
  drawSparks,
  drawWaterRipples,
} from '../mechanisms/primitives';

export interface ShotTiming {
  id: string;
  index: number;
  shotStart: number;
  shotEnd: number;
  captionStart: number;
  captionEnd: number;
  text: string;
}

export interface EpisodeAssets {
  images: Record<string, HTMLImageElement>;
  timings: ShotTiming[];
}

const DEFAULT_CAPTIONS: ShotTiming[] = [
  { id: 'shot01', index: 1, shotStart: 0, shotEnd: 5, captionStart: 0.22, captionEnd: 4.6, text: "Comment façonner un arbre de navire de plusieurs tonnes, quand aucun forgeron ne peut le soulever ?" },
  { id: 'shot02', index: 2, shotStart: 5, shotEnd: 10, captionStart: 5.22, captionEnd: 9.6, text: "Novembre 1839. Près de Manchester, James Nasmyth esquisse une machine verticale dans son carnet." },
  { id: 'shot03', index: 3, shotStart: 10, shotEnd: 15, captionStart: 10.22, captionEnd: 14.6, text: "Au Creusot, le Français François Bourdon bâtit déjà le premier modèle fonctionnel en 1840." },
  { id: 'shot04', index: 4, shotStart: 15, shotEnd: 20, captionStart: 15.22, captionEnd: 19.6, text: "Les anciens marteaux à bascule frappaient de biais : plus le bloc était haut, plus le coup déviait." },
  { id: 'shot05', index: 5, shotStart: 20, shotEnd: 25, captionStart: 20.22, captionEnd: 24.6, text: "La réponse est simple : dresser le cylindre à vapeur directement à la verticale de l'enclume." },
  { id: 'shot06', index: 6, shotStart: 25, shotEnd: 30, captionStart: 25.22, captionEnd: 29.6, text: "Le tiroir automatique de Robert Wilson dose alors la vapeur avec une précision inédite." },
  { id: 'shot07', index: 7, shotStart: 30, shotEnd: 35, captionStart: 30.22, captionEnd: 34.6, text: "La masse tombe bien droit, et l'acier brûlant s'écrase comme de l'argile chaude." },
  { id: 'shot08', index: 8, shotStart: 35, shotEnd: 40, captionStart: 35.22, captionEnd: 39.6, text: "À l'intérieur du bloc, les fibres métalliques s'alignent et chassent les vides fragiles." },
  { id: 'shot09', index: 9, shotStart: 40, shotEnd: 45, captionStart: 40.22, captionEnd: 44.6, text: "Un coussin de vapeur freine la chute : il fêle un œuf sans briser le verre." },
  { id: 'shot10', index: 10, shotStart: 45, shotEnd: 50, captionStart: 45.22, captionEnd: 49.6, text: "Entre 1843 et 1856, Bridgewater livre environ 493 marteaux-pilons dans le monde." },
  { id: 'shot11', index: 11, shotStart: 50, shotEnd: 55, captionStart: 50.22, captionEnd: 54.6, text: "Du coup oblique au coup vertical guidé, la forge entre dans l'industrie lourde." },
  { id: 'shot12', index: 12, shotStart: 55, shotEnd: 60, captionStart: 55.22, captionEnd: 59.6, text: "Un seul cylindre inversé, et la force brute obéit enfin à la main humaine." },
];

// ---- Individual Shot Renderers (u = local shot time 0..5s) ----

function renderShot01MacroOpen(ctx: CanvasRenderingContext2D, u: number, t: number, assets: EpisodeAssets): void {
  drawPlateImage(ctx, assets.images.shot01, easeInOutCubic(u / 5), {
    zoomStart: 1.0,
    zoomEnd: 1.08,
    panYStart: 10,
    panYEnd: -16,
  });
  drawVignette(ctx, 0.38);
  drawFloatingEmbers(ctx, t, 30);

  // Subtle archival title lockup (no "Chapitre" prefix!)
  const a = easeOutCubic(range(u, 0.35, 1.15)) * (1 - range(u, 4.1, 4.85));
  if (a > 0.01) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 24px ${FONTS.serif}`;
    ctx.fillText('THE PATENT LEDGER  ·  PLANCHE XXIII', 84, 118);

    ctx.fillStyle = PALETTE.whiteWarm;
    ctx.font = `700 54px ${FONTS.serif}`;
    ctx.fillText('Le géant de vapeur qui forgeait', 84, 178);
    ctx.fillText('le fer comme de l\u2019argile', 84, 236);

    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(84, 260);
    ctx.lineTo(84 + 260 * easeOutCubic(range(u, 0.55, 1.4)), 260);
    ctx.stroke();
    ctx.restore();
  }
  drawPlateBorder(ctx, VIDEO.width, VIDEO.height, true);
}

function renderShot02Nasmyth1839(ctx: CanvasRenderingContext2D, u: number, t: number, assets: EpisodeAssets): void {
  drawPlateImage(ctx, assets.images.shot02, easeInOutCubic(u / 5), {
    zoomStart: 1.0,
    zoomEnd: 1.07,
    panXStart: -24,
    panXEnd: 24,
  });
  // Live rising steam wisps from the foundry hammer & hearth
  drawLivingSmoke(
    ctx,
    [
      { x: 1415, y: 270, driftX: 48, riseSpeed: 120, scale: 0.9, seed: 101 },
      { x: 1010, y: 500, driftX: -28, riseSpeed: 110, scale: 0.72, seed: 102 },
    ],
    t,
  );
  drawVignette(ctx, 0.16);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 1', 'Fonderie Bridgewater, Patricroft (reconstitution gravée)', easeOutCubic(range(u, 0.2, 0.9)));
  drawFloatingYearCounter(ctx, '1839', 'James Nasmyth · 24 nov.', 1420, 128, easeOutCubic(range(u, 0.45, 1.15)));
}

function renderShot03LeCreusot1840(ctx: CanvasRenderingContext2D, u: number, t: number, assets: EpisodeAssets): void {
  drawPlateImage(ctx, assets.images.shot03, easeInOutCubic(u / 5), {
    zoomStart: 1.02,
    zoomEnd: 1.08,
    panXStart: 28,
    panXEnd: -20,
  });
  // Living sky clouds + rolling chimney smoke + canal water ripples!
  drawDriftingClouds(ctx, t, 55, 255);
  drawLivingSmoke(
    ctx,
    [
      { x: 646, y: 375, driftX: 165, riseSpeed: 175, scale: 1.05, dark: true, seed: 201 },
      { x: 1190, y: 332, driftX: 210, riseSpeed: 190, scale: 1.25, dark: true, seed: 202 },
      { x: 1320, y: 455, driftX: 150, riseSpeed: 145, scale: 0.95, dark: false, seed: 203 },
      { x: 1508, y: 465, driftX: 135, riseSpeed: 130, scale: 0.85, dark: true, seed: 204 },
    ],
    t,
  );
  drawWaterRipples(ctx, 790, 740, 1080, 290, t);
  drawVignette(ctx, 0.14);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 2', 'Forges du Creusot, France (reconstitution gravée)', easeOutCubic(range(u, 0.2, 0.9)));
  drawFloatingYearCounter(ctx, '1840', 'François Bourdon · 1er modèle', 136, 128, easeOutCubic(range(u, 0.45, 1.15)));
}

function renderShot04TiltHammerProblem(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 3', 'Limite du marteau à bascule (frappe oblique)', 1);

  const anvilX = 1140;
  const anvilY = 740;
  const pivotX = 560;
  const pivotY = 590;

  // Floor baseline
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(220, anvilY);
  ctx.lineTo(1700, anvilY);
  ctx.stroke();
  drawHatchRect(ctx, 220, anvilY, 1480, 46, 12, -45, 'rgba(32,29,25,0.16)');

  // Pivot stanchion
  ctx.fillStyle = PALETTE.steelMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(pivotX - 52, anvilY);
  ctx.lineTo(pivotX - 24, pivotY - 26);
  ctx.lineTo(pivotX + 24, pivotY - 26);
  ctx.lineTo(pivotX + 52, anvilY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tall iron block on anvil (too tall for flat hit!)
  const blockW = 240;
  const blockH = 210;
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(anvilX - 150, anvilY - 90, 300, 90);
  ctx.strokeRect(anvilX - 150, anvilY - 90, 300, 90);
  drawHatchRect(ctx, anvilX - 150, anvilY - 90, 300, 90, 9, 45, 'rgba(255,250,240,0.18)');

  const blockTop = anvilY - 90 - blockH;
  ctx.fillStyle = '#C96D4B';
  ctx.fillRect(anvilX - blockW / 2, blockTop, blockW, blockH);
  drawHatchRect(ctx, anvilX - blockW / 2, blockTop, blockW, blockH, 10, -45, 'rgba(32,29,25,0.22)');
  ctx.strokeRect(anvilX - blockW / 2, blockTop, blockW, blockH);

  // Dashed arc showing curved glancing path
  const armLen = 580;
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 90, 43, 0.55)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, armLen, -0.78, 0.16);
  ctx.stroke();
  ctx.restore();

  // Swing lever arm repeatedly slamming at a bad oblique angle
  const cycle = (u * 0.65) % 1;
  const lift = Math.sin(cycle * Math.PI);
  const angle = lerp(-0.28, -0.66, lift);

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  // Wooden/iron beam
  ctx.fillStyle = PALETTE.steelLight;
  ctx.fillRect(-150, -22, armLen + 170, 44);
  drawHatchRect(ctx, -150, -22, armLen + 170, 44, 14, 0, 'rgba(32,29,25,0.16)');
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.strokeRect(-150, -22, armLen + 170, 44);

  // Hammer head angled obliquely
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(armLen - 45, 22, 92, 118);
  ctx.strokeRect(armLen - 45, 22, 92, 118);
  // Highlight oblique edge!
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(armLen - 45, 140);
  ctx.lineTo(armLen + 47, 140);
  ctx.stroke();
  ctx.restore();

  // Pivot pin
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 14, 0, Math.PI * 2);
  ctx.fill();

  // Callouts showing the angular flaw
  drawForceVectorArrow(ctx, {
    x1: anvilX + 100,
    y1: blockTop - 135,
    x2: anvilX - 40,
    y2: blockTop + 4,
    label: 'Impact oblique',
    labelOffsetY: -22,
    progress: range(u, 0.7, 1.8),
  });
  drawDimensionCallout(ctx, {
    ax: anvilX + blockW / 2,
    ay: blockTop + 18,
    lx: anvilX + 240,
    ly: blockTop - 40,
    title: 'Angle d\u2019attaque faussé',
    subtitle: 'Perte de force sur pièce haute',
    align: 'left',
    progress: range(u, 1.1, 2.3),
    accent: true,
  });
  drawDimensionCallout(ctx, {
    ax: pivotX,
    ay: pivotY + 60,
    lx: 360,
    ly: 420,
    title: 'Course en arc fixe',
    subtitle: 'Hauteur utile limitée',
    align: 'right',
    progress: range(u, 1.8, 3.0),
  });
}

function renderShot05VerticalCylinder(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 4', 'Principe vertical inversé — Coupe du cylindre', 1);

  const cx = 960;
  const floorY = 820;
  const pistonLift = easeInOutCubic(range(u, 0.8, 3.2)) * 120;
  const pistonY = 395 - pistonLift;

  // Heavy cast-iron A-frame arches (left & right)
  ctx.save();
  ctx.fillStyle = PALETTE.steelLight;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * 310, floorY);
    ctx.lineTo(cx + s * 225, floorY);
    ctx.lineTo(cx + s * 165, 510);
    ctx.lineTo(cx + s * 135, 390);
    ctx.lineTo(cx + s * 210, 390);
    ctx.lineTo(cx + s * 265, 540);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Guide rail highlight
    ctx.strokeStyle = PALETTE.inkSoft;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + s * 132, 405);
    ctx.lineTo(cx + s * 132, 705);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
  }

  // Inverted steam cylinder housing (cutaway)
  const cylW = 220;
  const cylH = 260;
  const cylTop = 140;
  ctx.fillStyle = PALETTE.steelMid;
  ctx.fillRect(cx - cylW / 2 - 22, cylTop - 16, cylW + 44, cylH + 32);
  drawHatchRect(ctx, cx - cylW / 2 - 22, cylTop - 16, 22, cylH + 32, 7, -45, 'rgba(32,29,25,0.42)');
  drawHatchRect(ctx, cx + cylW / 2, cylTop - 16, 22, cylH + 32, 7, -45, 'rgba(32,29,25,0.42)');
  ctx.strokeRect(cx - cylW / 2 - 22, cylTop - 16, cylW + 44, cylH + 32);

  // Cylinder bore interior
  ctx.fillStyle = '#EAE0CE';
  ctx.fillRect(cx - cylW / 2, cylTop, cylW, cylH);
  ctx.strokeRect(cx - cylW / 2, cylTop, cylW, cylH);

  // Pressurized steam glowing orange below the rising piston!
  const steamTop = pistonY;
  const steamH = cylTop + cylH - steamTop;
  if (steamH > 4) {
    const sg = ctx.createLinearGradient(cx, cylTop + cylH, cx, steamTop);
    sg.addColorStop(0, 'rgba(217, 90, 43, 0.72)');
    sg.addColorStop(1, 'rgba(217, 90, 43, 0.22)');
    ctx.fillStyle = sg;
    ctx.fillRect(cx - cylW / 2 + 2, steamTop, cylW - 4, steamH);
  }

  // Piston disk + rod
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(cx - cylW / 2 + 4, pistonY - 26, cylW - 8, 28);
  ctx.strokeRect(cx - cylW / 2 + 4, pistonY - 26, cylW - 8, 28);

  // Piston rod descending vertically straight to hammer tup
  const rodW = 34;
  ctx.fillStyle = PALETTE.steelMid;
  ctx.fillRect(cx - rodW / 2, pistonY, rodW, 290);
  ctx.strokeRect(cx - rodW / 2, pistonY, rodW, 290);

  // Vertical hammer tup block sliding between guides
  const tupY = pistonY + 260;
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(cx - 122, tupY, 244, 118);
  drawHatchRect(ctx, cx - 122, tupY, 244, 118, 9, 45, 'rgba(255,250,240,0.16)');
  ctx.strokeRect(cx - 122, tupY, 244, 118);
  // Active bottom die edge
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 118, tupY + 118);
  ctx.lineTo(cx + 118, tupY + 118);
  ctx.stroke();

  // Anvil below
  ctx.fillStyle = PALETTE.steelDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(cx - 165, floorY - 82, 330, 82);
  ctx.strokeRect(cx - 165, floorY - 82, 330, 82);
  ctx.restore();

  // Vertical guide axis dashed line
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 90, 43, 0.45)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, 100);
  ctx.lineTo(cx, floorY + 12);
  ctx.stroke();
  ctx.restore();

  // Steam inlet pipe & arrow
  drawForceVectorArrow(ctx, {
    x1: cx - 290,
    y1: cylTop + cylH - 34,
    x2: cx - cylW / 2 - 12,
    y2: cylTop + cylH - 34,
    label: 'Vapeur',
    labelOffsetY: -18,
    progress: range(u, 0.5, 1.5),
  });
  // Upward lift vector
  drawForceVectorArrow(ctx, {
    x1: cx + 190,
    y1: tupY + 90,
    x2: cx + 190,
    y2: tupY - 40,
    label: '90° vertical',
    labelOffsetY: -55,
    progress: range(u, 1.2, 2.8),
  });

  drawDimensionCallout(ctx, {
    ax: cx + cylW / 2 + 22,
    ay: cylTop + 70,
    lx: cx + 320,
    ly: cylTop + 40,
    title: 'Cylindre inversé',
    subtitle: 'Guidage rectiligne strict',
    align: 'left',
    progress: range(u, 0.9, 2.1),
  });
  drawDimensionCallout(ctx, {
    ax: cx - 122,
    ay: tupY + 56,
    lx: cx - 340,
    ly: tupY + 10,
    title: 'Masse guidée',
    subtitle: 'Chute droite sans déviation',
    align: 'right',
    progress: range(u, 1.6, 2.8),
    accent: true,
  });
}

function renderShot06SlideValve(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 5', 'Tiroir distributeur automatique (perfectionnement Robert Wilson)', 1);

  const phase = Math.sin(u * Math.PI * 1.45); // oscillates smoothly -1..1
  const valveShift = phase * 58;
  const topActive = phase > 0;

  const cylX = 990;
  const cylY = 230;
  const cylW = 290;
  const cylH = 440;

  // Main cylinder body cutaway
  ctx.fillStyle = PALETTE.steelMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(cylX - 28, cylY - 22, cylW + 56, cylH + 44);
  drawHatchRect(ctx, cylX - 28, cylY - 22, 28, cylH + 44, 7, -45, 'rgba(32,29,25,0.4)');
  drawHatchRect(ctx, cylX + cylW, cylY - 22, 28, cylH + 44, 7, -45, 'rgba(32,29,25,0.4)');
  ctx.strokeRect(cylX - 28, cylY - 22, cylW + 56, cylH + 44);

  ctx.fillStyle = '#EAE0CE';
  ctx.fillRect(cylX, cylY, cylW, cylH);
  ctx.strokeRect(cylX, cylY, cylW, cylH);

  // Piston oscillating out of phase with valve
  const pistonY = cylY + 190 - Math.cos(u * Math.PI * 1.45) * 88;
  // Upper steam chamber tint
  ctx.fillStyle = topActive ? 'rgba(217, 90, 43, 0.52)' : 'rgba(141,133,123,0.12)';
  ctx.fillRect(cylX + 2, cylY + 2, cylW - 4, pistonY - cylY - 16);
  // Lower steam chamber tint
  ctx.fillStyle = !topActive ? 'rgba(217, 90, 43, 0.52)' : 'rgba(141,133,123,0.12)';
  ctx.fillRect(cylX + 2, pistonY + 20, cylW - 4, cylY + cylH - (pistonY + 22));

  // Piston + rod
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(cylX + 4, pistonY - 16, cylW - 8, 36);
  ctx.strokeRect(cylX + 4, pistonY - 16, cylW - 8, 36);
  ctx.fillStyle = PALETTE.steelMid;
  ctx.fillRect(cylX + cylW / 2 - 16, pistonY + 20, 32, 290);
  ctx.strokeRect(cylX + cylW / 2 - 16, pistonY + 20, 32, 290);

  // Valve chest on left side of cylinder
  const chestX = 770;
  const chestY = 310;
  const chestW = 140;
  const chestH = 280;
  ctx.fillStyle = PALETTE.steelLight;
  ctx.fillRect(chestX, chestY, chestW, chestH);
  ctx.strokeRect(chestX, chestY, chestW, chestH);

  // Steam ports connecting chest to upper & lower cylinder
  const drawPort = (py: number, active: boolean) => {
    ctx.fillStyle = active ? 'rgba(217, 90, 43, 0.72)' : '#EAE0CE';
    ctx.fillRect(chestX + chestW - 2, py, cylX - (chestX + chestW) + 4, 34);
    ctx.strokeRect(chestX + chestW - 2, py, cylX - (chestX + chestW) + 4, 34);
  };
  drawPort(cylY + 78, topActive);
  drawPort(cylY + cylH - 112, !topActive);

  // Sliding D-valve spool
  const vx = chestX + 28;
  const vy = 415 + valveShift;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(vx, vy - 44, 84, 88);
  ctx.fillStyle = PALETTE.accent;
  ctx.fillRect(vx + 68, vy - 44, 16, 88);

  // Rocker lever linkage (animated left side)
  const leverX = 560;
  const leverY = 460;
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(leverX - 110, leverY - valveShift * 1.1);
  ctx.lineTo(vx + 42, vy);
  ctx.stroke();

  // Fulcrum triangle
  ctx.fillStyle = PALETTE.accent;
  ctx.beginPath();
  ctx.moveTo(leverX, leverY);
  ctx.lineTo(leverX - 24, leverY + 46);
  ctx.lineTo(leverX + 24, leverY + 46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Labels & intake arrow
  drawForceVectorArrow(ctx, {
    x1: chestX - 150,
    y1: 350,
    x2: chestX - 6,
    y2: 350,
    label: 'Admission vapeur',
    labelOffsetY: -22,
    progress: 1,
  });

  drawDimensionCallout(ctx, {
    ax: vx + 42,
    ay: vy + 40,
    lx: 610,
    ly: 690,
    title: 'Tiroir mobile',
    subtitle: 'Alterne la pression haut / bas',
    align: 'right',
    progress: range(u, 0.3, 1.3),
    accent: true,
  });
  drawDimensionCallout(ctx, {
    ax: cylX + cylW + 28,
    ay: pistonY,
    lx: cylX + cylW + 130,
    ly: 420,
    title: topActive ? 'Course descendante' : 'Course ascendante',
    subtitle: topActive ? 'Poussée vapeur vers le bas' : 'Levée douce par vapeur inférieure',
    align: 'left',
    progress: 1,
    accent: true,
  });
}

function renderShot07ImpactDeformation(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);

  // Camera shake triggered right at u = 2.10s (t = 32.10s exact audio hit!) and subtle tap at 4.05s
  const dt1 = u - 2.10;
  const dt2 = u - 4.05;
  let shakeX = 0;
  let shakeY = 0;
  if (dt1 > 0 && dt1 < 0.45) {
    const mag = Math.exp(-dt1 * 11) * 18;
    shakeX = Math.sin(dt1 * 90) * mag;
    shakeY = Math.cos(dt1 * 76) * mag * 0.85;
  } else if (dt2 > 0 && dt2 < 0.25) {
    const mag = Math.exp(-dt2 * 14) * 7;
    shakeY = Math.cos(dt2 * 85) * mag;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  const cx = 960;
  const anvilTop = 760;

  // Heavy anvil block
  ctx.fillStyle = PALETTE.steelDark;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.fillRect(cx - 260, anvilTop, 520, 115);
  drawHatchRect(ctx, cx - 260, anvilTop, 520, 115, 10, -45, 'rgba(255,250,240,0.14)');
  ctx.strokeRect(cx - 260, anvilTop, 520, 115);

  // Deformation progression driven strictly by impact times!
  const comp1 = easeOutQuart(range(u, 2.10, 2.55)) * 0.78;
  const comp2 = easeOutQuart(range(u, 4.05, 4.35)) * 0.22;
  const compression = comp1 + comp2;
  const baseH = 190;
  const curH = baseH * lerp(1.0, 0.48, compression);
  const blockTop = anvilTop - curH;

  // Glowing hot forged billet squishing sideways!
  drawCrossSectionBar(ctx, {
    cx,
    baseY: anvilTop,
    baseW: 340,
    baseH,
    compression,
    heat: lerp(0.95, 0.72, u / 5),
    showFibers: true,
  });

  // Vertical hammer tup trajectory
  let tupBottom: number;
  if (u < 1.65) {
    tupBottom = lerp(280, 220, easeOutCubic(u / 1.65)); // raise high during pause
  } else if (u < 2.10) {
    tupBottom = lerp(220, anvilTop - baseH, easeInCubic((u - 1.65) / 0.45)); // plummet!
  } else if (u < 2.55) {
    tupBottom = blockTop; // crush down into hot steel
  } else if (u < 3.65) {
    tupBottom = lerp(blockTop, 360, easeInOutCubic((u - 2.55) / 1.1));
  } else if (u < 4.05) {
    tupBottom = lerp(360, blockTop, easeInCubic((u - 3.65) / 0.40));
  } else {
    tupBottom = blockTop;
  }

  // Piston rod above tup
  ctx.fillStyle = PALETTE.steelMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(cx - 26, -40, 52, tupBottom - 130);
  ctx.strokeRect(cx - 26, -40, 52, tupBottom - 130);

  // Massive hammer tup
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(cx - 195, tupBottom - 175, 390, 175);
  drawHatchRect(ctx, cx - 195, tupBottom - 175, 390, 175, 11, 45, 'rgba(255,250,240,0.16)');
  ctx.strokeRect(cx - 195, tupBottom - 175, 390, 175);
  // Active die face glowing orange on impact!
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = dt1 > -0.1 && dt1 < 0.7 ? 8 : 5;
  ctx.beginPath();
  ctx.moveTo(cx - 190, tupBottom);
  ctx.lineTo(cx + 190, tupBottom);
  ctx.stroke();

  // Compression shock flash & sparks on exact impact!
  if (dt1 >= 0 && dt1 < 0.22) {
    ctx.fillStyle = `rgba(217, 90, 43, ${(1 - dt1 / 0.22) * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(cx, blockTop + 14, 240 + dt1 * 480, 32 + dt1 * 80, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSparks(ctx, cx, blockTop + 6, dt1, 77, 56);
  drawSparks(ctx, cx, blockTop + 6, dt2, 91, 24);

  // Force arrow right during drop
  if (u > 1.55 && u < 2.9) {
    drawForceVectorArrow(ctx, {
      x1: cx + 270,
      y1: 240,
      x2: cx + 270,
      y2: 560,
      width: 6,
      headSize: 20,
      label: 'Chute + vapeur',
      labelOffsetY: 0,
      progress: range(u, 1.55, 2.05),
    });
  }
  ctx.restore();

  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 6', 'Écrasement vertical d\u2019un bloc chauffé au rouge (déformation schématisée)', 1);
  if (u > 2.2) {
    drawFloatingYearCounter(ctx, '−52 %', 'épaisseur (schéma)', 1380, 128, easeOutCubic(range(u, 2.2, 2.8)));
  }
}

function renderShot08MicroGrain(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 7', 'Alignement des fibres internes — Vue microscopique simplifiée', 1);

  const cx = 960;
  const cy = 530;
  const comp = easeInOutCubic(range(u, 0.5, 4.1));

  // Circular microscope engraving lens frame
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 305, 0, Math.PI * 2);
  ctx.fillStyle = '#EFE5D3';
  ctx.fill();
  ctx.clip();

  // Horizontal steel billet matrix inside lens
  const boxH = lerp(340, 165, comp);
  const boxW = lerp(420, 620, comp);
  const topY = cy - boxH / 2;

  ctx.fillStyle = 'rgba(217, 90, 43, 0.16)';
  ctx.fillRect(cx - boxW / 2, topY, boxW, boxH);

  // Grain fibers aligning horizontally + tiny internal voids closing!
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const f = (r + 0.5) / rows;
    const y0 = topY + f * boxH;
    ctx.strokeStyle = r === 4 ? PALETTE.accent : PALETTE.ink;
    ctx.lineWidth = r === 4 ? 3.2 : 2.1;
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const p = s / 40;
      const x = lerp(cx - boxW / 2, cx + boxW / 2, p);
      const rough = (1 - comp) * (Math.sin(p * Math.PI * 7 + r * 1.4) * 16 + Math.cos(p * 19 + r) * 5);
      const y = y0 + rough;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Porous cavities shrinking to zero under compression
  const voidScale = 1 - comp;
  if (voidScale > 0.04) {
    const voids = [
      { dx: -110, dy: -46, rx: 32, ry: 16 },
      { dx: 85, dy: 28, rx: 38, ry: 18 },
      { dx: -15, dy: 52, rx: 24, ry: 12 },
      { dx: 125, dy: -38, rx: 20, ry: 11 },
    ];
    for (const v of voids) {
      ctx.fillStyle = PALETTE.parchment;
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx + v.dx * lerp(1, 1.35, comp), cy + v.dy * voidScale, v.rx * voidScale, v.ry * voidScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();

  // Double engraved lens ring
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 305, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 316, 0, Math.PI * 2);
  ctx.stroke();

  // Vertical opposing compression arrows
  drawForceVectorArrow(ctx, { x1: cx - 130, y1: 155, x2: cx - 130, y2: 265, width: 5, progress: range(u, 0.3, 1.3) });
  drawForceVectorArrow(ctx, { x1: cx + 130, y1: 155, x2: cx + 130, y2: 265, width: 5, progress: range(u, 0.3, 1.3) });
  drawForceVectorArrow(ctx, { x1: cx - 130, y1: 880, x2: cx - 130, y2: 785, width: 5, progress: range(u, 0.3, 1.3) });
  drawForceVectorArrow(ctx, { x1: cx + 130, y1: 880, x2: cx + 130, y2: 785, width: 5, progress: range(u, 0.3, 1.3) });

  drawDimensionCallout(ctx, {
    ax: cx + 210,
    ay: cy,
    lx: 1380,
    ly: 440,
    title: 'Fibres orientées',
    subtitle: 'Structure plus dense et homogène',
    align: 'left',
    progress: range(u, 1.8, 3.0),
    accent: true,
  });
  drawDimensionCallout(ctx, {
    ax: cx - 220,
    ay: cy - 35,
    lx: 515,
    ly: 420,
    title: 'Cavités refermées',
    subtitle: 'Représentation pédagogique',
    align: 'right',
    progress: range(u, 0.9, 2.2),
  });
}

function renderShot09EggPrecision(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 8', 'Démonstration de précision — Coussin de vapeur sous le piston', 1);

  const cx = 960;
  const tableY = 780;
  const glassTopY = 588;
  const eggTopY = 516;

  // Table line
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(360, tableY);
  ctx.lineTo(1560, tableY);
  ctx.stroke();

  // Delicate wine glass outline
  ctx.save();
  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = 'rgba(255, 252, 245, 0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx - 56, glassTopY);
  ctx.lineTo(cx + 56, glassTopY);
  ctx.quadraticCurveTo(cx + 54, 675, cx + 10, 686);
  ctx.lineTo(cx + 9, tableY - 12);
  ctx.lineTo(cx + 50, tableY - 2);
  ctx.lineTo(cx - 50, tableY - 2);
  ctx.lineTo(cx - 9, tableY - 12);
  ctx.lineTo(cx - 10, 686);
  ctx.quadraticCurveTo(cx - 54, 675, cx - 56, glassTopY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Egg perched gently inside rim
  ctx.fillStyle = '#FBF6EC';
  ctx.beginPath();
  ctx.ellipse(cx, 560, 36, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Subtle crack appears at exact audio tick t = 42.65s (u = 2.65s)!
  const cracked = u >= 2.65;
  if (cracked) {
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, eggTopY + 1);
    ctx.lineTo(cx - 8, eggTopY + 14);
    ctx.lineTo(cx + 5, eggTopY + 23);
    ctx.lineTo(cx - 4, eggTopY + 34);
    ctx.stroke();
    // Delicate ripple ring right at contact
    const dr = u - 2.65;
    if (dr < 0.7) {
      ctx.strokeStyle = `rgba(217, 90, 43, ${(1 - dr / 0.7) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, eggTopY, 12 + dr * 95, Math.PI, 0);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Giant hammer head gently decelerating onto eggTopY!
  let tupBottom: number;
  if (u < 2.65) {
    tupBottom = lerp(195, eggTopY + 1, easeOutQuart(u / 2.65));
  } else if (u < 3.1) {
    tupBottom = eggTopY + 1;
  } else {
    tupBottom = lerp(eggTopY + 1, 340, easeInOutCubic((u - 3.1) / 1.4));
  }

  // Soft steam cushion halo beneath tup as it decelerates!
  if (u > 1.0 && u < 3.6) {
    const cushionAlpha = Math.sin(range(u, 1.0, 3.6) * Math.PI) * 0.36;
    ctx.fillStyle = `rgba(217, 90, 43, ${cushionAlpha})`;
    ctx.beginPath();
    ctx.ellipse(cx, tupBottom + 16, 155, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Piston rod + giant steel tup
  ctx.fillStyle = PALETTE.steelMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillRect(cx - 24, -20, 48, tupBottom - 120);
  ctx.strokeRect(cx - 24, -20, 48, tupBottom - 120);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(cx - 190, tupBottom - 150, 380, 150);
  drawHatchRect(ctx, cx - 190, tupBottom - 150, 380, 150, 10, 45, 'rgba(255,250,240,0.16)');
  ctx.strokeRect(cx - 190, tupBottom - 150, 380, 150);
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 186, tupBottom);
  ctx.lineTo(cx + 186, tupBottom);
  ctx.stroke();

  // Upward brake arrows (steam cushion!)
  drawForceVectorArrow(ctx, {
    x1: cx - 140,
    y1: tupBottom + 115,
    x2: cx - 140,
    y2: tupBottom + 16,
    label: 'Coussin',
    labelOffsetY: 32,
    progress: range(u, 0.9, 2.2),
  });
  drawForceVectorArrow(ctx, {
    x1: cx + 140,
    y1: tupBottom + 115,
    x2: cx + 140,
    y2: tupBottom + 16,
    label: 'Freinage',
    labelOffsetY: 32,
    progress: range(u, 0.9, 2.2),
  });

  drawDimensionCallout(ctx, {
    ax: cx + 38,
    ay: eggTopY + 12,
    lx: cx + 260,
    ly: 610,
    title: cracked ? 'Coquille fêlée seulement' : 'Arrêt au millimètre',
    subtitle: 'Le verre reste parfaitement intact',
    align: 'left',
    progress: range(u, 2.1, 3.1),
    accent: true,
  });
}

function renderShot10BridgewaterYard(ctx: CanvasRenderingContext2D, u: number, t: number, assets: EpisodeAssets): void {
  drawPlateImage(ctx, assets.images.shot10, easeInOutCubic(u / 5), {
    zoomStart: 1.0,
    zoomEnd: 1.07,
    panXStart: -18,
    panXEnd: 22,
  });
  // Live rising steam plumes on the two giant hammers
  drawLivingSmoke(
    ctx,
    [
      { x: 545, y: 215, driftX: 70, riseSpeed: 160, scale: 1.1, seed: 301 },
      { x: 878, y: 315, driftX: 55, riseSpeed: 145, scale: 0.95, seed: 302 },
      { x: 1520, y: 375, driftX: 90, riseSpeed: 120, scale: 0.8, dark: true, seed: 303 },
    ],
    t,
  );
  drawVignette(ctx, 0.16);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 9', 'Production industrielle de marteaux-pilons (reconstitution gravée)', easeOutCubic(range(u, 0.2, 0.9)));

  // Animated odometer counter reaching 493!
  const countVal = Math.round(lerp(0, 493, easeOutCubic(range(u, 0.6, 2.8))));
  drawFloatingYearCounter(ctx, `~${countVal}`, 'machines · 1843–1856', 1368, 128, easeOutCubic(range(u, 0.35, 1.0)));
}

function renderShot11SplitComparison(ctx: CanvasRenderingContext2D, u: number): void {
  drawParchmentBase(ctx);
  drawPlateBorder(ctx);
  drawPlateTag(ctx, 'FIG. 10', 'Comparaison — Frappe oblique vs. frappe verticale guidée', 1);

  // Center vertical divider rule
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(960, 145);
  ctx.lineTo(960, 865);
  ctx.stroke();

  // LEFT — Tilt hammer
  ctx.textAlign = 'center';
  ctx.font = `700 30px ${FONTS.serif}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Marteau à bascule', 515, 210);
  ctx.font = `italic 22px ${FONTS.serif}`;
  ctx.fillText('Frappe oblique · course fixe', 515, 245);

  const lAng = lerp(-0.22, -0.58, (Math.sin(u * 2.4) + 1) / 2);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(540, 650, 210, 75);
  ctx.strokeRect(540, 650, 210, 75);
  ctx.save();
  ctx.translate(310, 520);
  ctx.rotate(lAng);
  ctx.fillStyle = PALETTE.steelLight;
  ctx.fillRect(-40, -14, 340, 28);
  ctx.strokeRect(-40, -14, 340, 28);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(270, 14, 62, 82);
  ctx.strokeRect(270, 14, 62, 82);
  ctx.restore();
  drawForceVectorArrow(ctx, { x1: 685, y1: 420, x2: 595, y2: 530, color: PALETTE.mutedGrey, width: 4, progress: range(u, 0.4, 1.4) });

  // RIGHT — Vertical Steam Hammer
  ctx.font = `700 30px ${FONTS.serif}`;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText('Marteau-pilon à vapeur', 1405, 210);
  ctx.font = `italic 22px ${FONTS.serif}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Impact plat 90° · dosage précis', 1405, 245);

  const rStroke = (Math.sin(u * 3.1 - Math.PI / 2) + 1) / 2;
  const rTupY = lerp(335, 535, rStroke);
  ctx.fillStyle = PALETTE.steelMid;
  ctx.fillRect(1386, 290, 38, rTupY - 290);
  ctx.strokeRect(1386, 290, 38, rTupY - 290);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(1310, rTupY, 190, 92);
  ctx.strokeRect(1310, rTupY, 190, 92);
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1312, rTupY + 92);
  ctx.lineTo(1498, rTupY + 92);
  ctx.stroke();

  ctx.fillStyle = PALETTE.accentSoft;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.fillRect(1310, 628, 190, 48);
  ctx.strokeRect(1310, 628, 190, 48);
  ctx.fillStyle = PALETTE.steelDark;
  ctx.fillRect(1285, 676, 240, 50);
  ctx.strokeRect(1285, 676, 240, 50);

  drawForceVectorArrow(ctx, { x1: 1555, y1: 350, x2: 1555, y2: 560, color: PALETTE.accent, width: 5, label: 'Contact total', labelOffsetY: 0, progress: range(u, 0.5, 1.5) });
}

function renderShot12MacroClosing(ctx: CanvasRenderingContext2D, u: number, t: number, assets: EpisodeAssets): void {
  drawPlateImage(ctx, assets.images.shot12, easeInOutCubic(u / 5), {
    zoomStart: 1.07,
    zoomEnd: 1.0,
    panXStart: 12,
    panXEnd: -12,
  });
  drawFloatingEmbers(ctx, t, 14);
  drawVignette(ctx, 0.42);

  // Subtle closing brand mark
  const a = easeOutCubic(range(u, 1.0, 2.2));
  if (a > 0.01) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 22px ${FONTS.serif}`;
    ctx.fillText('THE PATENT LEDGER', VIDEO.width - 96, 130);
    ctx.fillStyle = PALETTE.whiteWarm;
    ctx.font = `italic 34px ${FONTS.serif}`;
    ctx.fillText('L\u2019ingénierie impossible, planche par planche.', VIDEO.width - 96, 174);
    ctx.fillStyle = 'rgba(243,236,224,0.72)';
    ctx.font = `400 21px ${FONTS.serif}`;
    ctx.fillText('Sources : Britannica · Scottish Inventions · World History Encyclopedia', VIDEO.width - 96, 212);
    ctx.restore();
  }
  drawPlateBorder(ctx, VIDEO.width, VIDEO.height, true);

  // Calm fade out last 0.6s
  const fade = range(u, 4.4, 5.0);
  if (fade > 0) {
    ctx.fillStyle = `rgba(18, 16, 14, ${fade})`;
    ctx.fillRect(0, 0, VIDEO.width, VIDEO.height);
  }
}

export function renderEp23Frame(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  assets: EpisodeAssets,
): void {
  const t = clamp(timeSec, 0, VIDEO.durationSec);
  const shotIdx = Math.min(11, Math.floor(t / 5));
  const u = t - shotIdx * 5;

  ctx.save();
  ctx.clearRect(0, 0, VIDEO.width, VIDEO.height);

  switch (shotIdx) {
    case 0: renderShot01MacroOpen(ctx, u, t, assets); break;
    case 1: renderShot02Nasmyth1839(ctx, u, t, assets); break;
    case 2: renderShot03LeCreusot1840(ctx, u, t, assets); break;
    case 3: renderShot04TiltHammerProblem(ctx, u); break;
    case 4: renderShot05VerticalCylinder(ctx, u); break;
    case 5: renderShot06SlideValve(ctx, u); break;
    case 6: renderShot07ImpactDeformation(ctx, u); break;
    case 7: renderShot08MicroGrain(ctx, u); break;
    case 8: renderShot09EggPrecision(ctx, u); break;
    case 9: renderShot10BridgewaterYard(ctx, u, t, assets); break;
    case 10: renderShot11SplitComparison(ctx, u); break;
    case 11: renderShot12MacroClosing(ctx, u, t, assets); break;
  }

  // Physical archival paper-slide wipe on shot boundaries (skip shot07->08 continuous flow)
  const wipeBoundaries = [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];
  for (const b of wipeBoundaries) {
    if (Math.abs(t - b) < 0.22) {
      drawPaperSlideWipe(ctx, (t - (b - 0.22)) / 0.44);
    }
  }

  // Clean French caption pill synced strictly to narration timings
  const list = assets.timings.length === 12 ? assets.timings : DEFAULT_CAPTIONS;
  const active = list.find((s) => t >= s.captionStart && t <= s.captionEnd);
  if (active) {
    const fadeIn = range(t, active.captionStart, active.captionStart + 0.16);
    const fadeOut = 1 - range(t, active.captionEnd - 0.16, active.captionEnd);
    drawCaptionPill(ctx, active.text, Math.min(fadeIn, fadeOut));
  }

  ctx.restore();
}
