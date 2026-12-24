# S10 — Aperture Pass-Through Portal Dolly (`aperture-passthrough-portal`)

## 1. Essence & Anti-Patterns
- **What it is**: Continuous single-take forward portal dolly connecting **intimate craft / architecture planning** directly to **vast real-world scale** ("from blueprint to orbital deployment"). The camera glides forward through a narrow foreground aperture (`01-foreground-aperture.jpg` — an architectural drafting caliper, precision lens iris, doorway slit, or brass clock gear) and emerges unbroken into a monumental wide world (`02-world-vista.jpg`, `loop: false`).
- **What it is NOT**: Not a multi-portal infinite-zoom kaleidoscope; cross **at most one threshold** in 5 seconds so the viewer reads both worlds clearly.

## 2. Storyboard Beats & Camera Grammar
- **Beat 1 (`0.0s–1.7s`)**: 28mm macro-wide glide pushing steadily toward the dark or sunlit opening inside the foreground craft object (`01-foreground-aperture.jpg`).
- **Beat 2 (`1.7s–3.0s`, Threshold Crossing)**: Foreground edges pass cleanly past the lens perimeter with natural shallow-DOF motion blur, opening directly onto the distant horizon.
- **Beat 3 (`3.0s–5.0s`, Vista Settle)**: Camera decelerates to a composed wide architectural/orbital hold (`02-world-vista.jpg`) with calm negative space for HTML hero typography.

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
# Continuous Pass-Through Dolly (first_image: 01-foreground-aperture.jpg -> tail_image: 02-world-vista.jpg)
One continuous unbroken 28mm Steadicam forward push-in, single forward Z-axis motion, no cuts. 0-1.7s: camera glides smoothly toward the central opening of [FOREGROUND_BLUEPRINT_CALIPER_OR_ARCHITECTURAL_SLIT] on a quiet workbench. 1.7-3.0s: the lens passes cleanly through the narrow aperture as the foreground frame slips past the edges in soft out-of-focus silhouette, revealing [VAST_DESTINATION_VISTA_OR_FACILITY] beyond. 3.0-5.0s: camera decelerates gently into a majestic wide hero composition with steady horizon and open negative space, natural cinema lighting, no burned-in text.
```

## 4. Delivery & HTML Overlay Handoff
- Recipe-only storyboard & prompt archetype (`--anchor 01-foreground-aperture.jpg --tail 02-world-vista.jpg`, `loop: false`). Trigger the HTML hero headline reveal at `3.1s` once the aperture edges clear the frame.
