# Video Brief, Pre-Generation Storyboard / Animatic Gate, and `landing-humanizer` Handover

## 1. Two-Pass Division of Labor (Web Director vs. Video Creator)

Never burn paid video credits before the human agrees on **subject design, color palette, trajectory, and HTML overlay handoff**.

1. **Planning (`BRIEF.md` — Web Director)**:
   - Choose **Tier A Hero Cinema (`S02`, `S04`, `S07`–`S14`)** when the brand hero needs an unforgettable visual conceit, and/or **1–2 Tier B Lower-Section Living Stills (`S01`, `S03`, `S05`, `S06`)** where quiet breathing motion elevates editorial photography.
   - Bake camera-move geometry into Pass-1 still prompts up front: `S14` (90-degree roll) requires a dead-center vanishing point `(50%, 50%)` with rotation margin; `S10` (aperture passthrough) requires a centered foreground opening; `S11` (pullback) aligns macro and wide optical centers.
2. **Pass 1 (`design` Comparison Stage) — Standardized Moving Storyboard Gate (`build-video-storyboard.mjs`, 0 Video Credits)**:
   - When collaborating with `landing-humanizer` on Pass-1 concept options that propose a video hero or key lower-section motion, build the zero-credit moving storyboard **during the Pass-1 `design` comparison stage** — never postpone `build-video-storyboard.mjs` until after the user selects an option, because static mockups leave motion impossible to picture.
   - Read the chosen `references/styles/<id>/STYLE.md`, write `video-plan.json`, and run `node <skill-dir>/references/scripts/build-video-storyboard.mjs --plan ./video-plan.json --out ./storyboard.html`.
   - Never hand-code faint CSS opacity gradients that look frozen when pressed, and never invent divergent storyboard layouts per session: the standardized builder renders an unmistakable `<canvas>` animatic (ripple/cloud displacement, 90-deg roll, pullback, contrail arc, light-sweep morph) with toggleable motion-vector arrows and frozen-zone masks alongside the style's bundled `demo.mp4` / `poster.jpg` reference and sign-off export.
3. **Human Pre-Generation Sign-Off on `03 デザイン` (0 Paid Video Credits Before Approval)**:
   - Link `storyboard.html` via `videoPlan.storyboardSrc` in `BRIEF.board.json` so reviewers inspect the moving animatic directly on `landing-humanizer`'s `03 デザイン` (`03 Design`) comparison board.
   - Strictly forbid any credit-spending Kling / Veo API calls (`generate-i2v-clip.mjs`) until the human explicitly approves the chosen design option, color palette, and moving storyboard trajectory.
4. **Pass 2 — Keyframe Lock, Kling / Veo Generation & HTML Handoff (Video Creator Pass 2)**:
   - Generate the locked high-resolution start frame (`01-start.jpg`) and, for bookended transitions/flybys (`S07`, `S09`–`S14`), edit `01-start.jpg` into the pixel-registered end frame (`02-tail.jpg`).
   - Run `generate-i2v-clip.mjs` (`--provider kling-mcp` or `--provider veo`), inspect the 12-frame `contact-sheet.png`, pass `video-humanizer-check.mjs` with `FAIL 0`, and deliver the Web MP4 + `poster.jpg` + `timeupdate` HTML logo/headline sync snippet.

## 2. The `VIDEO_BRIEF.md` Template

```markdown
# VIDEO_BRIEF: <project and chapter>

- Style ID: <S01..S14 (Hero: S02, S04, S07-S14 | Lower: S01, S03, S05, S06)>
- Kind & placement: <web-hero (X02 / X09 / custom stage) | living-still (V13 / C07 / X07) | oneshot (X06 / hero resolve)>
- Provider: <kling-mcp (https://kling.ai/mcp) | veo (Veo 3.1)>
- Pre-generation proof: <playable HTML animatic URL or style demo.mp4 + keyframe pair>
- Keyframe still(s): <02-idle-anchor.jpg for loops | 01-start.jpg + 02-tail.jpg (--tail) for flybys & morphs>
- Camera & motion arc: <single-axis trajectory / 4-beat timing or 80-90% frozen + 10-20% ripple>
- HTML overlay handoff (never burned into video): <official SVG/PNG logo crystallization at t=3.9s, h1 copy, or none>
```

## 3. HTML Embedding Contracts (Hero Logo Crystallization & Lower-Section Living Stills)

For `S07`–`S14` one-shot heroes, omit `loop` and crystallize the crisp HTML/SVG brand mark as the video's contrail or reveal settles; for lower-section `S01` Living Stills, drop `<video>` cleanly into `<figure data-living-still>` with zero controls or scrims:

```html
<!-- Lower-section inline Living Still (S01 / S05) -->
<figure class="living-still" data-living-still>
  <video src="assets/monograph-sea.mp4" poster="assets/monograph.jpg"
    autoplay muted loop playsinline preload="metadata" data-inview-video
    width="1248" height="832"></video>
</figure>
```
