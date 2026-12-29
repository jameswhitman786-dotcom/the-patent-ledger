# The Patent Ledger — Studio de Documentaires Techniques

Moteur de production léger **HTML5 Canvas / TypeScript / FFmpeg** conçu pour créer des documentaires d'histoire de l'ingénierie dans l'esthétique des planches gravées du XIXe siècle (palette crème `#F3ECE0`, encre charbon `#201D19`, accent unique terre cuite brûlée `#D95A2B`).

Optimisé pour les machines modestes (ex. Intel Core i5-6300U, 8 Go RAM, SSD) — aucune dépendance lourde type Remotion ou Chromium embarqué.

## Pilote inclus : Planche XXIII (`fr-FR`, 60 s, 1080p @ 24 fps)

**Sujet :** Le marteau-pilon à vapeur de **James Nasmyth** (1839, brevet 1842) & **François Bourdon** (Le Creusot, 1840) + perfectionnement du tiroir automatique de **Robert Wilson**.
- 12 plans uniques de 5,0 s (zéro répétition, zéro préfixe « Chapitre / Section »)
- Couche A : macros réalistes générées par IA (plans 01 & 12, étiquetées comme reconstitutions)
- Couche B : diagrammes mécaniques animés en code (`CrossSectionBar`, `ForceVectorArrow`, `DimensionCallout`, tiroir distributeur, écrasement + étincelles, fibres internes, freinage vapeur sur un œuf)
- Couche C : gravures sépia avec fumées, nuages et reflets d'eau animés en direct (plans 02, 03, 10)
- Audio `-14 LUFS` : narration française (`fr-FR-HenriNeural` via `edge-tts`) + bruitages Foley procéduraux synchronisés à la milliseconde + sous-titres SRT français intégrés (`mov_text`)
- Miniature `1280×720` PNG (< 2 Mo) générée avec EB Garamond

## Structure du dépôt

```
src/
  theme/engravingTheme.ts      # Palette verrouillée, texture papier, bordures, pilules de sous-titres, transitions
  mechanisms/primitives.ts     # Primitives mécaniques réutilisables (poutre déformable, vecteurs, cotes, engrenages, rouleaux obliques, fumées)
  scenes/ep23SteamHammer.ts    # Timeline complète du pilote 60 s (12 plans uniques)
  engine/main.ts               # Lecteur de prévisualisation + point d'entrée window.renderFrame(t)
public/
  fonts/                       # EB Garamond (Regular / Bold / Italic)
  images/ep23/                 # Planches générées (reconstitutions artistiques, sans filigrane)
  audio/ep23/                  # Narration, timings.json et mix master -14 LUFS
  subtitles/ep23_pilot_fr.srt  # Sous-titres français synchronisés
scripts/
  audio/generate_ep23_audio.py # Synthèse vocale fr-FR + Foley NumPy/SciPy + loudnorm FFmpeg
  render/build.mjs             # Bundler esbuild
  render/serve.mjs             # Serveur de prévisualisation local
  render/render-cdp.mjs        # Rendu déterministe Chrome CDP -> FFmpeg pipe (zéro dépendance npm lourde)
  thumbnails/generate_ep23_thumbnail.py
  validation/qc_video.py       # Vérification ffprobe, LUFS, images noires et planche-contact 4×3
docs/
  research/                    # Audit environnement & vérification des chaînes de référence
  brand/                       # 20 noms, identité visuelle et guide de marque
  production/                  # Base des 25 sujets, évaluation top 5 et SEO français EP 23
```

## Installation rapide (Windows / Linux / macOS)

Prérequis gratuits :
- **Node.js 22+** (`WebSocket` natif utilisé pour CDP)
- **Google Chrome** ou **Microsoft Edge** (déjà présent sur Windows)
- **FFmpeg** (`winget install Gyan.FFmpeg` sur Windows, `sudo apt install ffmpeg` sur Ubuntu)
- **Python 3.10+** avec `numpy`, `scipy`, `pillow`, `edge-tts`

```bash
npm install
pip install numpy scipy pillow edge-tts
```

## Commandes de production

```bash
# 1. Vérifier les types TypeScript
npm run typecheck

# 2. Générer la narration française, les bruitages Foley et le master -14 LUFS + SRT
npm run audio:ep23

# 3. Générer la miniature 1280x720 (< 2 Mo)
npm run thumb:ep23

# 4. Compiler et prévisualiser dans le navigateur (avec barre de lecture et accès aux 12 plans)
npm run build
npm run preview
# Ouvrir http://127.0.0.1:4173

# 5. Rendre le MP4 final 1920x1080 @ 24 fps avec audio -14 LUFS et sous-titres FR intégrés
npm run render:ep23

# 6. Contrôle qualité (ffprobe + LUFS + détection d'écrans noirs + planche-contact 4x3)
npm run qc:ep23
```

## Produire un nouvel épisode rapidement

1. Dupliquer `src/scenes/ep23SteamHammer.ts` en `src/scenes/epXX_<nom>.ts`.
2. Ajouter les nouvelles illustrations dans `public/images/epXX/` (zéro réutilisation de planche).
3. Copier et adapter `scripts/audio/generate_ep23_audio.py` avec les nouvelles répliques `fr-FR` et les repères temporels Foley.
4. Réutiliser librement `engravingTheme.ts` et `primitives.ts` (`drawCrossSectionBar`, `drawForceVectorArrow`, `drawDimensionCallout`, `drawRotatingGear`, `drawSkewedRollers`, `drawLivingSmoke`, `drawWaterRipples`, `drawSparks`).
5. Mettre à jour `IMAGE_MANIFEST` dans `src/engine/main.ts`, puis lancer `audio` → `thumb` → `render` → `qc`.

## Sources historiques vérifiées (EP 23)

- [James Nasmyth — Encyclopædia Britannica](https://www.britannica.com/biography/James-Nasmyth)
- [James Nasmyth and the Steam Hammer (1839) — Scottish Inventions](https://scottishinventions.com/inventions/steam-hammer)
- [Steam Hammer — World History Encyclopedia](https://www.worldhistory.org/Steam_Hammer/)

> Les illustrations visuelles générées par IA sont des reconstitutions artistiques originales et ne sont jamais présentées comme des archives photographiques authentiques.
