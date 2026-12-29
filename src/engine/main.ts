/**
 * The Patent Ledger — Browser Preview & Deterministic CDP Render Entry
 * Exposes window.renderFrame(timeSec) and window.__PATENT_LEDGER_READY__ for headless export.
 */
import { VIDEO } from '../theme/engravingTheme';
import { EpisodeAssets, ShotTiming, renderEp23Frame } from '../scenes/ep23SteamHammer';

declare global {
  interface Window {
    renderFrame: (timeSec: number) => void;
    __PATENT_LEDGER_READY__: boolean;
    __PATENT_LEDGER_DURATION__: number;
  }
}

const IMAGE_MANIFEST: Record<string, string> = {
  shot01: './images/ep23/shot01_macro_anvil.jpg',
  shot02: './images/ep23/shot02_nasmyth_1839.jpg',
  shot03: './images/ep23/shot03_lecreusot_1840.jpg',
  shot10: './images/ep23/shot10_bridgewater_yard.jpg',
  shot12: './images/ep23/shot12_macro_closing.jpg',
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

async function boot(): Promise<void> {
  const canvas = document.getElementById('stage') as HTMLCanvasElement;
  canvas.width = VIDEO.width;
  canvas.height = VIDEO.height;
  const ctx = canvas.getContext('2d')!;

  // Ensure EB Garamond fonts are loaded before first deterministic capture
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const images: Record<string, HTMLImageElement> = {};
  await Promise.all(
    Object.entries(IMAGE_MANIFEST).map(async ([key, url]) => {
      images[key] = await loadImage(url);
    }),
  );

  let timings: ShotTiming[] = [];
  try {
    const res = await fetch('./audio/ep23/timings.json');
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.shots)) timings = json.shots;
    }
  } catch {
    // Fallback default timings built into scene module
  }

  const assets: EpisodeAssets = { images, timings };

  window.renderFrame = (timeSec: number) => {
    renderEp23Frame(ctx, timeSec, assets);
  };
  window.__PATENT_LEDGER_DURATION__ = VIDEO.durationSec;

  // Draw initial frame
  window.renderFrame(0);
  window.__PATENT_LEDGER_READY__ = true;

  // Interactive preview controls (hidden in ?render=1 headless mode)
  const params = new URLSearchParams(window.location.search);
  if (params.get('render') === '1') {
    document.body.classList.add('render-mode');
    return;
  }

  const scrub = document.getElementById('scrub') as HTMLInputElement;
  const timeLabel = document.getElementById('timeLabel') as HTMLElement;
  const playBtn = document.getElementById('playBtn') as HTMLButtonElement;
  const audio = document.getElementById('masterAudio') as HTMLAudioElement | null;

  let playing = false;
  let rafId = 0;
  let startWall = 0;
  let startTime = 0;

  const updateUI = (t: number) => {
    window.renderFrame(t);
    scrub.value = t.toFixed(2);
    const shotNum = Math.min(12, Math.floor(t / 5) + 1);
    timeLabel.textContent = `${t.toFixed(2)}s / ${VIDEO.durationSec}s · Planche ${shotNum}/12`;
  };

  const tick = () => {
    if (!playing) return;
    const t = audio && !audio.paused ? audio.currentTime : startTime + (performance.now() - startWall) / 1000;
    if (t >= VIDEO.durationSec) {
      playing = false;
      playBtn.textContent = 'Lire';
      updateUI(VIDEO.durationSec);
      return;
    }
    updateUI(t);
    rafId = requestAnimationFrame(tick);
  };

  playBtn.addEventListener('click', () => {
    if (playing) {
      playing = false;
      cancelAnimationFrame(rafId);
      audio?.pause();
      playBtn.textContent = 'Lire';
    } else {
      playing = true;
      startTime = parseFloat(scrub.value) || 0;
      if (startTime >= VIDEO.durationSec - 0.1) startTime = 0;
      startWall = performance.now();
      if (audio) {
        audio.currentTime = startTime;
        audio.play().catch(() => undefined);
      }
      playBtn.textContent = 'Pause';
      tick();
    }
  });

  scrub.addEventListener('input', () => {
    const t = parseFloat(scrub.value) || 0;
    if (audio) audio.currentTime = t;
    startTime = t;
    startWall = performance.now();
    updateUI(t);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-shot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.shot || 0);
      const t = idx * 5 + 0.5;
      if (audio) audio.currentTime = t;
      startTime = t;
      startWall = performance.now();
      updateUI(t);
    });
  });
}

boot().catch((err) => {
  console.error('Boot failed:', err);
});
