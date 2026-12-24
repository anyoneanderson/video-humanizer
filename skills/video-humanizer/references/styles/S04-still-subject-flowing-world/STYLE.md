# S04 — Still Subject, Flowing World (`still-subject-flowing-world`)

## 1. Essence & Anti-Patterns
- **What it is**: A Zen time-contrast composition (`Samurai` / `kaonavi` night-city archetype). A grounded foreground subject (founder silhouette, ceramic tea bowl on tatami, monolith, seated figure) remains **100% motionless** while the world beyond (ocean waves, coastal mist, clouds, or city traffic light trails) flows past quietly.
- **What it is NOT**: Not a talking-head avatar or blinking AI portrait; keeping the foreground subject completely still eliminates uncanny facial artifacts while projecting calm authority.

## 2. Camera Grammar & Moving-Area Budget
- **Camera**: `0%` movement (locked 35–50mm tripod).
- **Foreground subject**: `0%` movement (grounded, sharp focus).
- **Background environment (`25–45%`)**: Flowing sea, drifting mist, clouds, or distant light trails (`first_image == tail_image`).

## 3. Prompt Skeleton
```text
Locked-off tripod Zen composition, zero camera movement. The [FOREGROUND_ANCHOR_SUBJECT: e.g., ceramic tea bowl on the foreground tatami mat / silhouette by the concrete window] stays completely motionless and grounded while outside [BACKGROUND_FLOWING_WORLD: e.g., the calm ocean surface and coastal mist drift quietly].
```

## 4. Bundled Reference Demo
- `demo.mp4` + `poster.jpg` + `contact-sheet.png`: Motionless ceramic tea bowl on tatami overlooking a drifting sea and coastal mist.
