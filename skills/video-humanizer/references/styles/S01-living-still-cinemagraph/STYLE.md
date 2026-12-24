# S01 — Living-Still Cinemagraph (`living-still-cinemagraph`)

## 1. Essence & Anti-Patterns
- **What it is**: A quiet drop-in replacement for a lower-section `<img>` (`V13`, `C07`, `X07`) where **80–90% of the composition remains completely frozen like an editorial photograph** and **only 10–20% of natural physics breathes** (ocean water rippling inside an open printed book page, twilight reflections shimmering across a pavilion pool, tree shadows shifting on travertine).
- **What it is NOT**: Not a panning drone video, not a video player with controls, and never overlaid with dark scrims or headlines.

## 2. Camera Grammar & Moving-Area Budget
- **Camera**: `0%` movement (locked tripod / overhead stand, zero zoom, zero pan).
- **Frozen area (`80–90%`)**: Architectural walls, furniture, open hardcover book and paper pages, stone table, ceramic vessels.
- **Moving area (`10–20%`)**: Contained water surface, reflection pool, distant sea inside a frame/page, candle/hearth ember, or leaf tips.
- **Loop anchor**: Pass identical `02-idle-anchor.jpg` as both `first_image` and `tail_image` (`5s`, `720p`).

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
Locked-off tripod [overhead still-life / architectural] photograph, zero camera movement, no zoom, no pan. The [FROZEN_PRIMARY_STRUCTURE: e.g., open architectural hardcover book, paper pages, and sunlit stone table] stay completely motionless and still; ONLY the [MOVING_10_PERCENT_ELEMENT: e.g., blue ocean water surface inside the printed left-page photograph] ripples and glints gently under natural light in a subtle cinemagraph loop.
```

## 4. Bundled Reference Demos
- `demo.mp4` + `poster.jpg` + `contact-sheet.png`: Open architectural monograph on sunlit white stone where only the printed ocean ripples.
- `demo-pool.mp4`: Basalt-and-glass twilight pavilion where only the foreground reflection pool ripples (Luxury Card `TRAVEL` archetype).
