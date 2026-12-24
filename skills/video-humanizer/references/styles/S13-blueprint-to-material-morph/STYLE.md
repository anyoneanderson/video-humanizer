# S13 — Paper Model / Blueprint to Real Steel Material Morph (`blueprint-to-material-morph`)

## 1. Essence & Anti-Patterns
- **What it is**: Match-cut material transformation hero (`loop: false`) visualizing **"the person who draws the architecture builds the real system."** Opens on a crisp white architectural paper maquette or technical blueprint elevation (`01-paper-maquette.jpg`), and as a shadow/light plane sweeps from left to right with a gentle 10% camera push-in, the matte white paper folds seamlessly crystallize into real brushed titanium, poured concrete, and lit glass at the exact same perspective (`02-real-structure.jpg`).
- **What it is NOT**: Not a chaotic morph where geometry melts into pudding; `01-paper-maquette.jpg` and `02-real-structure.jpg` must share **1:1 locked perspective geometry** (generate `02` by image-editing `01`'s materials and lighting!).

## 2. Storyboard Beats & Camera Grammar
- **Beat 1 (`0.0s–1.4s`)**: Clean daylight studio view of the white architectural paper/cardstock model (`01-paper-maquette.jpg`) with crisp graphite construction lines.
- **Beat 2 (`1.4s–3.8s`, Directional Light-Wipe Material Morph)**: As a dramatic twilight light plane sweeps across the geometry during a slow 50mm 8% push-in, paper fibers transform seamlessly along the light front into dark steel, glass, and warm interior illumination.
- **Beat 3 (`3.8s–5.0s`, Real-World Hold)**: Settles onto the finished physical structure (`02-real-structure.jpg`) with clean negative space above.

## 3. Prompt Skeleton (Swap `[...]` Motif Slots)
```text
# Perspective-Locked Material Match-Morph (first_image: 01-paper-maquette.jpg -> tail_image: 02-real-structure.jpg)
50mm architectural cinema shot with a slow, steady 8% forward push-in, keeping the exact geometric perspective locked throughout. 0-1.3s: crisp matte-white architectural paper maquette of [STRUCTURE_OR_VEHICLE_DESIGN] under soft drafting-table daylight. 1.3-3.9s: a dramatic twilight shadow-and-light boundary sweeps smoothly from left to right across the model, seamlessly transforming the white paper surfaces into real [BRUSHED_TITANIUM_CONCRETE_AND_ILLUMINATED_GLASS] without shifting the underlying geometry. 3.9-5.0s: steady hold on the real physical structure at dusk, clean negative space, no burned-in text.
```

## 4. Delivery & HTML Overlay Handoff
- Recipe-only storyboard & prompt archetype (`--anchor 01-paper-maquette.jpg --tail 02-real-structure.jpg`, `loop: false`). Always generate `02-real-structure.jpg` as a material-only image edit of `01-paper-maquette.jpg` so perspective lines match pixel-for-pixel.
