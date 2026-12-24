# S07 — Contrail Light-Wake to Brand Signature Reveal (`contrail-wake-signature-reveal`)

## 1. Essence & Anti-Patterns
- **What it is**: Signature cinematic flyby hero (`loop: false` End Frame hold). Against a symbolic cosmic or architectural landmark (for example, an eclipsed burnished-gold ringed planet evoking interlocking links), a flagship craft banks through a sweeping Z-curve slingshot (`01-slingshot-start.jpg`), accelerates away into distant deep space, and leaves a luminous gossamer twin plasma-vapor contrail arching across the dark central void (`02-contrail-wake-end.jpg`)—over which **only** the official vector/HD brand logo crystallizes cleanly.
- **What it is NOT**: Never ask the video model to spell letters out of smoke, **never draw cheap thin SVG cursive handwriting over photorealistic cinema footage**, and **never tack on poetic AI-slop English sub-taglines** (`"Harmony in X, forged for Y"`) beneath the crystallized brand mark. Let the physical Z-arc contrail and the standalone official logo speak with complete silence.

## 2. Storyboard Beats & Camera Grammar
- **Beat 1 (`0.0s–1.4s`, Banking Slingshot Entry)**: 35mm anamorphic space shot (`01-slingshot-start.jpg`). The twin-nacelle flagship banks into the frame past the backlit golden planetary rings with twin cyan-teal plasma plumes ignited.
- **Beat 2 (`1.4s–4.2s`, Z-Arc Contrail Carving & Departure)**: Smooth steady framing as the ship carves a sweeping S/Z-shaped banking curve across the dark center void and accelerates rapidly into a tiny distant pinpoint in the upper-right cosmos.
- **Beat 3 (`3.0s–5.4s`, Contrail Hold & Liquid-Metal Official Logo Coalescence)**: As the craft clears the central Z-turn (`~2.95s`) and resolves onto `02-contrail-wake-end.jpg` (`loop: false`), the standalone official brand logo oozes outward directly from the contrail intersection (`radial-gradient` mask anchored on the contrail spine + SVG `feTurbulence -> feDisplacementMap -> feGaussianBlur -> feColorMatrix` gooey liquid-metal threshold converging smoothly to identity `(1, 0)` over `~2.45s`) with zero extra caption lines.

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
# Bookended Flyby & Contrail Wake (first_image: 01-slingshot-start.jpg -> tail_image: 02-contrail-wake-end.jpg)
65mm IMAX anamorphic sci-fi space cinema shot, locked cosmic horizon keeping [BACKLIT_RINGED_PLANET_OR_LANDMARK] steady in the upper-left. 0-1.5s: [HERO_SPACECRAFT_OR_VEHICLE] banks gracefully rightward from the lower-left foreground with twin glowing cyan-teal plasma engines ignited. 1.5-4.3s: the craft sweeps through a smooth Z-curved banking slingshot arc across center space and accelerates far away into a tiny distant pinpoint in the upper-right deep cosmos, leaving behind a luminous gossamer cyan-teal twin plasma-vapor contrail ribbon suspended across the dark central void. 4.3-5.0s: calm cosmic hold as the shimmering contrail mist hangs gently across the dark frame, high-contrast eclipse gold and deep teal lighting, no burned-in text, clean frame.
```

## 4. Bundled Reference Demo & HTML Overlay Handoff
- `demo.mp4` + `poster.jpg` + `contact-sheet.png`: Brushed gunmetal-titanium twin-nacelle ring-disc flagship banking past an eclipsed golden ringed planet and streaking into deep space while trailing a luminous cyan-teal twin plasma contrail across obsidian space.
- Pair `<video muted playsinline>` (`loop` omitted) with an `requestAnimationFrame`-driven SVG Gooey Liquid-Metal filter (`feTurbulence` + `feDisplacementMap` + `feGaussianBlur` + `feColorMatrix` alpha contrast decaying smoothly to `(1, 0)` across `~2.45s` along a `smootherstep` S-curve) and an elliptical `mask-image` expanding outward from the contrail spine—never an abrupt binary `timeupdate` opacity pop.
