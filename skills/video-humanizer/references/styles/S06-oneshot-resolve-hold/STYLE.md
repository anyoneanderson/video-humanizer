# S06 — 5-Second One-Shot Resolve & Hold (`oneshot-resolve-hold`)

## 1. Essence & Anti-Patterns
- **What it is**: Inspired by editorial campaign stages (`nbgcp`), this clip **does not loop** (`loop: false`). When scrolled into view, it plays **one clean 5-second physical gesture** (pouring amber tea into ceramic, light opening across a dark hall, placing a crafted object) and **holds permanently as a still photograph on its final frame**.
- **What it is NOT**: Not an awkward jump-cut loop forced onto an irreversible physical action.

## 2. Camera Grammar & Moving-Area Budget
- **Camera**: `0%` movement (85mm locked composition).
- **Generation**: Pass `--oneshot` (`first_image` only, no `tail_image` loop snapback) and describe a 3-second action followed by a 2-second calm settle into stillness.
- **HTML attribute**: Omit `loop` on `<video>` (`autoplay muted playsinline data-inview-video`); HTML5 `<video>` naturally holds its final frame upon `ended`.

## 3. Prompt Skeleton
```text
Locked-off 85mm shot, zero camera movement. [SINGLE_PHYSICAL_ACTION_FOR_3_SECONDS], then the action finishes cleanly and the scene settles into calm stillness for the final two seconds.
```

## 4. Bundled Reference Demo
- `demo.mp4` + `poster.jpg` + `contact-sheet.png`: Warm amber tea pouring smoothly into a ceramic cup and settling into calm stillness (`loop: false`).
