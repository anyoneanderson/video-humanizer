# S08 — Stage Entry to Seated Portrait Loop (`stage-entry-to-seated-loop`)

## 1. Essence & Anti-Patterns
- **What it is**: A narrative two-stage protagonist hero (`X09` dual-video stage). Opens on an empty symbolic stage (an unoccupied studio chair, quiet command table, or dimly lit atelier); the protagonist walks calmly into the frame, takes a seat facing the lens (`entry.mp4`, played once), and hands off seamlessly on the exact seated frame (`02-idle-anchor.jpg`) into a calm living portrait loop (`idle.mp4`, looped infinitely).
- **What it is NOT**: Not a talking-head vlog, never loops the walk-in entrance repeatedly, and never burns headlines or subtitles into the video stream.

## 2. Storyboard Beats & Camera Grammar
- **Beat 1 (`entry.mp4`, `0.0s–5.0s` or `8.0s`, `loop: false`)**: Locked 50mm tripod medium-wide shot of the empty chair/stage (`01-empty-stage.jpg`). At `0.4s`, the subject enters from camera-right, sits with deliberate weight, and settles eyes-forward onto `02-idle-anchor.jpg`.
- **Beat 2 (`idle.mp4`, `5.0s+`, `loop: true`)**: Locked 50mm tripod shot bookended `02-idle-anchor.jpg -> 02-idle-anchor.jpg`. Only subtle chest breathing, dust motes in a single key-light shaft, or garment micro-settle move (`10–15%`).
- **Beat 3 (HTML Beat-Synced Copy)**: Sync short HTML copy beats to `entryVideo.currentTime` (for example `[0.3s, 2.5s, 4.4s]`), landing the final headline 0.5s before `idle.mp4` takes over.

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
# Clip 1: Stage Entry (01-empty-stage.jpg -> 02-idle-anchor.jpg)
Locked-off 50mm medium-wide cinema shot on a heavy tripod, zero camera movement. Starting from an empty [SYMBOLIC_CHAIR_OR_WORKBENCH_STAGE], [PROTAGONIST_DESCRIPTION] walks calmly into frame from the right, sits down with composed posture, rests hands naturally, and looks steadily toward the lens, matching the final anchor pose, chiaroscuro studio key light, natural 35mm film grain, no text.

# Clip 2: Seated Living Portrait Loop (02-idle-anchor.jpg -> 02-idle-anchor.jpg)
Locked-off 50mm portrait shot, zero camera pan or zoom. [PROTAGONIST_DESCRIPTION] remains seated in calm stillness with subtle natural breathing while fine dust motes drift gently across the warm side key light, returning seamlessly to the exact starting frame, no text.
```

## 4. Delivery & HTML Overlay Handoff
- Recipe-only style (no bundled `.mp4` required in repository; wire `entry.mp4` + `idle.mp4` + `poster.jpg` into `landing-humanizer` part `X09` or a `currentTime`-synced `<video>` stage).
