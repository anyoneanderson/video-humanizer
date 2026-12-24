# video-humanizer

English | [日本語](README.ja.md) | [Live Interactive Catalog (GitHub Pages)](https://anyoneanderson.github.io/video-humanizer/)

An agent skill for directing, previewing, generating, and verifying Web hero cinema clips and quiet lower-section **Living Stills (`静中動`)** without AI motion slop—blocking delivery until an 8-rule `ffprobe` and HTML embed checker reports `FAIL 0`. Works standalone or as the motion specialist summoned by `landing-humanizer`, across Claude Code, Codex CLI, Google Antigravity (`agy`), Cursor, and any coding agent that reads `SKILL.md`.

Left unguided, AI video on websites degrades in predictable ways: every section drifts with aimless drone pans, models spell deformed brand names out of smoke or molten metal inside the video pixels, loops snap back to frame 0 with a visible jump cut, unmuted 25 MB exports stall mobile autoplay, and agents burn paid Kling or Veo credits before anyone has agreed on the subject's trajectory or composition. Applying one cautious "subtle water ripple" rule to the entire page fails in the opposite direction, shrinking the hero stage into forgettable wallpaper.

`video-humanizer` separates Web motion into two distinct tiers—**10 Hero Cinema conceits** (`S02`, `S04`, `S07`–`S14`) built around controlled single-axis camera moves, bookended state transitions, and crisp HTML/SVG logo crystallization, paired with **4 Lower-Section 80/20 Living Stills** (`S01`, `S03`, `S05`, `S06`) locked on a 0%-movement tripod. Before spending a single generation credit, `build-video-storyboard.mjs` renders a 60fps `<canvas>` moving storyboard for human sign-off; Pass 2 then generates bookended `first_image` + `tail_image` clips through **Kling Official Remote MCP (`https://kling.ai/mcp`)** or **Google Veo 3.1**, extracts a 12-frame contact sheet and loop-seam proof, and verifies every file with `video-humanizer-check.mjs`.

![Four Tier A Hero Cinema conceits: S07 contrail-to-HTML-logo reveal, S02 orbital artisan loop, S10 centered aperture portal dolly, and S14 90-degree architectural gravity roll](docs/images/hero-cinema-showcase.png)

## Install

Install globally with the `skills` CLI:

```bash
npx skills add anyoneanderson/video-humanizer -g -y
```

Or install directly as a Claude Code plugin:

```bash
claude plugin install video-humanizer --marketplace anyoneanderson/video-humanizer
```

For Codex CLI:

```text
$skill-installer install https://github.com/anyoneanderson/video-humanizer/tree/main/skills/video-humanizer
```

## Two-Pass Workflow & Zero-Credit Moving Storyboard Gate

### Pass 1: Zero-Credit `<canvas>` Moving Storyboard (`design` Stage)

When exploring hero concepts or lower-section motion (including `landing-humanizer`'s Pass-1 `design` comparison board), `SKILL.md` forbids paid video API calls. Instead, `build-video-storyboard.mjs` compiles a shot plan into a self-contained 60fps `<canvas>` animatic (`storyboard.html`) with toggleable motion-vector arrows, frozen-zone masks (`75–90%` static vs. `10–25%` moving), HTML headline/logo crystallization timing, bundled `demo.mp4` side-by-side reference playback, and one-click approval export. Optical geometry rules—such as placing `S10`'s foreground aperture or `S14`'s vanishing point dead-center at `(50%, 50%)`—are locked into the Pass-1 stills so approved compositions never need redrawing in Pass 2. Try the live 4-shot storyboard demo in the [Interactive GitHub Pages Catalog](https://anyoneanderson.github.io/video-humanizer/storyboard/).

```bash
node skills/video-humanizer/references/scripts/build-video-storyboard.mjs \
  --plan ./video-plan.json \
  --out ./storyboard.html
```

![Pass 1 Zero-Credit Moving Storyboard Gate rendered by build-video-storyboard.mjs](docs/images/moving-storyboard-gate.png)

### Pass 2: Bookended Kling MCP / Veo 3.1 Generation & Contact-Sheet Proof

Once the moving storyboard is approved, Pass 2 locks the keyframe pair (`--anchor` alone for seamless `frame 0 == frame N` loops, or `--anchor` + pixel-registered `--tail` for `S07` and `S09`–`S14` one-shot flybys and transformations). `kling-mcp-client.mjs` authenticates directly against `https://kling.ai/mcp` via zero-dependency OAuth 2.1 PKCE, `generate-i2v-clip.mjs` normalizes muted H.264 `yuv420p +faststart` MP4s via `ffmpeg`, and `build-contact-sheet.mjs` writes a `4×3` 12-frame `contact-sheet.png` plus `seam-check.png` (`Frame N | Frame 0`).

```bash
# One-time OAuth 2.1 PKCE sign-in to Kling Official Remote MCP (https://kling.ai/mcp)
node skills/video-humanizer/references/scripts/kling-mcp-client.mjs auth

# Bookended Hero Flyby / Transformation (S07, S09–S14) or Google Veo 3.1 (--provider veo)
node skills/video-humanizer/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./01-slingshot-start.jpg \
  --tail ./02-contrail-wake-end.jpg \
  --idle-prompt "65mm IMAX anamorphic sci-fi space cinema shot..." \
  --out-dir ./video-out

# Extract 4x3 12-frame contact-sheet.png and last|first seam-check.png
node skills/video-humanizer/references/scripts/build-contact-sheet.mjs \
  --video ./video-out/idle.mp4 \
  --out-dir ./video-out
```

## 14 Curated Shot Styles (10 Hero Cinema + 4 Lower-Section Living Stills)

Core technical archetypes (`S01`–`S07`) bundle real playable `demo.mp4` specimens to prove encoding budgets, loop seams, and contrail-to-HTML-logo timing, while `S08`–`S14` ship lightweight 4-beat storyboards, Kling/Veo prompt skeletons, and HTML overlay handoff contracts so the repository stays lean. Inspect every style in the [Live Interactive Catalog](https://anyoneanderson.github.io/video-humanizer/).

### Tier A: 10 Hero Cinema Conceits (`S02`, `S04`, `S07`–`S14`)

| ID | Archetype | Visual Conceit & Camera Grammar | Keyframe Route | Bundled Asset |
| --- | --- | --- | --- | --- |
| `S07` | `contrail-wake-signature-reveal` | Flagship banks in a Z-slingshot past a backlit ringed planet; twin cyan contrails crystallize into the standalone HTML/SVG brand logo | `start` -> `contrail tail` (`loop: false`) | `demo.mp4` |
| `S08` | `stage-entry-to-seated-loop` | Empty symbolic chair/stage where the protagonist walks in and sits (`entry.mp4`), handing off invisibly to a calm breathing loop (`idle.mp4`) | `empty` -> `seated`, then `seated` loop | Storyboard + Prompt |
| `S02` | `entry-dolly-to-still-loop` | Deadpan two-world collision craft (such as an EVA artisan forging glowing steel in Earth orbit with zero-gravity embers) | `anchor` -> `anchor` (`loop: true`) | `demo.mp4` |
| `S04` | `still-subject-flowing-world` | Motionless central subject (person, monolith, vessel) while clouds, ocean mist, star trails, or city lights sweep past | 0% camera; core still / world 25–45% flowing | `demo.mp4` |
| `S09` | `suspended-teardown-to-snaplock` | 4–7 floating precision modules orbit 18° inward along a single axis and snap-lock into a finished monolith with a rim-light sweep | `exploded` -> `assembled` (`loop: false`) | Storyboard + Prompt |
| `S10` | `aperture-passthrough-portal` | Single Z-axis forward dolly passing cleanly through a centered foreground caliper, gear, or architectural slit into a vast vista | `aperture` -> `vista` (`loop: false`) | Storyboard + Prompt |
| `S11` | `macro-to-cosmos-pullback-reveal` | Opens on mysterious abstract metal or crystal macro, then pulls straight back to reveal a colossal starship hull or dish | `macro` -> `colossal wide` (`loop: false`) | Storyboard + Prompt |
| `S12` | `silhouette-rimlight-ignition` | Pitch-black void awakened by a single grazing rim light tracing 50% of the subject contour, preserving dark negative copy space | `pitch-black` -> `rim-lit` (`loop: false`) | Storyboard + Prompt |
| `S13` | `blueprint-to-material-morph` | Perspective-locked white architectural paper maquette transforms along a sweeping light boundary into real titanium and glass | `maquette` -> `real steel` (`loop: false`) | Storyboard + Prompt |
| `S14` | `architectural-gravity-shift` | Minimalist architectural colonnade executes a slow 90° optical barrel roll around `(50%, 50%)` so a vertical wall becomes the new horizon | `vertical` -> `horizontal` (`loop: false`) | Storyboard + Prompt |

### Tier B: 4 Lower-Section Living Stills & Slit Planes (`S01`, `S03`, `S06`, `S05`)

| ID | Archetype | Placement & Moving-Area Split | Camera & Playback Rule | Bundled Asset |
| --- | --- | --- | --- | --- |
| `S01` | `living-still-cinemagraph` | Quiet lower-section `<img>` replacement (`V13`, `C07`, `X07`): 80–90% static book or architecture, 10–20% ocean-in-page or pool ripple | 0% tripod move (`loop: true`, no controls or scrim) | `demo.mp4` + `demo-pool.mp4` |
| `S03` | `wide-context-macro-pip` | Craft or studio chapter: locked wide architectural space behind + white-framed vertical 85mm hands-on macro window in front | Both layers 0% move (`loop: true`) | `demo.mp4` |
| `S06` | `oneshot-resolve-hold` | Sticky 50/50 chapter stage (`X06`): single 3–5s mechanical lock, light slit, or pour settling permanently onto its final frame | 0% tripod move (`loop: false`, plays once in view) | `demo.mp4` |
| `S05` | `foreground-bokeh-breathing` | Vertical inline card (`V13`) with 85mm shallow-DOF breeze, or shared high-contrast kinetic light plane behind polygon paper slits (`X08`) | 0% move (`loop: true`) | `demo.mp4` |

![Tier B Lower-Section Living Stills (S01, S03) paired with 12-frame progression and loop-seam verification](docs/images/living-still-proof.png)

## 8-Rule Media & HTML Embed Checker (`video-humanizer-check.mjs`)

`SKILL.md` requires running the zero-dependency media and HTML integration checker (`ffprobe` + static HTML analysis) and resolving every `FAIL` before delivery:

```bash
node skills/video-humanizer/references/scripts/video-humanizer-check.mjs \
  --kind web-hero \
  ./video-out/idle.mp4 \
  --html ./index.html

# Validate a seamless lower-section Living Still loop (<= 2.5 MB target, seam delta check enabled)
node skills/video-humanizer/references/scripts/video-humanizer-check.mjs \
  --kind living-still --loop \
  ./video-out/living-still.mp4 \
  --html ./index.html
```

| Rule ID | What It Catches & Enforces |
| --- | --- |
| `video-codec-not-web-safe` | Rejects non-Web codecs or 10-bit pixel formats; requires `h264` (`yuv420p` + `+faststart`), `vp9`, or `av1` |
| `web-video-unmuted-audio` | Fails if any audio stream is present; Web hero and inline Living-Still MP4s must strip audio (`-an`) for reliable autoplay |
| `web-video-file-overbudget` | Enforces `<= 4.0 MB` target (`6.0 MB` hard cap) for hero clips and `<= 2.5 MB` target (`4.0 MB` hard cap) for inline Living Stills |
| `video-duration-out-of-range` | Rejects sub-2s flickers or bloated `> 16s` clips; keeps Web motion inside the `2.5s–15.0s` (`4–6s` ideal) window |
| `missing-poster-or-contact-sheet` | Requires `poster.jpg` for instant first paint and `prefers-reduced-motion`, plus `contact-sheet.png` for frame inspection |
| `loop-seam-mismatch` | Compares grayscale luminance between frame 0 and the final frame on `--loop` clips, failing visible jump-cut seams (`delta > 38`) |
| `inline-living-still-chrome-slop` | Rejects native `<video controls>`, dark scrim overlays, headings, or CTA buttons inside `[data-living-still]` / `.living-still` frames |
| `excessive-simultaneous-autoplay` | Fails pages with `> 3` `<video autoplay>` elements unless `IntersectionObserver` (`[data-inview-video]`) pauses offscreen loops |

## Testing the Skill

Run the full contract test suite—verifying all 14 bilingual `STYLE.md` / `STYLE.ja.md` definitions, bundled `S01`–`S07` MP4 codecs/budgets/loop seams via `ffprobe`, Pass-1 moving storyboard generation, Kling MCP OAuth PKCE client helpers, and negative HTML/media checker fixtures:

```bash
bash skills/video-humanizer/references/scripts/tests/run_tests.sh
```

## Related Skills & License

`video-humanizer` is part of the **humanizer** series:

- [anyoneanderson/landing-humanizer](https://github.com/anyoneanderson/landing-humanizer) — Japanese landing pages, brand sites, corporate sites, and recruitment sites built from 101 spatial/visual/choreography parts and 10 measured token sets
- [anyoneanderson/dashboard-humanizer](https://github.com/anyoneanderson/dashboard-humanizer) — Japanese admin screens and operational B2B dashboards built from 12 screen archetypes, 21 section blocks, and 11 measured design-token sets
- `copywriting-humanizer` & `ja-humanizer` in [anyoneanderson/agent-skills](https://github.com/anyoneanderson/agent-skills) — Japanese landing-page copywriting and technical/business prose editing that removes LLM vocabulary and structural tells

Released under the [MIT License](LICENSE).
