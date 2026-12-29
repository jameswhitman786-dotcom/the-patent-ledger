# TASK 1 & TASK 2 — Environment Audit & Reference Channel Research

## TASK 1 — Connected GitHub & Workspace Audit

Inspected on `2026-12-29` inside the remote Linux workspace (`/home/antigravity`):

| Item | Verified Status | Details |
| :--- | :--- | :--- |
| Connected GitHub account | ✅ Connected | `jameswhitman786-dotcom` |
| Existing GitHub repositories | ⚠️ None found | `gh repo list --limit 20` returned empty (no repo attached/created yet) |
| Workspace files | ⚠️ PDF only | `/home/antigravity/upload/eb902010-63e9-4074-8673-7cb49fd4a9c9/MASTER_README(1)-s2oaih.pdf` (THE IRON INDEX — Portable Master Kit v2 overview). Kit folders (`00_START_HERE/`–`08_EP02_AND_ARCHIVE/`) are **not** uploaded yet. |
| Node.js / npm | ✅ Installed | Node `v22.23.5`, npm `12.2.2` |
| Python | ✅ Installed | Python `3.12.16` |
| Headless Browser | ✅ Installed | `/usr/bin/google-chrome` |
| FFmpeg / ffprobe | ❌ Missing | Not installed yet (requires user approval before `apt-get install`) |
| Python media libs (`numpy`, `scipy`, `Pillow`) | ❌ Missing | `ModuleNotFoundError: No module named 'numpy'` |
| Available Serif Fonts | ✅ Installed | `DejaVu Serif`, `FreeSerif`, `Liberation Serif`, `Noto Serif CJK` (no `EB Garamond` or `Libre Baskerville` installed locally yet; can bundle Google Fonts `.woff2`/`.ttf` in `/public/fonts/`) |

> [!NOTE]
> Per your rule, **no software has been installed, no repo has been created, and no external repo has been cloned** while awaiting approval.

---

## TASK 2 — Reference Channel Verification

Only facts returned directly from public search indices are marked **Verified**. Software stacks, view retention curves, and undisclosed audio tools are **never invented**.

| # | Channel | URL / Handle | Verification Status | Confirmed Public Facts (Dec 2026 index) |
| :- | :--- | :--- | :--- | :--- |
| 1 | **Sepia Engineering** | `UCaaodkNKTIZhZzmrnO2bd_w` | 🟡 Partial | Direct channel-ID page did not index, **but** recent Dec 27–29, 2026 video results match its format (*"The Impossible Trick Behind the World's Thinnest Needles"*, *"A Needle Is Too Thin to Drill. So How Did They Make It Hollow?"*, *"He Made the Light Bulb Wire. So Why Did a Judge Say It Wasn't His?"*). |
| 2 | **Ingenio Ilustrado** | `@IngenioIlustrado` (`UCAZPqbuZsUo7s5uYmGbJBEw`) | ✅ Verified | `1.99K` subscribers, `5` videos (Dec 26, 2026). Spanish-language historical engineering problem-solving channel. |
| 3 | **Inked Engineering** | `@InkedEngineering` (`UCXVTldu8OAM0-8LBc99-L3w`) | ✅ Verified | `1.74K` subscribers, `12` videos (Dec 6, 2026). About page explicitly states: *"Narration: AI voice. Illustrations: AI-generated engravings and mechanisms drawn in code, then animated."* Lists exact signature questions including *"How do you make a perfect screw when no perfect screw exists yet?"*. |
| 4 | **Inked Anatomy** | `@InkedAnatomyHQ` | ✅ Verified (sister channel) | Listed verbatim as sister channel on Inked Engineering's About page. (Separate handles `@InkedAnatomy` with 19 subs / 18 videos and `@InkedAnatomyYT` also exist — do not conflate them.) |
| 5 | **Inked Fossils** | `@InkedFossils` | ✅ Verified | `8` subscribers, `14` videos (Dec 2026). Prehistoric life told from evidence, drawn like old fossil book plates; cites peer-reviewed sources under videos. |
| 6 | **Inked Cosmos** | `@InkedCosmosHQ` | ✅ Verified (sister channel) | Listed verbatim as sister channel on Inked Engineering's About page; direct channel stats not indexed. |
| 7 | **Sepia Mechanics** | `UCyhjymno-wxGQQF5JIJRdeg` | ❌ Unverified | Returned zero matching results in search index. Cannot verify current activity or visual style. |
| 8 | **Anatomy in Ink** | `UCFjJhxTw_Tykojd84DO6Pwg` | ❌ Unverified | Returned zero channel results (only unrelated pen-and-ink art tutorials). |
| 9 | **Ingeniería Ilustrada** | `@IngenieriaIlustrada` | ✅ Verified *(different niche)* | Active Dec 2026, **but** covers modern automotive/tech explainers (*GPS satellites*, *electric car regenerative braking*, *disc vs drum vs carbon-ceramic brakes*), **not** antique engraving plates. |
| ★ | **Atelier Fig. 1** *(Benchmark)* | `@atelierfig1` (`UC52m9qv4gMvuden6Ew0g41g`) | ✅ Verified | Video *"Why Crushing a Solid Steel Bar Opens a Hole Inside It"* (`9:42`, Mannesmann rotary piercing) reached **4.5M+ views** in Dec 2026 search results (also dubbed). |

---

## Confirmed Observations vs. Our Technical Recommendations

### Confirmed Directly from Channel Disclosures
- **Hybrid pipeline (confirmed by Inked Engineering):** AI-generated antique engraving illustrations + AI voice narration + programmatic ("drawn in code") animated mechanisms.
- **Editorial positioning (confirmed by Inked Engineering & Inked Fossils):** Calm, slow, plain-spoken storytelling grounded in a single concrete engineering paradox/question, with museum/historian/paper sources listed under each video and zero hype.
- **High-performing topic archetype (confirmed by Atelier Fig. 1):** Paradoxical metal-forming physics (*"Why Crushing a Solid Steel Bar Opens a Hole Inside It"*, `9:42`, 4.5M+ views).
- **Topic collision alert (confirmed by Inked Engineering & Sepia Engineering):**
  - *Perfect screw* (#21) is directly referenced on Inked Engineering's About page.
  - *Drawing hollow tubes / thin wire* (#24) sits very close to Sepia Engineering's Dec 27–29, 2026 needle/tungsten-wire videos — still usable if approached from a distinct historical mechanism/angle (e.g., industrial drawbench & die reduction mechanics).

### Our Technical Recommendations (Inferred Best Practice — Not Disclosed by Competitors)
- **Visual Stack:** HTML5 Canvas + SVG (via TypeScript + Vite or HyperFrames/Remotion) for exact parametric geometry (gears, cams, rollers, cross-sections, leader lines). Avoid heavy glossy 3D; use EEVEE/Workbench + Freestyle ink outlines selectively only for 1–2 hero shots if desired.
- **Editing Rhythm:** Meaningful visual state change every `3–5 s` (push-in, cutaway reveal, force-vector toggle, exaggerated deformation, new plate) to sustain retention without frantic TikTok cuts.
- **Audio Mix:** Calm authoritative narration front-and-center, low ambient workshop/furnace bed ducked `-18 dB` to `-22 dB`, millisecond-synced mechanical Foley (`clink`, `thump`, `steam hiss`, `paper slide`), final master loudness normalized to `-14 LUFS` integrated.
- **Transparency Rule:** Clearly label AI-generated illustrations as artistic reconstructions (never as authentic historical scans) and keep public-domain patent/engraving citations in `/docs/research/` and video descriptions.
