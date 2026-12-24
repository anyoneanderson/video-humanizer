# Providers and Generation Pipeline (`Kling` Official MCP & `Veo 3.1`)

## 1. Primary Provider: Kling Official Remote MCP (`https://kling.ai/mcp`)

Connects directly to an active Kling subscription via OAuth 2.1 PKCE—no manual browser drag-and-drop and no separate developer API credit balance needed.

### 1.1 One-Time Host Registration & OAuth Sign-In

- Claude (`~/.claude.json`): `"klingai": { "type": "http", "url": "https://kling.ai/mcp" }`
- Antigravity (`~/.gemini/config/mcp_config.json`, mode `0600`): `"klingai": { "serverUrl": "https://kling.ai/mcp" }`
- Codex (`~/.codex/config.toml`): `[mcp_servers.klingai]` with `url = "https://kling.ai/mcp"`
- Headless script OAuth token (stored outside git at `~/.config/video-humanizer/kling-oauth.json`, mode `0600`):

```bash
node <skill-dir>/references/scripts/kling-mcp-client.mjs auth
```

### 1.2 End-to-End Generation via `generate-i2v-clip.mjs`

Uploads local keyframes once via `file_upload`, submits `kling-video-v4_0` `image_to_video` with `first_image` + `tail_image`, polls `query_tasks` (`urlWithoutWatermark`), strips audio, transcodes `yuv420p +faststart`, writes `poster.jpg`, and builds `contact-sheet.png` + `seam-check.png`:

```bash
# 1. Bookended Hero Flyby / Morph (S07, S09-S14): distinct start frame (--anchor) and pixel-locked end frame (--tail)
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./01-slingshot-start.jpg \
  --tail ./02-contrail-wake-end.jpg \
  --idle-prompt "65mm IMAX anamorphic sci-fi space cinema shot..." \
  --duration 5 --resolution 720p --out-dir ./video-out

# 2. Lower-section Living Still loop (S01 / S03-S05): identical first and tail anchor frame
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp \
  --anchor ./02-idle-anchor.jpg \
  --idle-prompt "Locked-off tripod shot, zero camera movement..." \
  --duration 5 --resolution 720p --out-dir ./video-out

# 3. Open-ended one-shot resolve without tail frame (S06)
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider kling-mcp --oneshot \
  --anchor ./01-oneshot-start.jpg \
  --idle-prompt "Locked-off 85mm shot..." \
  --duration 5 --resolution 720p --out-dir ./video-out
```

## 2. Secondary Provider: Google `Veo 3.1` (Gemini API / Vertex AI)

Best for GCP-standardized corporate environments and subtle architectural daylight transitions (`image` + `parameters.lastFrame`; `--tail` maps automatically to `parameters.lastFrame`).

```bash
GEMINI_API_KEY=... node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --provider veo \
  --anchor ./01-start.jpg --tail ./02-tail.jpg \
  --idle-prompt "50mm architectural shot..." \
  --out-dir ./video-out
```

## 3. Normalizing Raw Clips (`--finalize-only`)

If a clip was generated directly through the host's native Kling MCP tool call, normalize it and build its contact sheet in one step:

```bash
node <skill-dir>/references/scripts/generate-i2v-clip.mjs \
  --finalize-only --raw-idle ./downloaded.mp4 --anchor ./01-start.jpg --out-dir ./video-out
```
