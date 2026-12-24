---
name: video-humanizer
description: |
  Two-tier Web cinema and Living-Still video catalog (S01-S14: 10 Hero Cinema conceits with
  propulsion, stage entry, single-axis camera reveals and contrail-to-logo crystallization +
  4 lower-section inline Living-Still / slit-plane archetypes), shipping core playable demo.mp4
  specimens alongside lightweight 4-beat storyboards and Kling / Veo prompt skeletons, a
  zero-credit pre-generation moving animatic gate, and an 8-rule media/HTML checker.

  English triggers: "make a hero video", "create a living-still cinemagraph", "show a moving storyboard before generating video", "generate a Kling or Veo web clip", "run video-humanizer"
  日本語トリガー: 「ヒーロー動画を作って」「静中動のシネマグラフを作って」「先に動く絵コンテを見せて」「KlingかVeoでWeb動画を作って」「絵コンテから動画を作って」
license: MIT
---

# video-humanizer — Hero Cinema Conceits & Inline Living Stills without AI Slop

Produce punchy **Hero Cinema** (`S02`, `S04`, `S07`–`S14`: flagship contrail-to-logo reveals, empty-stage protagonist arrival -> seated portrait loops, exploded teardown snap-locks, aperture pass-through portals, and 90-degree architectural gravity rolls) and quiet lower-section **Living Stills (`静中動`, `S01`, `S03`, `S05`, `S06`)** without synthetic code-drawn waveforms or aimless AI camera float. Core technical routes (`S01`–`S07`) bundle real `demo.mp4` specimens while `S08`–`S14` ship zero-bloat 4-beat storyboards, Kling / Veo prompt skeletons, and HTML logo/copy handoff contracts.

## Language Rules

1. **Auto-detect input language** -> output in the same language
2. Japanese input -> Japanese output, use `references/*.ja.md` and `references/styles/*/STYLE.ja.md`
3. English input -> English output, use `references/*.md` and `references/styles/*/STYLE.md`
4. Explicit override takes priority (e.g., "in English", "日本語で")

`<skill-dir>` below means the directory containing this `SKILL.md`.

## Files

| Path | Use |
| --- | --- |
| [references/styles-index.md](references/styles-index.md) | Two-tier catalog index of all 14 styles (`S01`–`S14`: 10 Hero Cinema conceits + 4 Lower-Section Living Stills) |
| `references/styles/<S01..S14>/STYLE.md` | Per-style visual conceit, 4-beat timing, keyframe pair (`anchor -> anchor` or `first_image -> tail_image`), Kling / Veo prompt skeleton, and HTML overlay handoff |
| [references/video-brief.md](references/video-brief.md) | Two-pass director-creator workflow, pre-generation **moving animatic / keyframe gate** (0 video credits), and `landing-humanizer` handover |
| [references/motion-rules.md](references/motion-rules.md) | Single-axis hero choreography vs. locked-tripod lower-section 80/20 stillness, HTML logo crystallization (zero burned-in text), and `< 2.5 MB` / `< 4.0 MB` encoding |
| [references/providers-and-routes.md](references/providers-and-routes.md) | Kling official remote OAuth connector (`https://kling.ai/mcp`), Google `Veo 3.1`, `--tail` bookending, and Web normalization |
| `references/scripts/build-video-storyboard.mjs` | Standardized Pass-1 (`design`-stage) zero-credit moving storyboard (`storyboard.html`) builder with `<canvas>` motion visualization, frozen-zone guides, bundled `demo.mp4` side-by-side reference, and approval export (`video-storyboard-template.html`) |
| `references/scripts/kling-mcp-client.mjs` | Zero-dependency OAuth 2.1 PKCE + Streamable HTTP client for `https://kling.ai/mcp` (`auth`, `upload`, `image_to_video`, `query_tasks`) |
| `references/scripts/generate-i2v-clip.mjs` | Generates bookended (`--anchor` + `--tail` or loop) clips via `kling-mcp` (default), `veo`, or `kling-api`, and normalizes muted `yuv420p +faststart` Web MP4s |
| `references/scripts/build-contact-sheet.mjs` | Extracts a `4x3` 12-frame `contact-sheet.png` and a `last | first` `seam-check.png` via `ffmpeg` |
| `references/scripts/video-humanizer-check.mjs` | 8-rule `ffprobe` media and HTML embed checker; must exit 0 (`FAIL 0`) before delivery |
| `references/scripts/tests/run_tests.sh` | Contract, 14-style catalog integrity, and media checker test suite |

Read `references/styles-index.md` and `references/video-brief.md` before Step 1, the chosen `references/styles/<id>/STYLE.md` and `references/providers-and-routes.md` before Step 2, and `references/motion-rules.md` before Step 3 (`.ja.md` versions for Japanese).

## Fourteen Curated Shot Styles (`S01`–`S14`)

Separate **Tier A Hero Cinema** (bold visual conceits, propulsion, stage entry, and single-axis camera moves) from **Tier B Lower-Section Living Stills** (locked tripod, 80–90% static):

| ID | Tier & Archetype | Visual Conceit & Camera Grammar | Asset Mode |
| --- | --- | --- | --- |
| `S07` | **Hero** · `contrail-wake-signature-reveal` | Flagship Z-slingshot past backlit ringed planet; glowing twin contrails crystallize into HTML brand logo (`loop: false`) | Bundled `demo.mp4` |
| `S08` | **Hero** · `stage-entry-to-seated-loop` | Empty symbolic chair/stage -> protagonist walks in and sits (`entry.mp4`), handing off to calm seated loop (`idle.mp4`) | Storyboard + Prompt |
| `S02` | **Hero** · `entry-dolly-to-still-loop` | Deadpan two-world collision (EVA artisan forging glowing steel in Earth orbit with zero-gravity embers) | Bundled `demo.mp4` |
| `S04` | **Hero** · `still-subject-flowing-world` | Motionless central core (person, monolith, vessel) while clouds, mist, stars, or city light trails flow past | Bundled `demo.mp4` |
| `S09` | **Hero** · `suspended-teardown-to-snaplock` | Floating precision modules orbit 18 deg and snap-lock axially into a finished monolith (`exploded -> assembled`, `loop: false`) | Storyboard + Prompt |
| `S10` | **Hero** · `aperture-passthrough-portal` | Single Z-axis forward dolly passing through a foreground tool/slit directly into a vast orbital/facility vista (`loop: false`) | Storyboard + Prompt |
| `S11` | **Hero** · `macro-to-cosmos-pullback-reveal` | Mysterious abstract metal/crystal macro pulls straight back to reveal a colossal starship hull or dish (`loop: false`) | Storyboard + Prompt |
| `S12` | **Hero** · `silhouette-rimlight-ignition` | Pitch-black void awakened by one grazing rim light tracing 50% of the contour, leaving dark copy space (`loop: false`) | Storyboard + Prompt |
| `S13` | **Hero** · `blueprint-to-material-morph` | Perspective-locked white paper maquette transforms along a light sweep into real titanium and glass (`loop: false`) | Storyboard + Prompt |
| `S14` | **Hero** · `architectural-gravity-shift` | Serene architectural colonnade executes a slow 90-deg Z-axis barrel roll turning a vertical wall into a new horizon (`loop: false`) | Storyboard + Prompt |
| `S01` | **Lower** · `living-still-cinemagraph` | Locked tripod `<img>` replacement (`V13`, `C07`, `X07`): 80–90% static book/room, 10–20% sea-in-page or pool water ripple | Bundled `demo.mp4` x2 |
| `S03` | **Lower** · `wide-context-macro-pip` | Wide architectural/studio shot behind + white-framed vertical 85mm hands-on craft macro window in front | Bundled `demo.mp4` |
| `S06` | **Lower** · `oneshot-resolve-hold` | Sticky 50/50 stage (`X06`): single 5s physical lock, light slit, or pour settling permanently onto its final frame (`loop: false`) | Bundled `demo.mp4` |
| `S05` | **Lower** · `foreground-bokeh-breathing` | Locked 85mm shallow-DOF natural card (`V13`) or shared high-contrast motion plane behind polygon paper slits (`X08`) | Bundled `demo.mp4` |

## Two-Pass Operating Workflow

### Pass 1: Pre-Generation Moving Storyboard / Keyframe Gate (0 Video Credits)

1. Pick the style (`S01`–`S14`) from `references/styles-index.md` and read its `STYLE.md`. When collaborating with `landing-humanizer`, bake optical camera geometry into Pass-1 hero stills up front (`S14` dead-center vanishing point at `(50%, 50%)`, `S10` centered foreground aperture) so the approved hero composition never needs redrawing in Pass 2.
2. **Build the moving `<canvas>` storyboard during the Pass-1 `design` comparison stage (0 video credits)** — when collaborating with `landing-humanizer` on Pass-1 concept options that propose a video hero or key lower-section motion, run `build-video-storyboard.mjs` during the Pass-1 `design` comparison stage (never postpone it until after option selection, when static mockups leave motion impossible to judge, and never write ad-hoc HTML or faint CSS opacity overlays):

```bash
node <skill-dir>/references/scripts/build-video-storyboard.mjs --plan ./video-plan.json --out ./storyboard.html
```

   - Renders a 60fps `<canvas>` animatic with toggleable motion-vector arrows & frozen-zone masks (`10–25%` moving vs. `75–90%` frozen), HTML headline/logo crystallization timing, and the style's bundled `demo.mp4` / `poster.jpg` side by side for both Hero Cinema (`S02`, `S04`, `S07`–`S14`) and Lower-Section Living Stills (`S01`, `S03`, `S05`, `S06`).
3. Link `storyboard.html` in `BRIEF.board.json` (`videoPlan.storyboardSrc`) so it plays directly on the `03 デザイン` (`03 Design`) comparison board during Pass 1. **Strictly forbid any credit-spending Kling / Veo API calls (`generate-i2v-clip.mjs`)** until the user explicitly approves the chosen option and moving storyboard.

### Pass 2: Bookended Keyframe Lock, Kling / Veo Generation, and 8-Rule Check

1. Lock keyframes (`02-idle-anchor.jpg` for loops; `01-start.jpg` + pixel-registered edited `02-tail.jpg` via `--tail` for `S07`, `S09`–`S14` flybys and transformations) and generate Web-safe muted H.264 `yuv420p +faststart`:

```bash
# Bookended Hero Flyby / Transformation (S07, S09-S14) via Kling official remote MCP
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./01-slingshot-start.jpg --tail ./02-contrail-wake-end.jpg \
  --idle-prompt "65mm IMAX anamorphic sci-fi space cinema shot..." \
  --out-dir ./video-out

# Seamless Living-Still Loop (S01-S05) or Google Veo 3.1 (--provider veo)
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./02-idle-anchor.jpg \
  --idle-prompt "Locked-off tripod shot, zero camera movement..." \
  --out-dir ./video-out
```

2. Visually inspect `./video-out/contact-sheet.png` (and `seam-check.png` for loops), wire HTML/SVG logo or copy overlays via `timeupdate` (never burn text into video), and pass `video-humanizer-check.mjs` with `FAIL 0`:

```bash
node <skill-dir>/references/scripts/video-humanizer-check.mjs --kind web-hero ./video-out/idle.mp4 [--html ./index.html]
```

| Rule ID | Fix |
| --- | --- |
| `video-codec-not-web-safe` | Re-encode with `ffmpeg -c:v libx264 -pix_fmt yuv420p -movflags +faststart` |
| `web-video-unmuted-audio` | Strip audio tracks (`-an`) on all Web hero and inline Living-Still MP4s |
| `web-video-file-overbudget` | Keep hero clips `<= 4.0 MB` (`<= 6.0 MB` max) and inline Living Stills `<= 2.5 MB` (`<= 4.0 MB` max) |
| `video-duration-out-of-range` | Keep Web clips between `2.5s` and `15.0s` (`4–6s` ideal) |
| `missing-poster-or-contact-sheet` | Keep `poster.jpg` and 12-frame `contact-sheet.png` alongside every delivered MP4 |
| `loop-seam-mismatch` | Pass identical `first_image` and `tail_image` (`02-idle-anchor.jpg`) on `loop` videos so frame 0 matches frame N |
| `inline-living-still-chrome-slop` | Remove `<video controls>`, dark scrims, and overlaid headings/buttons inside `[data-living-still]` / `.living-still` |
| `excessive-simultaneous-autoplay` | Gate lower-section inline videos with `IntersectionObserver` (`[data-inview-video]`) when a page has `> 3` videos |
