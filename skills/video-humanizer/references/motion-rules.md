# Anti-Video-Slop Motion and Encoding Rules

## 1. Two-Tier Camera Grammar: Controlled Single-Axis Hero Cinema vs. Locked Lower-Section Stills

1. **Ban aimless AI float, allow purposeful single-axis hero choreography**: Uncontrolled diffusion drift warps straight lines and looks cheap. On **lower-section Living Stills (`S01`, `S03`, `S05`)**, lock the virtual camera on a heavy tripod (`0%` camera move, `80–90%` static structure, `10–20%` water, light, or hand motion). On **Hero Cinema (`S07`–`S14`)**, execute **one deliberate single-axis camera or subject arc**—a Z-curve spacecraft slingshot leaving a contrail wake (`S07`), a single-threshold forward portal pass-through (`S10`), a straight Z-axis scale pullback (`S11`), or a clean 90-degree Z-roll (`S14`).
2. **One-to-two lower-section slots per page**: Never turn every image on a page into a video. Contrasting one signature hero film and 1–2 quiet lower-section Living Stills against crisp still photographs is what creates editorial authority.

## 2. Bookended Keyframes (`anchor -> anchor` vs. `first_image -> tail_image`)

1. **Seamless loops (`S01`–`S05`, `S08` idle)**: Pass the exact same `02-idle-anchor.jpg` as both `first_image` and `tail_image` (`lastFrame` in Veo 3.1) so frame 0 and frame N share identical exposure, perspective, and geometry.
2. **State-change & flyby one-shots (`S06`, `S07`, `S09`–`S14`)**: Bind `first_image` (starting pose/maquette/banking entry) and `tail_image` (`--tail`, settled assembly/contrail wake/real material), omit `loop` (`loop: false`), and hold cleanly on the final frame. Always derive `tail_image` by editing `first_image` when background landmarks (such as a ringed planet or architectural perspective) must stay pixel-locked.
3. **Mandatory 12-frame inspection**: Always inspect `contact-sheet.png` (and `seam-check.png` on loops) before delivery.

## 3. Clean HTML Overlay Handoff and Web Delivery Budget

1. **Never ask the video model to spell brand logos or headlines**: Video models garble typography inside smoke or metal. Let the video deliver physical motion, light, and contrail wakes (`S07`), then crystallize exact vector/HD logos and accessible HTML headlines on top via `timeupdate`. Keep lower-section `[data-living-still]` frames free of `<video controls>`, dark scrims, and text overlays (`inline-living-still-chrome-slop`).
2. **Universal autoplay & file budget**:
   - Codec: `libx264 -pix_fmt yuv420p -movflags +faststart -an` (muted audio stream stripped).
   - Size budget: Hero clips `<= 4.0 MB`; lower-section Living Stills `<= 2.5 MB`.
   - Pause out-of-view loops with `IntersectionObserver` (`[data-inview-video]`) and respect `prefers-reduced-motion: reduce` by showing `poster.jpg` + settled logo/headline immediately.
