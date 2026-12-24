# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex CLI, Antigravity `agy`, and others) that edit this repository.

## What This Repository Is

`video-humanizer` is an agent skill in the `humanizer` series (companion to `landing-humanizer`, `copywriting-humanizer`, `dashboard-humanizer`, and `ja-humanizer`) for directing, rendering, and visually inspecting Web hero videos (`entry.mp4` -> seamless `idle.mp4` + `poster.jpg`) and deterministic product/brand motion clips without AI motion slop.

It operates standalone or as the **4th role (Video Creator)** summoned by a `landing-humanizer` Web Director, choosing the right production route per brief:

- **Route A — Deterministic HTML/SVG/Canvas (`window.renderAt(t)`)**: Frame-accurate 60fps code-drawn UI, typography, diagram, and brand motion rendered via headless Chromium + `ffmpeg` (zero commercial framework license lock-in).
- **Route B — Headless 3D Loop (`Blender` Python)**: Mathematically seamless (`frame 0 == frame N`) architectural, spatial, and camera-projected 3D loops rendered via headless `Blender` + `ffmpeg`.
- **Route C — First/Last-Frame Live-Action Cinema (`Veo 3.1` & `Kling`)**: Art-directed live-action and two-world collision scenes anchored with explicit start/end keyframe stills via Google `Veo 3.1` (Gemini / Vertex AI), `Kling` API, or a ready-to-upload **Kling Web Subscription Pack**.

Every output is verified through a **12-frame contact sheet + loop-seam strip** (`build-contact-sheet.mjs`) and passes the **12-rule checker** (`video-humanizer-check.mjs`) with `FAIL 0` before delivery.

## Layout

| Path | Contents |
| --- | --- |
| `skills/video-humanizer/SKILL.md` | Skill entry point read by the agent (< 500 lines) |
| `skills/video-humanizer/references/*.md` / `*.ja.md` | Bilingual guides: `video-brief`, `motion-rules`, `providers-and-routes` |
| `skills/video-humanizer/references/templates/*` | Starter templates: `render-at-stage.html` (`window.renderAt(t)`) and `seamless-orbit-loop.py` (Blender) |
| `skills/video-humanizer/references/scripts/video-humanizer-check.mjs` | 12-rule static HTML & `ffprobe` media checker (Node.js standard library only) |
| `skills/video-humanizer/references/scripts/render-html-video.mjs` | Frame-accurate `window.renderAt(t)` Chromium capture + `ffmpeg` Web MP4/WebM encoder |
| `skills/video-humanizer/references/scripts/render-blender-loop.mjs` | Headless Blender Python loop renderer + `ffmpeg` Web MP4 encoder |
| `skills/video-humanizer/references/scripts/generate-i2v-clip.mjs` | `Veo 3.1` + `Kling` API client & `--kling-pack` Web subscription bundle generator |
| `skills/video-humanizer/references/scripts/build-contact-sheet.mjs` | 12-frame contact sheet (`4x3`) and first/last-frame loop seam extractor |
| `skills/video-humanizer/references/scripts/tests/run_tests.sh` | Contract and end-to-end rendering tests |
| `scripts/check-skill-line-budget.sh`, `scripts/check_skill_quality.sh` | Repository-level checks for `SKILL.md` |

## Rules for Changes

- Bilingual parity: every `references/<name>.md` has a `references/<name>.ja.md` with matching structure and identical Markdown heading count.
- `SKILL.md` stays under 500 lines, written in English with a `## Language Rules` section.
- Zero npm runtime dependencies in `references/scripts/*.mjs` (use Node.js standard library modules; invoke local `ffmpeg`, `ffprobe`, `Blender`, or Playwright/Chrome binaries cleanly).
- Web hero videos never bake in primary headline text or CTA buttons; HTML/CSS in `landing-humanizer` (`X06`, `H04`, `H19`) carries accessible typography over the video.
- Never hardcode MCP server names in `SKILL.md` or `references/*.md`.

## Commands

```bash
bash skills/video-humanizer/references/scripts/tests/run_tests.sh
bash scripts/check-skill-line-budget.sh
bash scripts/check_skill_quality.sh skills/video-humanizer/SKILL.md
```
